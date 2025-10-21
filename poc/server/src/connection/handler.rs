//! listen for incoming connections and create a state machine for each

use axum::Router;
use axum::extract::ws::WebSocket;
use axum::extract::ws::WebSocketUpgrade;
use axum::response::IntoResponse;
use axum::routing::get;
use futures::StreamExt;
use tokio::sync::watch;
use tokio::sync::watch::Receiver;
use tracing::error;
use tracing::info;

use crate::config::ServerConfig;
use crate::connection::instance::ConnectionInstance;

pub struct ConnectionHandler {
    server_config: Receiver<ServerConfig>,
}

impl ConnectionHandler {
    pub fn new(server_config: Receiver<ServerConfig>) -> Self {
        Self { server_config }
    }

    /// Build an axum Router that serves a websocket endpoint at /ws
    pub fn router(&self) -> Router {
        // Share config via state clone (ServerConfig is Copy/Clone? keep simple by
        // cloning)
        let cfg = self.server_config.clone();
        Router::new().route(
            &self.server_config.borrow().path,
            get(move |ws: WebSocketUpgrade| {
                async move { Self::on_ws_upgrade(ws, cfg).await }
            }),
        )
    }

    async fn on_ws_upgrade(
        ws: WebSocketUpgrade,
        cfg: watch::Receiver<ServerConfig>,
    ) -> impl IntoResponse {
        ws.on_upgrade(move |socket| async move {
            if let Err(e) = Self::run_connection(socket, cfg).await {
                error!("websocket connection task ended with error: {}", e);
            }
        })
    }

    async fn run_connection(
        socket: WebSocket,
        cfg: watch::Receiver<ServerConfig>,
    ) -> Result<(), String> {
        let (writer, reader) = socket.split();

        let instance = ConnectionInstance::new(cfg, reader, writer);

        info!("new websocket client connected");

        instance.run().await;

        Ok(())
    }
}
