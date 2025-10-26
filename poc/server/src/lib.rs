use std::path::PathBuf;
use std::sync::LazyLock;

use tokio::sync::RwLock;

use crate::config::default_config_path;
use crate::session_handler::SESSION_HANDLER;
use crate::session_handler::SessionHandler;

pub mod auth;
pub mod config;
pub mod connection;
pub mod containers;
pub mod projects;
pub mod session_handler;

pub static CONFIG_PATH: LazyLock<PathBuf> = LazyLock::new(|| {
    let cfg = default_config_path();
    tracing::info!("found default config at {}", cfg.display());
    cfg
});

pub fn session() -> &'static RwLock<SessionHandler> {
    SESSION_HANDLER
        .get()
        .expect("session handler init invariant broken")
}
