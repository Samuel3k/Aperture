//! declarative configuration, specifically for the server

use core::default::Default;
use std::path::PathBuf;
use std::str::FromStr;

use aperture_lib::config::Config;
use serde::Deserialize;
use serde::Serialize;

#[derive(Clone, Serialize, Deserialize)]
pub struct ServerConfig {
    /// listen on address (e.g. 127.0.0.1)
    pub addr: String,
    /// e.g. /ws or /aperture
    pub path: String,
    /// config shared with the client. server has precedence over client in case
    /// of duplicate settings set
    pub global_config: Config,
    /// max number of concurrent clients
    pub max_connections: usize,
    // pub use_tls: bool,
    pub max_projects_per_user: usize,
    pub max_sessions_per_user_per_project: usize,
    /// where to store the database
    pub storage_path: PathBuf,
    /// where to find the aperture session binary
    /// need this to tell docker to run on startup
    pub session_command: String,
    /// where to put workdir for docker containers
    pub docker_dir: String,
}

impl Default for ServerConfig {
    fn default() -> Self {
        ServerConfig {
            addr: "127.0.0.1:8080".to_string(),
            path: "/aperture".to_string(),
            global_config: Config::default(),
            max_connections: 5,
            // use_tls: false,
            max_projects_per_user: 3,
            max_sessions_per_user_per_project: 3,
            storage_path: PathBuf::from_str(env!("HOME"))
                .unwrap_or_else(|_| {
                    if cfg!(windows) {
                        todo!("idk where to put it on windows")
                    } else {
                        PathBuf::from_str("/home/").unwrap()
                    }
                })
                .join(".aperturedb"),
            session_command: "aperture_session".into(),
            docker_dir: "/tmp/aperture_docker/".into(),
        }
    }
}
