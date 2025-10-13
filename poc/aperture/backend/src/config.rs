//! client side config

use aperture_lib::config::Config;
use aperture_lib::token;
use aperture_lib::token::AuthToken;
use serde::Deserialize;
use serde::Serialize;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClientConfig {
    /// server address, e.g. "wss://aperture.example.com/socket"
    pub server_addr: String,
    pub sub_path: String,
    pub auth_token: AuthToken,
    pub shared: Config,
}

impl Default for ClientConfig {
    fn default() -> Self {
        ClientConfig {
            server_addr: "ws://127.0.0.1:8080".to_string(),
            sub_path: "/aperture".to_string(),
            auth_token: token(),
            shared: Config::default(),
        }
    }
}

impl ClientConfig {
    /// get the full url to connect to
    pub fn full_url(&self) -> String {
        format!("{}{}", self.server_addr, self.sub_path)
    }
}
