//! # Aperture Server-Side

use std::path::PathBuf;
use std::str::FromStr;

use aperture_lib::config::create_default_config_file;
use aperture_lib::config::try_detect_conf_path;
use once_cell::sync::Lazy;

use crate::config::ServerConfig;

pub mod auth;
pub mod config;
pub mod connection;
pub mod containers;
pub mod orchestrator;
pub mod projects;
pub mod session_handler;

pub static CONFIG_PATH: Lazy<PathBuf> = Lazy::new(|| {
    if let Some(p) = try_detect_conf_path("APERTURE_SERVER_CONF", "server") {
        p
    } else if cfg!(debug_assertions) {
        // create a default config at the expected path
        let path = PathBuf::from_str(&std::env::var("HOME").expect("no home variable?"))
            .unwrap()
            .join(PathBuf::from_str(".config/aperture/").unwrap());
        let file = path.join(PathBuf::from_str("config.toml").unwrap());
        std::fs::create_dir_all(path).expect("could not create .config directory");
        create_default_config_file::<ServerConfig>(&file)
            .expect("could not create default config!");
        file
    } else {
        panic!("no config set in release build");
    }
});
