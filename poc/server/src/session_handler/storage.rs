//! functionality relating to reusing sessions

use std::collections::BTreeMap;
use std::path::PathBuf;

use anyhow::Result;
use anyhow::anyhow;
use aperture_lib::DiscardResult;
use aperture_lib::container_cfg::UserContainerConfig;
use aperture_lib::projects::Project;
use aperture_lib::session::SessionSummary;
use aperture_lib::token::AuthToken;
use aperture_lib::token::ProjectId;
use aperture_lib::token::SessionId;
use aperture_lib::token::UserId;
use serde::Deserialize;
use serde::Serialize;

#[derive(Debug, Serialize, Deserialize)]
pub struct SessionStorage {
    #[serde(default)]
    pub users: BTreeMap<UserId, AuthToken>,
    #[serde(default)]
    pub projects: BTreeMap<ProjectId, Project>,
    #[serde(default)]
    pub sessions: BTreeMap<SessionId, SessionSummary>,
    #[serde(default)]
    pub session_configs: BTreeMap<SessionId, UserContainerConfig>,
    /// dirty bit:
    /// 0 |-> saved to file
    /// 1 |-> unsaved changes
    /// 2 |-> not initialised
    #[serde(default)]
    pub state: u8,
}

impl SessionStorage {
    pub async fn from_file(file: &PathBuf) -> Result<Self> {
        if let Some(parent) = file.parent() {
            tokio::fs::create_dir_all(parent).await.okay();
            tokio::fs::write(file, []).await.okay();
        }
        anyhow::ensure!(file.is_file(), "database file not found");

        // read the file lossy since we have the utf8 invariant from serde
        let content = std::fs::read_to_string(file)?;

        // deserialise "database"
        toml::from_str(&content).map_err(|e| anyhow!("session storage is corrupted: {e}"))
    }

    pub fn save(&mut self, to: &PathBuf) -> Result<()> {
        self.state = 0;
        std::fs::write(to, toml::to_string_pretty(self)?)
            .map_err(|e| anyhow!("error saving session storage: {e}"))
    }

    pub async fn refresh_from_file(&mut self, from: &PathBuf) -> Result<()> {
        let new = Self::from_file(from).await?;
        self.users = new.users;
        self.projects = new.projects;
        self.sessions = new.sessions;
        self.state = 0;
        Ok(())
    }
}
