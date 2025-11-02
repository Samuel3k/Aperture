//! each new connection has a state machine to handle it
//!
//! the state machine is driven exclusively by incoming messages

pub mod dispatch;
pub mod logic;
pub mod utils;

use anyhow::Result;
use aperture_lib::connection::ConnectionState;
use aperture_lib::messages::ClientToServer;
use aperture_lib::token::ClientId;
use aperture_lib::token::Token;
use aperture_lib::token::UserId;
use axum::extract::ws::Message;
use axum::extract::ws::WebSocket;
use futures::SinkExt;
use futures::StreamExt;
use futures::stream::SplitSink;
use futures::stream::SplitStream;
use tokio::select;
use tokio::sync::watch;
use tokio::time::Duration;
use tokio::time::Instant;
use tokio::time::interval;
use tracing::debug;
use tracing::error;
use tracing::trace;

use crate::config::ServerConfig;

pub struct ConnectionInstance {
    /// who is the person using the server now
    pub user_id: UserId,
    /// from which client is the user connecting
    pub client_id: ClientId,
    pub state: ConnectionState,
    pub server_config: watch::Receiver<ServerConfig>,
    pub last_heartbeat: Instant,
    pub writer: SplitSink<WebSocket, Message>,
    pub reader: SplitStream<WebSocket>,
}

impl ConnectionInstance {
    pub fn new(
        server_config: watch::Receiver<ServerConfig>,
        reader: SplitStream<WebSocket>,
        writer: SplitSink<WebSocket, Message>,
    ) -> Self {
        Self {
            user_id: "uninitialised user".into(),
            client_id: Token(0),
            state: ConnectionState::New,
            server_config,
            last_heartbeat: Instant::now(),
            writer,
            reader,
        }
    }

    pub async fn run(mut self) {
        let hb_ms = self.server_config.borrow().global_config.heartbeat_ms;
        let revoke_thresh = self.server_config.borrow().global_config.revoke_thresh;
        let mut ticker = interval(Duration::from_millis(hb_ms));
        ticker.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);

        loop {
            select! {
                maybe = self.reader.next() => match maybe {
                    Some(Ok(msg)) => {
                        if let Err(e) = self.handle_ws(msg).await {
                            debug!(error=?e, "closing ws after handler error");
                            let _ = self.writer.send(Message::Close(None)).await;
                            break;
                        }
                    }
                    Some(Err(e)) => {
                        debug!(?e, "websocket read error, closing");
                        break;
                    }
                    None => break,
                },

                _ = ticker.tick() => {
                    let elapsed = self.last_heartbeat.elapsed().as_millis() as u64;
                    if elapsed > hb_ms.saturating_mul(revoke_thresh) {
                        debug!("heartbeat timeout: elapsed={}ms", elapsed);
                        let _ = self.writer.send(Message::Close(None)).await;
                        // TODO: release resources, notify session
                        break;
                    }
                }
            }
        }
    }

    async fn handle_ws(&mut self, msg: Message) -> Result<()> {
        match msg {
            Message::Text(text) => {
                let incoming = serde_json::from_str::<ClientToServer>(&text)
                    .unwrap_or(ClientToServer::Heartbeat);
                debug!(?incoming, ?self.state, "received");
                self.dispatch(incoming).await.map_err(|e| {
                    error!("internal server error on dispatch: {e:?}");
                    e
                })
            }
            Message::Ping(p) => {
                trace!("received ping");
                self.last_heartbeat = Instant::now();
                self.writer.send(Message::Pong(p)).await?;
                Ok(())
            }
            Message::Close(_) => Ok(()), // let outer loop break on next iteration
            _ => Ok(()),                 // ignore Binary/Pong
        }
    }

    async fn send_json<T: serde::Serialize>(&mut self, msg: &T) -> Result<()> {
        let text = serde_json::to_string(msg)?;
        self.writer.send(Message::Text(text.into())).await?;
        Ok(())
    }
}
