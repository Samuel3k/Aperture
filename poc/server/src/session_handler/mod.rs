//! session handler logic

pub mod storage;
use std::collections::BTreeMap;
use std::sync::Arc;
use std::sync::OnceLock;

use anyhow::Result;
use aperture_lib::DiscardResult;
use aperture_lib::container_cfg::UserContainerConfig;
use aperture_lib::session::SessionState;
use aperture_lib::session::SessionSummary;
use aperture_lib::token::AuthToken;
use aperture_lib::token::ClientId;
use aperture_lib::token::ProjectId;
use aperture_lib::token::SessionId;
use aperture_lib::token::UserId;
use bollard::query_parameters::StopContainerOptionsBuilder;
use tokio::sync::RwLock;
use tokio::sync::watch::Receiver;
use tracing::debug;

use crate::config::ServerConfig;
use crate::containers::ContainerHandle;
use crate::containers::orchestrator::Orchestrator;
use crate::session_handler::storage::SessionStorage;

/// todo: docs
pub static SESSION_HANDLER: OnceLock<RwLock<SessionHandler>> = OnceLock::new();

/// the singleton that keeps track of live instances, storage,
#[derive(Debug)]
pub struct SessionHandler {
    pub server_cfg: Receiver<ServerConfig>,
    pub storage: SessionStorage,
    pub orchestrator: Arc<Orchestrator>,
    pub live_instances: BTreeMap<SessionId, SessionInstance>,
    pub connected_users: BTreeMap<UserId, SessionId>,
}

impl SessionHandler {
    pub async fn new(server_cfg: Receiver<ServerConfig>) -> Result<Self> {
        println!("session handler has been initialised");
        let storage = SessionStorage::from_file(&server_cfg.borrow().storage_path)
            .await
            .unwrap();

        Ok(Self {
            storage,
            orchestrator: Arc::new(Orchestrator::boot(server_cfg.clone())?),
            live_instances: BTreeMap::new(),
            server_cfg,
            connected_users: BTreeMap::new(),
        })
    }

    pub fn available_for(
        &self,
        user_id: &UserId,
        in_project: ProjectId,
    ) -> Vec<SessionSummary> {
        let proj = self
            .storage
            .projects
            .get(&in_project)
            .map(|p| p.sessions.clone())
            .unwrap_or_default();

        self.storage
            .sessions
            .values()
            .filter(|s| proj.contains(&s.id))
            .filter(|s| &s.owner == user_id || s.with_access.contains(user_id))
            .cloned()
            .collect::<Vec<_>>()
    }

    pub fn active_session(&self, user_id: &UserId) -> Option<SessionSummary> {
        self.connected_users
            .get(user_id)
            .and_then(|s| self.live_instances.get(s).map(|i| i.info.clone()))
    }

    pub fn create_session(
        &mut self,
        user: &UserId,
        name: String,
        in_project: ProjectId,
        cfg: &UserContainerConfig,
    ) -> SessionSummary {
        let info = SessionSummary::new(user.clone(), name, in_project.clone(), cfg);
        self.storage.sessions.insert(info.id, info.clone());
        self.storage.session_configs.insert(info.id, cfg.clone());
        self.storage.state = 1;
        if let Some(p) = self.storage.projects.get_mut(&in_project) {
            p.sessions.insert(info.id);
        } else {
            tracing::error!(
                "tried to add session {} to project {:?} but it doesn't exist",
                info.name,
                in_project
            );
        }

        info
    }

    pub fn prepare_launch(
        &mut self,
        session_id: SessionId,
    ) -> Result<(Arc<Orchestrator>, SessionSummary), String> {
        let info = self
            .storage
            .sessions
            .get(&session_id)
            .ok_or_else(|| "session does not exist".to_string())?
            .clone();

        Ok((self.orchestrator.clone(), info))
    }

    pub async fn request_container(
        orchestrator: Arc<Orchestrator>,
        cfg: UserContainerConfig,
        info: &SessionSummary,
    ) -> Result<ContainerHandle, String> {
        let name = format!("user-{}-{}", info.owner, info.id);
        if orchestrator
            .container_exists(&name)
            .await
            .map_err(|e| e.to_string())?
        {
            orchestrator
                .start_existing_container(&name)
                .await
                .map_err(|e| e.to_string())
        } else {
            orchestrator
                .request_container(cfg, info)
                .await
                .map_err(|e| e.to_string())
        }
    }

    pub fn commit_launch(
        &mut self,
        client_id: ClientId,
        session_id: SessionId,
        info: SessionSummary,
        container: ContainerHandle,
    ) -> (AuthToken, String) {
        let x = (container.sat, container.session_addr.clone());
        let instance = SessionInstance {
            info,
            creator: client_id,
            container,
        };
        debug!("created instance {instance:?}");
        self.live_instances.insert(session_id, instance);
        self.storage
            .sessions
            .get_mut(&session_id)
            .expect("what")
            .state = SessionState::Running;
        self.storage.state = 1;

        x
    }
}

#[derive(Debug)]
pub struct SessionInstance {
    pub info: SessionSummary,
    /// the client that instantiated this session
    pub creator: ClientId,
    pub container: ContainerHandle,
}

impl SessionHandler {
    pub async fn shutdown(&mut self) {
        eprintln!("dropping session handler");
        eprintln!("shutting down containers...");

        // shut down all container
        let docker = self.orchestrator.docker.clone();
        let ids = self.live_instances.values().collect::<Vec<_>>();
        for inst in ids {
            let _ = docker
                .stop_container(
                    &inst.container.id,
                    Some(StopContainerOptionsBuilder::new().t(5).build()),
                ) // sigterm then kill after 5s
                .await;
            self.storage
                .sessions
                .get_mut(&inst.info.id)
                .expect("huh")
                .state = SessionState::Comatose;
        }

        eprintln!("saving storage...");
        // save storage
        let save_path = self.server_cfg.borrow().storage_path.clone();
        self.storage.save(&save_path).okay(); // we are probably panicking anyway

        std::process::exit(0);
    }
}
