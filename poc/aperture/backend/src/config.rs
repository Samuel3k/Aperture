//! client side config

use aperture_lib::config::Config;
use aperture_lib::token;
use aperture_lib::token::AuthToken;
use serde::Deserialize;
use serde::Serialize;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct ClientConfig {
    /// server address, e.g. "wss://aperture.example.com/socket"
    pub server_addr: String,
    pub sub_path: String,
    pub auth_token: AuthToken,
    pub shared: Config,
    /// optional max file size in bytes, if set files larger than this will be
    /// rejected
    ///
    /// since files should be stored in memory, it's important to prevent the
    /// user from crashing their own system by loading a huge file
    pub max_file_size: Option<usize>,
}

impl Default for ClientConfig {
    fn default() -> Self {
        ClientConfig {
            server_addr: "ws://127.0.0.1:8080".to_string(),
            sub_path: "/aperture".to_string(),
            auth_token: token(),
            shared: Config::default(),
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
