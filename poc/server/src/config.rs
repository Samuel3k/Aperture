//! declarative configuration, specifically for the server

use core::default::Default;
use std::collections::BTreeMap;
use std::path::PathBuf;
use std::str::FromStr;

use aperture_lib::config::AbstractConfig;
use aperture_lib::config::Config;
use aperture_lib::container_cfg::ServerContainerConfig;
use aperture_lib::token::AuthToken;
use aperture_lib::token::UserId;
use serde::Deserialize;
use serde::Serialize;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct ServerConfig {
    /// listen on address (e.g. 127.0.0.1)
    pub addr: String,
    pub port: u16,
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
    /// all the details about containers
    pub container_cfg: ServerContainerConfig,
    #[serde(default)]
    pub users: BTreeMap<UserId, AuthToken>,
}

impl AbstractConfig for ServerConfig {}

impl Default for ServerConfig {
    fn default() -> Self {
        ServerConfig {
            addr: "127.0.0.1".to_string(),
            port: 6969,
            path: "/aperture".to_string(),
            global_config: Config::default(),
            max_connections: 5,
            // use_tls: false,
            max_projects_per_user: 3,
            max_sessions_per_user_per_project: 3,
            storage_path: default_database_path(),
            container_cfg: ServerContainerConfig {
                images: vec![],
                max_memory: 128 * 1024 * 1024,
                max_mem_swap: Some(256 * 1024 * 1024),
                max_cpus: 1,
                max_pids: 256,
                network_mode: Some("bridge".into()),
                port_binding: Default::default(),
                restart_policy: Default::default(),
                workdir: Default::default(),
                allowed_env_keys: Default::default(),
                startup_cmd: Default::default(),
            },
            users: BTreeMap::from([("john_lennon".into(), AuthToken::from(9091971))]),
        }
    }
}

fn default_database_path() -> PathBuf {
    // fist check if there is an environment variable set
    if let Ok(Ok(p)) = std::env::var("APERTURE_DB").map(|s| PathBuf::from_str(&s)) {
        p
    }
    // next try the system service store
    else if let Ok(f) = PathBuf::from_str("/var/lib/")
        && f.is_dir()
    {
        PathBuf::from_str("/var/lib/aperture.db").unwrap()
    }
    // next try some places in the home directory
    else if let Ok(Ok(f)) = std::env::var("HOME").map(|s| PathBuf::from_str(&s))
        && f.is_dir()
        && let ls = f.join(PathBuf::from_str(".local/share").unwrap())
        && ls.is_dir()
    {
        ls.join(PathBuf::from_str("aperture.db").unwrap())
    }
    // if all that failed, we are probably on windows
    else {
        todo!("windows:)))))");
    }
}

pub(super) fn default_config_path() -> PathBuf {
    // fist check if there is an environment variable set
    if let Ok(Ok(p)) = std::env::var("APERTURE_SERVER_CONF").map(|s| PathBuf::from_str(&s))
    {
        p
    }
    // next try the system service store
    else if let Ok(f) = PathBuf::from_str("/etc/")
        && f.is_dir()
    {
        PathBuf::from_str("/etc/aperture.toml").unwrap()
    }
    // next try some places in the home directory
    else if let Ok(Ok(f)) = std::env::var("HOME").map(|s| PathBuf::from_str(&s))
        && f.is_dir()
        && let ls = f.join(PathBuf::from_str(".config/").unwrap())
        && ls.is_dir()
    {
        let ap = PathBuf::from_str("aperture").unwrap();
        let _ = std::fs::create_dir(ls.join(&ap));
        ls.join(ap).join(PathBuf::from_str("server.toml").unwrap())
    }
    // if all that failed, we are probably on windows
    else {
        todo!("windows:)))))");
    }
}
