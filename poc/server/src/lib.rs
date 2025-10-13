//! # Aperture Server-Side

use std::path::PathBuf;
use std::str::FromStr;

use once_cell::sync::Lazy;

pub mod auth;
pub mod config;
pub mod connection;
pub mod containers;
pub mod orchestrator;
pub mod projects;
pub mod session_handler;

pub static CONFIG_PATH: Lazy<PathBuf> = Lazy::new(|| {
    #[cfg(debug_assertions)]
    let x = PathBuf::from_str("/Users/andtsa/.config/aperture/server.toml").unwrap();
    #[cfg(not(debug_assertions))]
    let x = PathBuf::from_str(std::env!("APERTURE_SERVER_CONF")).unwrap();
    x
});
