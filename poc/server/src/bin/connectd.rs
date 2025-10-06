//! connection handler daemon process

use anyhow::Result;
use anyhow::anyhow;
use aperture_server::config::ServerConfig;
use aperture_server::connection::handler::ConnectionHandler;
use tokio::net::TcpListener;
use tracing::info;
use tracing::log::debug;

#[tokio::main]
async fn main() -> Result<()> {
    // Initialize tracing subscriber for logging
    tracing_subscriber::fmt()
        .with_max_level(tracing::Level::TRACE)
        .init();

    info!("Starting server");

    // create a [`ConnectionHandler`] instance with the server config
    let server_config = ServerConfig::default(); // default for now
    let handler = ConnectionHandler::new(server_config);

    // Build router and start server
    let app = handler.router();
    debug!("router created: {:?}", app);

    // Bind address from env or default
    let addr =
        std::env::var("CONNECTD_ADDR").unwrap_or_else(|_| "127.0.0.1:8080".to_string());
    let listener = TcpListener::bind(&addr)
        .await
        .map_err(|e| anyhow!("failed to bind {}: {}", addr, e))?;

    info!("connectd listening on http://{} (ws at /ws)", addr);

    axum::serve(listener, app)
        .await
        .map_err(|e| anyhow!("server error: {}", e))?;

    Ok(())
}
