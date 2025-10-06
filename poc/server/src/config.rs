//! declarative configuration, specifically for the server

use core::default::Default;

use aperture_lib::config::Config;
use serde::Deserialize;
use serde::Serialize;

#[derive(Clone, Copy, Serialize, Deserialize)]
pub struct ServerConfig {
    pub global_config: Config,
    pub max_connections: usize,
    pub use_tls: bool,
}

impl Default for ServerConfig {
    fn default() -> Self {
        // for dev don't use TLS and limit to few connections
        ServerConfig {
            global_config: Config::default(),
            max_connections: 5,
            use_tls: false,
        }
    }
}
