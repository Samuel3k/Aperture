use anyhow::Result;
use anyhow::anyhow;
use aperture_lib::DiscardResult;
use aperture_lib::connection::ConnectionState;
use aperture_lib::messages::ServerToClient;
use aperture_lib::token::AuthToken;
use aperture_lib::token::ClientId;
use aperture_lib::token::ConnectionId;
use aperture_lib::token::SerialId;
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

    pub async fn on_client_hello(
        &mut self,
        client_id: ClientId,
        user_id: &UserId,
    ) -> Result<()> {
        self.client_id = client_id;
        self.user_id = user_id.clone();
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

    pub async fn on_authenticate(&mut self, access: &AuthToken) -> Result<()> {
        debug!(?self.client_id, "authenticate");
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

    pub async fn on_request_sessions(&mut self) -> Result<()> {
        debug!(?self.client_id, "request_sessions");

        let items = {
            let sh = session().read().await;
            sh.available_for(&self.user_id)
        };
        self.send_json(&ServerToClient::AvailableSessions { items })
            .await
    }

    pub async fn on_attach(
        &mut self,
        session_id: SessionId,
        req_id: SerialId,
    ) -> Result<()> {
        debug!(?self.client_id, "attach");

        let reply = {
            let sh = session().read().await;
            if let Some(sesh) = sh.active_session(&self.user_id) {
                ServerToClient::Error {
                    code: "ALREADY_CONNECTED".into(),
                    message: format!(
                        "user {} is already connected to session {:?}",
                        self.user_id, sesh
                    ),
                }
            } else {
                match sh.live_instances.get(&session_id) {
                    Some(instance) => {
                        let allowed = instance.info.owner == self.user_id
                            || instance.info.with_access.contains(&self.user_id);

                        if !allowed {
                            ServerToClient::Error {
                                code: "FORBIDDEN".into(),
                                message: "you do not have access to this session".into(),
                            }
                        } else {
                            ServerToClient::SessionReady {
                                session_id,
                                url: instance.container.host_addr.clone(),
                                resp_id: req_id,
                                sat: instance.access,
                            }
                        }
                    }
                    None => match sh.storage.sessions.get(&session_id) {
                        Some(x) => {
                            info!("booting session {x:?}");
                            todo!()
                        }
                        None => ServerToClient::Error {
                            code: "SESSION_NOT_FOUND".into(),
                            message: "session not found or not active".into(),
                        },
                    },
                }
            }
        };
        self.send_json(&reply).await
    }

    pub async fn on_create(&mut self, template: &str, req_id: SerialId) -> Result<()> {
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
            } else if sh.available_for(&self.user_id).len()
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
        let (session_id, orchestrator, info) = {
            let mut sh = session().write().await;
            let session_summary = sh.create_session(&self.user_id);
            let session_id = session_summary.id;
            sh.prepare_launch(session_id)
                .map(|(o, i)| (session_id, o, i))
        }
        .map_err(|e| anyhow!(e).context("prepare_launch failed"))?;

        // async container request
        let container = SessionHandler::request_container(orchestrator, cfg, info.clone())
            .await
            .map_err(|e| anyhow!(e).context("failed to request container"))?;

        // commit + fetch sat
        let (sat, url) = {
            let mut sh = session().write().await;
            sh.commit_launch(self.client_id, session_id, info.clone(), container);
            sh.live_instances
                .get(&session_id)
                .map(|inst| (inst.access, inst.container.host_addr.clone()))
        }
        .ok_or_else(|| anyhow!("live instance missing after commit"))?;

        // Respond
        self.send_json(&ServerToClient::SessionReady {
            session_id,
            url,
            resp_id: req_id,
            sat,
        })
        .await
    }
}
