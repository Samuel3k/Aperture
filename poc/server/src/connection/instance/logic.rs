use std::collections::BTreeSet;

use anyhow::Result;
use anyhow::anyhow;
use aperture_lib::DiscardResult;
use aperture_lib::connection::ConnectionState;
use aperture_lib::messages::ServerToClient;
use aperture_lib::projects::Issue;
use aperture_lib::projects::IssueStatus;
use aperture_lib::projects::Project;
use aperture_lib::token::AuthToken;
use aperture_lib::token::ClientId;
use aperture_lib::token::ConnectionId;
use aperture_lib::token::ProjectId;
use aperture_lib::token::SessionId;
use aperture_lib::token::UserId;
use tokio::time::Instant;
use tracing::debug;
use tracing::info;

use crate::auth::validate_access_token;
use crate::connection::instance::ConnectionInstance;
use crate::connection::instance::utils::parse_user_container_template;
use crate::session;
use crate::session_handler::SessionHandler;

impl ConnectionInstance {
    pub async fn on_heartbeat(&mut self) -> Result<()> {
        self.last_heartbeat = Instant::now();
        self.send_json(&ServerToClient::HeartbeatAck {}).await
    }

    pub async fn on_client_hello(&mut self, client_id: ClientId) -> Result<()> {
        self.client_id = client_id;
        let connection_id: ConnectionId = self.client_id; // same stub behavior
        let heartbeat_ms = self.server_config.borrow().global_config.heartbeat_ms;
        debug!(heartbeat_ms, "setting heartbeat cadence");

        self.send_json(&ServerToClient::ServerHello {
            connection_id,
            heartbeat_ms,
        })
        .await?;

        self.state = ConnectionState::Initialised;
        Ok(())
    }

    pub async fn on_authenticate(
        &mut self,
        user_id: &UserId,
        access: &AuthToken,
    ) -> Result<()> {
        debug!(?self.client_id, ?user_id, "authenticate");
        self.user_id = user_id.clone();
        match validate_access_token(&self.user_id, access).await {
            Ok(()) => {
                self.state = ConnectionState::Authorised;
                self.send_json(&ServerToClient::Authorise { success: true })
                    .await?;
                Ok(())
            }
            Err(err_msg) => {
                self.send_json(&err_msg).await?;
                self.send_json(&ServerToClient::Authorise { success: false })
                    .await
            }
        }
    }

    pub async fn on_request_sessions(&mut self, project: ProjectId) -> Result<()> {
        debug!(?self.client_id, ?project, "request_sessions");

        let items = {
            let sh = session().read().await;
            sh.available_for(&self.user_id, project)
        };

        info!("available sessions: {items:?}");
        self.send_json(&ServerToClient::AvailableSessions { items })
            .await
    }

    pub async fn on_connect_sesh(&mut self, session_id: SessionId) -> Result<()> {
        debug!(
            "{}#{} requested session #{}",
            self.user_id, self.client_id, session_id
        );

        // first check whether this user is already connected,
        // if yes return early with an error
        if let Some(err_msg) = {
            let sh = session().read().await;
            if let Some(sesh) = sh.active_session(&self.user_id) {
                Some(ServerToClient::Error {
                    code: "ALREADY_CONNECTED".into(),
                    message: format!(
                        "user {} is already connected to session {:?}",
                        self.user_id, sesh
                    ),
                })
            } else {
                None
            }
        } {
            self.send_json(&err_msg).await.okay();
            return Ok(());
        }

        // second, check if the session already exists and the container
        // is booted. if it is, check permissions, and return early with
        // either SessionReady or an error
        if let Some(ret_early) = {
            let sh = session().read().await;
            match sh.live_instances.get(&session_id) {
                Some(instance) => {
                    debug!(
                        "for user {}, found live instance {instance:?}",
                        &self.user_id
                    );
                    let allowed = instance.info.owner == self.user_id
                        || instance.info.with_access.contains(&self.user_id);

                    if !allowed {
                        Some(ServerToClient::Error {
                            code: "FORBIDDEN".into(),
                            message: "you do not have access to this session".into(),
                        })
                    } else {
                        Some(ServerToClient::SessionReady {
                            session_id,
                            url: instance.container.session_addr.clone(),
                            heartbeat: sh.server_cfg.borrow().global_config.heartbeat_ms,
                            sat: instance.container.sat,
                        })
                    }
                }
                _ => None,
            }
        } {
            self.send_json(&ret_early).await.okay();
            return Ok(());
        }

        // if we got to here,
        // session is not booted,
        // we need to create a container

        debug!(
            "user {} requesting unbooted session #{}",
            self.user_id, session_id
        );
        // get the stuff from the lock
        let stuff = {
            let sh = session().read().await;
            (
                sh.storage.sessions.get(&session_id).cloned(),
                sh.storage.session_configs.get(&session_id).cloned(),
                sh.orchestrator.clone(),
            )
            // note on clone() vs cloned():
            //   clone and cloned are defined such that
            //   the following diagram commutes:
            //
            //       Option(&T)  ---[ in^-1 ]->   1 + &T
            //           |                          |
            //         cloned                    1 + clone
            //           |                          |
            //           ↓                          ↓
            //       Option(T)   ---[ in^-1 ]->   1 + T
            //
        };

        let (sesh, cfg, orchestrator) = match stuff {
            (Some(sesh), Some(cfg), o) => (sesh.clone(), cfg.clone(), o),
            (None, _, _) => {
                self.send_json(&ServerToClient::Error {
                    code: "SESSION_NOT_FOUND".into(),
                    message: "session not found or not active".into(),
                })
                .await
                .okay();
                return Ok(());
            }
            (_, None, _) => {
                self.send_json(&ServerToClient::Error {
                    code: "SESSION_CONFIG_NOT_FOUND".into(),
                    message: "session config is missing".into(),
                })
                .await
                .okay();
                return Ok(());
            }
        };

        let handle = SessionHandler::request_container(orchestrator, cfg, &sesh)
            .await
            .map_err(|e| anyhow!(e).context("failed to request container"))?;

        // commit + fetch sat
        let (sat, url) = {
            let mut sh = session().write().await;
            sh.commit_launch(self.client_id, session_id, sesh.clone(), handle)
        };

        let heartbeat = session()
            .read()
            .await
            .server_cfg
            .borrow()
            .global_config
            .heartbeat_ms;
        // Respond
        self.send_json(&ServerToClient::SessionReady {
            session_id,
            url,
            heartbeat,
            sat,
        })
        .await
    }

