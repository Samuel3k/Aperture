//! aperture main process.
//!
//! responsible for
//! - starting connection listener
//! - providing database access

use std::path::PathBuf;
use std::time::Duration;

use anyhow::bail;
use aperture_lib::DiscardResult;
use aperture_lib::config::Config;
use aperture_lib::config::read_config_file;
use aperture_server::CONFIG_PATH;
use aperture_server::config::ServerConfig;
use aperture_server::connection::listener;
use aperture_server::session;
use aperture_server::session_handler::SESSION_HANDLER;
use aperture_server::session_handler::SessionHandler;
use bollard::Docker;
use tokio::io::AsyncBufReadExt;
use tokio::io::BufReader;
use tokio::io::stdin;
use tokio::sync::RwLock;
use tokio::sync::watch;
use tokio::sync::watch::Receiver;
use tokio::time::interval;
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
async fn main() -> anyhow::Result<()> {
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

    // initialise the global (singleton) handle
    // requires docker to be running
    let session_handler = match SessionHandler::new(server_cfg.subscribe()) {
        Ok(x) => x,
        Err(e) => {
            bail!(
                "could not start the orchestrating server, no docker engine is running: {e:?}"
            );
        }
    };

    SESSION_HANDLER.get_or_init(|| RwLock::new(session_handler));

    match Docker::connect_with_unix_defaults() {
        Ok(_) => {}
        Err(e) => {
            error!("failed to connect to docker: {e:?}");
            warn!("subsequent calls to DOCKER will cause the server to crash");
        }
    }

    // start listening
    let _ch = tokio::spawn(listener::run(server_cfg.subscribe()));

    let mut ticker = interval(Duration::from_secs(5));

    let mut reader = BufReader::new(stdin()).lines();

    loop {
        #[rustfmt::skip]
        tokio::select! {
            _ = tokio::signal::ctrl_c() => {
                eprintln!("^C received, shutting down");
                session().write().await.shutdown().await;
                return Ok(());
            }

            l = reader.next_line() => {
                if let Some(line) = l? {
                    if line.starts_with("exit") || line.starts_with("quit") {
                        session().write().await.shutdown().await;
                        std::process::exit(0);
                    } else if line.starts_with("useradd") {
                        let Ok(Some(name)) = reader.next_line().await else {
                            unreachable!()
                        };
                        let Ok(Some(token)) = reader.next_line().await else {
                            unreachable!()
                        };
                        session()
                            .write()
                            .await
                            .storage
                            .users
                            .insert(
                                name.clone(),
                                aperture_lib::token::Token::try_from(&token).unwrap()
                            );
                        info!("added {name} with pwd {token}");
                    } else if line.starts_with("readb") {
                        let mut sh = session().write().await;
                        let path = sh.server_cfg.borrow().storage_path.clone();
                        sh.storage.refresh_from_file(&path).okay();
                        info!("updated database from {}", path.display());
                    }
                }
            }

            _ = ticker.tick() => {
                // periodically save storage
                let mut lock = session().write().await;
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
}
