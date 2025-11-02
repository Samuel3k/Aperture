//! connection handler listening process

use anyhow::Result;
use anyhow::anyhow;
use tokio::net::TcpListener;
use tokio::sync::watch::Receiver;
use tracing::debug;
use tracing::info;

use crate::config::ServerConfig;
use crate::connection::handler::ConnectionHandler;

pub async fn run(server_config: Receiver<ServerConfig>) -> Result<()> {
    info!("Starting server");

    // create a [`ConnectionHandler`] instance with the server config
    let handler = ConnectionHandler::new(server_config.clone());

    // Build router and start server
    let app = handler.router();
    debug!("router created: {:?}", app);

    // Bind address from env or default
    let addr = format!(
        "{}:{}",
        server_config.borrow().addr,
        server_config.borrow().port
    );
    let listener = TcpListener::bind(&addr)
        .await
        .map_err(|e| anyhow!("failed to bind {}: {}", addr, e))?;

    info!(
        "connectd listening on ws://{}{}",
        addr,
        server_config.borrow().path
    );

    axum::serve(listener, app)
        .await
        .map_err(|e| anyhow!("server error: {}", e))?;

    Ok(())
}