    pub async fn on_create(
        &mut self,
        template: &str,
        name: &str,
        project: ProjectId,
    ) -> Result<()> {
        debug!(?self.client_id, "create");

        if let Some(err_msg) = {
            let sh = session().read().await;
            if let Some(sesh) = sh.active_session(&self.user_id) {
                Some(ServerToClient::Error {
                    code: "ALREADY_CONNECTED".into(),
                    message: format!(
                        "user {} is already connected to session {:?}",
                        self.user_id, sesh
                    ),
                })
            } else if sh.available_for(&self.user_id, project.clone()).len()
                >= self
                    .server_config
                    .borrow()
                    .max_sessions_per_user_per_project
            {
                Some(ServerToClient::Error {
                    code: "MAX_SESSIONS_REACHED".into(),
                    message: "you can't make more sessions, reuse an existing one".into(),
                })
            } else {
                None
            }
        } {
            self.send_json(&err_msg).await.okay();
            return Ok(());
        }

        let cfg = match parse_user_container_template(template) {
            Ok(cfg) => cfg,
            Err(msg) => {
                self.send_json(&msg).await?;
                return Ok(());
            }
        };

        // create + prepare (no await under lock)
        let (info, orchestrator) = {
            let mut sh = session().write().await;
            (
                sh.create_session(&self.user_id, name.to_string(), project, &cfg),
                sh.orchestrator.clone(),
            )
        };

        // async container request
        let container =
            match SessionHandler::request_container(orchestrator, cfg, &info).await {
                Ok(c) => c,
                Err(message) => {
                    self.send_json(&ServerToClient::Error {
                        code: "SESSION_START_FAIL".into(),
                        message,
                    })
                    .await
                    .okay();
                    return Ok(());
                }
            };

        // commit + fetch sat
        let (sat, url) = {
            let mut sh = session().write().await;
            // mark instance as live
            sh.commit_launch(self.client_id, info.id, info.clone(), container)
        };

        let heartbeat = session()
            .read()
            .await
            .server_cfg
            .borrow()
            .global_config
            .heartbeat_ms;
        // Respond
        self.send_json(&ServerToClient::SessionReady {
            session_id: info.id,
            url,
            heartbeat,
            sat,
        })
        .await
    }

    pub async fn on_delete_sesh(&mut self, session_id: SessionId) {
        // checks:
        // - session exists
        // - user is owner

        debug!("{} is deleting session {session_id}", self.user_id);

        let maybe_sesh = {
            let mut sh = session().write().await;
            let Some(info) = sh.storage.sessions.get(&session_id) else {
                self.send_json(&ServerToClient::Error {
                    code: "SESSION_NOT_FOUND".into(),
                    message: format!("cannot delete session {session_id}, it doesnt exist"),
                })
                .await
                .okay();
                return;
            };

            if info.owner != self.user_id {
                self.send_json(&ServerToClient::Error {
                    code: "DELETE_SESSION_ERR".into(),
                    message: "permission denied".into(),
                })
                .await
                .okay();
                return;
            }

            let _ = sh.storage.sessions.remove(&session_id);
            let _ = sh.storage.session_configs.remove(&session_id);
            sh.storage.state = 1;

            sh.live_instances
                .remove(&session_id)
                .map(|i| (i, sh.orchestrator.clone()))
        };

        if let Some((inst, orchestrator)) = maybe_sesh
            && let Err(message) = orchestrator.delete_container(&inst.container.name).await
        {
            self.send_json(&ServerToClient::Error {
                code: "DELETE_SESSION_ERR".into(),
                message,
            })
            .await
            .okay();
        }

        info!("deleted session {session_id}");
    }

