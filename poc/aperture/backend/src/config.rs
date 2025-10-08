//! client side config

use serde::Deserialize;
use serde::Serialize;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClientConfig {
    /// server address, e.g. "wss://aperture.example.com/socket"
    pub server_addr: String,
    pub sub_path: String,
}

impl Default for ClientConfig {
    fn default() -> Self {
        ClientConfig {
            server_addr: "ws://127.0.0.1:8080".to_string(),
            sub_path: "/aperture".to_string(),
        }
    }
}

impl ClientConfig {
    /// get the full url to connect to
    pub fn full_url(&self) -> String {
        format!("{}{}", self.server_addr, self.sub_path)
    }
}
