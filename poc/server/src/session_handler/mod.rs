//! session handler logic

pub mod storage;

use std::collections::BTreeMap;
use std::path::PathBuf;
use std::sync::Arc;

use anyhow::Result;
use aperture_lib::config::read_config_file;
use aperture_lib::session::SessionSummary;
use aperture_lib::token::AuthToken;
use aperture_lib::token::ClientId;
use aperture_lib::token::SessionId;
use aperture_lib::token::UserId;
use once_cell::sync::Lazy;
use tokio::sync::RwLock;

use crate::CONFIG_PATH;
use crate::config::ServerConfig;
use crate::containers::ContainerHandle;
use crate::containers::config::ContainerConfig;
use crate::orchestrator::Orchestrator;
use crate::session_handler::storage::SessionStorage;

/// todo: docs
pub static SESSION_HANDLER: Lazy<RwLock<SessionHandler>> =
    Lazy::new(|| RwLock::new(SessionHandler::new()));

/// the singleton that keeps track of live instances, storage,
#[derive(Debug)]
pub struct SessionHandler {
    pub storage: SessionStorage,
    pub orchestrator: Arc<Orchestrator>,
    pub live_instances: BTreeMap<SessionId, SessionInstance>,
}

impl SessionHandler {
    fn new() -> Self {
        let config_path: PathBuf = CONFIG_PATH.clone();
        let server_config: ServerConfig = read_config_file(&config_path).unwrap();
        let storage = SessionStorage::from_file(&server_config.storage_path).unwrap();

        Self {
            storage,
            orchestrator: Arc::new(Orchestrator::boot()),
            live_instances: BTreeMap::new(),
        }
    }

    pub fn available_for(&self, client_id: ClientId) -> Vec<SessionSummary> {
        self.storage
            .sessions
            .values()
            .filter(|s| s.owner == client_id || s.with_access.contains(&client_id))
            .cloned()
            .collect()
    }

    pub fn create_session(&mut self, user: UserId) -> SessionSummary {
        let info = SessionSummary::new(user);
        self.storage.sessions.insert(info.session_id, info.clone());
        self.storage.state = 1;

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
        cfg: ContainerConfig,
        info: SessionSummary,
        server_cfg: ServerConfig,
    ) -> Result<ContainerHandle, String> {
        orchestrator
            .request_container(&cfg, &info, &server_cfg)
            .await
            .map_err(|e| e.to_string())
    }

    pub fn commit_launch(
        &mut self,
        session_id: SessionId,
        info: SessionSummary,
        container: ContainerHandle,
    ) {
        let instance = SessionInstance {
            info,
            access: aperture_lib::token(),
            container,
        };
        self.live_instances.insert(session_id, instance);
    }

    // pub async fn launch_session(
    //     &mut self,
    //     session_id: SessionId,
    //     cfg: &ContainerConfig,
    //     server_config: &ServerConfig,
    // ) -> Result<(), String> {
    //     let info = if let Some(i) = self.storage.sessions.get(&session_id) {
    //         i
    //     } else {
    //         return Err("session does not exist".into());
    //     };
    //
    //     let container = self
    //         .orchestrator
    //         .request_container(cfg, info, server_config)
    //         .await.map_err(|e| e.to_string())?;
    //
    //     let instance = SessionInstance {
    //         info: info.clone(),
    //         access: aperture_lib::token(),
    //         container,
    //     };
    //
    //     self.live_instances.insert(session_id, instance);
    //     Ok(())
    // }
}

#[derive(Debug)]
pub struct SessionInstance {
    pub info: SessionSummary,
    pub access: AuthToken,
    pub container: ContainerHandle,
}