    pub async fn on_delete_project(&mut self, name: String) {
        // checks:
        // - project exists
        // - user is owner

        let (containers, orchestrator) = {
            let mut sh = session().write().await;
            let Some(info) = sh.storage.projects.get(&name) else {
                self.send_json(&ServerToClient::Error {
                    code: "PROJECT_NOT_FOUND".into(),
                    message: format!("cannot delete project {name}, it doesnt exist"),
                })
                .await
                .okay();
                return;
            };

            if info.owner != self.user_id {
                self.send_json(&ServerToClient::Error {
                    code: "DELETE_PROJECT_ERR".into(),
                    message: "permission denied".into(),
                })
                .await
                .okay();
                return;
            }

            let p = sh.storage.projects.remove(&name);
            sh.storage.state = 1;

            let sessions = p.map(|pp| pp.sessions).unwrap_or_default();

            let containers = sessions
                .iter()
                .filter_map(|s| {
                    sh.storage.session_configs.remove(s);
                    sh.storage.sessions.remove(s);
                    sh.live_instances.remove(s)
                })
                .collect::<Vec<_>>();

            (containers, sh.orchestrator.clone())
        };

        for inst in containers {
            if let Err(message) = orchestrator.delete_container(&inst.container.name).await
            {
                self.send_json(&ServerToClient::Error {
                    code: "DELETE_SESSION_ERR".into(),
                    message,
                })
                .await
                .okay();
            }
        }

        info!("deleted project {name}");
    }

    pub async fn on_create_project(&mut self, name: &str, members: &[String]) {
        debug!("{} is creating project {name}", self.user_id);
        let mut sh = session().write().await;
        if sh.storage.projects.contains_key(name) {
            self.send_json(&ServerToClient::Error {
                code: "PROJECT_EXISTS".into(),
                message: format!("project {name} already exists"),
            })
            .await
            .okay();
            return;
        }
        if sh
            .storage
            .projects
            .iter()
            .filter(|(_, p)| p.owner == self.user_id)
            .count()
            > sh.server_cfg.borrow().max_projects_per_user
        {
            self.send_json(&ServerToClient::Error {
                code: "PROJECT_LIMIT_REACHED".into(),
                message: "you have too many projects, maybe get a life".into(),
            })
            .await
            .okay();
            return;
        }
        sh.storage.projects.insert(
            name.to_string(),
            Project {
                name: name.to_string(),
                owner: self.user_id.clone(),
                members: members.iter().map(|x| x.to_string()).collect(),
                issues: BTreeSet::new(),
                sessions: BTreeSet::new(),
            },
        );
        sh.storage.state = 1;
        info!("created project {name} [{members:?}]");
    }

    pub async fn on_request_projects(&mut self) {
        let sh = session().read().await;
        let projects = sh
            .storage
            .projects
            .values()
            .filter(|v| v.owner == self.user_id || v.members.contains(&self.user_id))
            .cloned()
            .collect::<Vec<_>>();
        info!("found projects: {projects:?}");
        self.send_json(&ServerToClient::AvailableProjects { items: projects })
            .await
            .okay();
    }

    pub async fn on_create_issue(
        &mut self,
        in_project: &ProjectId,
        title: &str,
        desc: &str,
        assigned: &[UserId],
    ) {
        let mut sh = session().write().await;
        if let Some(p) = sh.storage.projects.get_mut(in_project) {
            let issue = Issue {
                status: IssueStatus::Open,
                assigned: assigned.iter().map(|x| x.to_string()).collect(),
                title: title.to_string(),
                description: desc.to_string(),
            };
            info!("created issue {issue:?}");
            p.issues.insert(issue);
            sh.storage.state = 1;
        } else {
            self.send_json(&ServerToClient::Error {
                code: "PROJECT_NOT_FOUND".into(),
                message: format!("could not create issue {title}, no project {in_project}"),
            })
            .await
            .okay();
        }
    }

    pub async fn on_request_users(&mut self) {
        debug!("{} is requesting users", self.user_id);
        let sh = session().read().await;
        let users = sh
            .server_cfg
            .borrow()
            .users
            .keys()
            .cloned()
            .collect::<Vec<_>>();
        debug!("found users: {users:?}");
        self.send_json(&ServerToClient::AvailableUsers { items: users })
            .await
            .okay();
    }
}
