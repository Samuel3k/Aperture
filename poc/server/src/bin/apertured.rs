//! aperture main process.
//!
//! responsible for
//! - starting connection listener
//! - providing database access

use std::path::PathBuf;
use std::time::Duration;

use aperture_lib::config::Config;
use aperture_lib::config::read_config_file;
use aperture_server::CONFIG_PATH;
use aperture_server::config::ServerConfig;
use aperture_server::connection::listener;
use aperture_server::session_handler::SESSION_HANDLER;
use bollard::Docker;
use tokio::sync::watch;
use tokio::sync::watch::Receiver;
use tokio::time::sleep;
use tracing::error;
use tracing::info;
use tracing::warn;

pub struct ServerConfigHandle {
    /// in case we need to hot-swap the config at any point
    #[allow(dead_code)]
    cfg_tx: watch::Sender<ServerConfig>,
    cfg_rx: watch::Receiver<ServerConfig>,
}

impl ServerConfigHandle {
    pub fn new(cfg: ServerConfig) -> Self {
        let (cfg_tx, cfg_rx) = watch::channel(cfg);
        Self { cfg_tx, cfg_rx }
    }

    pub fn subscribe(&self) -> Receiver<ServerConfig> {
        self.cfg_rx.clone()
    }
}

#[tokio::main]
async fn main() -> ! {
    // Initialize tracing subscriber for logging
    tracing_subscriber::fmt()
        .with_max_level(tracing::Level::DEBUG)
        .without_time()
        .init();

    info!("aperture launching...");

    // read config file
    let config_path: PathBuf = CONFIG_PATH.clone();

    let server_config = match read_config_file(&config_path) {
        Ok(cfg) => cfg,
        Err(e) => {
            error!("could not read config file: {}", e);
            // create default config file
            let default_cfg = aperture_server::config::ServerConfig::default();
            if let Err(e) =
                std::fs::write(&config_path, Config::format_string(&default_cfg).unwrap())
            {
                error!("could not create default config file: {}", e);
                panic!("could not create default config file: {}", e);
            } else {
                info!("default config file created at {}", config_path.display());
            }
            default_cfg
        }
    };

    let server_cfg = ServerConfigHandle::new(server_config);

    match Docker::connect_with_unix_defaults() {
        Ok(_) => {}
        Err(e) => {
            error!("failed to connect to docker: {e:?}");
            warn!("subsequent calls to DOCKER will cause the server to crash");
        }
    }

    // start listening
    let _ch = tokio::spawn(listener::run(server_cfg.subscribe()));

    loop {
        // periodically save storage
        sleep(Duration::from_secs(5)).await;
        {
            let mut lock = SESSION_HANDLER.write().await;
            match lock.storage.state {
                0 => continue,
                1 => {
                    lock.storage
                        .save(&server_cfg.cfg_rx.borrow().storage_path)
                        .unwrap();
                    lock.storage.state = 0;
                }
                _ => unreachable!(),
            }
        }
    }
}
