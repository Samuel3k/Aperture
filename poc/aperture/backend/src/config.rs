//! client side config

use aperture_lib::config::AbstractConfig;
use aperture_lib::container_cfg::UserContainerConfig;
use aperture_lib::token;
use aperture_lib::token::AuthToken;
use aperture_lib::token::UserId;
use serde::Deserialize;
use serde::Serialize;

/// declarative configuration for the client
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct ClientConfig {
    /// an identifier for the client, can be a username or any other unique
    /// identifier, will be used to check for existing sessions etc
    #[serde(deserialize_with = "aperture_lib::config::validate_identifier")]
    pub user_id: UserId,
    /// server address, e.g. "wss://aperture.example.com"
    pub server_addr: String,
    /// e.g. /ws or /aperture
    pub sub_path: String,

    /// the token to send to the server to prove who we are
    pub auth_token: AuthToken,

    // not implemneted for PoC
    // pub shared: Config,
    /// optional max file size in bytes, if set files larger than this will be
    /// rejected
    ///
    /// since files should be stored in memory, it's important to prevent the
    /// user from crashing their own system by loading a huge file
    pub max_file_size: Option<usize>,
}

impl AbstractConfig for ClientConfig {}

impl Default for ClientConfig {
    fn default() -> Self {
        ClientConfig {
            user_id: "john_lennon".into(),
            server_addr: "ws://127.0.0.1:6969".to_string(),
            sub_path: "/aperture".to_string(),
            auth_token: token::Token(9091971),
            max_file_size: Some(10 * 1024 * 1024), // 10 MB
        }
    }
}

impl ClientConfig {
    /// get the full url to connect to
    pub fn full_url(&self) -> String {
        format!("{}{}", self.server_addr, self.sub_path)
    }
}

/// here for testing for now,
/// if it becomes a feature it should be integrated somewhere else
pub fn default_user_container_cfg() -> UserContainerConfig {
    UserContainerConfig {
        image: "aperture:latest".into(),
        env: Default::default(),
        memory: None,
        cpus: None,
        max_pids: None,
        allowlist: vec![],
        nix: String::new(),
    }
}
