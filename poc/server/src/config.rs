//! declarative configuration, specifically for the server

use core::default::Default;

use aperture_lib::config::Config;
use serde::Deserialize;
use serde::Serialize;

#[derive(Clone, Serialize, Deserialize)]
pub struct ServerConfig {
    pub addr: String,
    pub path: String,
    pub global_config: Config,
    pub max_connections: usize,
    pub use_tls: bool,
}

impl Default for ServerConfig {
    fn default() -> Self {
        // for dev don't use TLS and limit to few connections
        ServerConfig {
            addr: "127.0.0.1:8080".to_string(),
            path: "/aperture".to_string(),
            global_config: Config::default(),
            max_connections: 5,
            use_tls: false,
        }
    }
}
