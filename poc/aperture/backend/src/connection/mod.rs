//! client side of the connection protocol

pub mod internal;
pub mod state_machine;

use std::time::Duration;

use anyhow::anyhow;
use anyhow::Result;
use aperture_lib::config::Features;
use aperture_lib::config::Version;
use aperture_lib::messages::ServerToClient;
use futures::SinkExt;
use futures::StreamExt;
use tokio::select;
use tokio::sync::mpsc::UnboundedSender;
use tokio::time::interval;
use tokio_tungstenite::connect_async;
use tokio_tungstenite::tungstenite::Message;
use tracing::error;
use tracing::log::info;

use crate::config::ClientConfig;
pub use crate::connection::internal::ConnectionCommand;
use crate::connection::state_machine::ClientConnection;

/// Connect to the server via WebSocket and run the client state machine until
/// the connection closes or a timeout occurs.
pub async fn connect_and_run(ws_url: &str) -> Result<UnboundedSender<ConnectionCommand>> {
    // Build initial client state (version/features are placeholders for now)
    let client_version = Version {
        major: 0,
        minor: 0,
        patch: 1,
    };
    let features = vec![Features::Auth];
    let config = ClientConfig::default();

    let mut fsm = ClientConnection::new(client_version, features, config);

    info!("connecting to {}", ws_url);
    // Establish websocket connection
    let (ws_stream, _resp) = connect_async(ws_url)
        .await
        .map_err(|e| anyhow!("websocket connect failed: {}", e))?;

    info!("websocket connected");

    let (mut ws_writer, mut ws_reader) = ws_stream.split();

    // spsc channel to receive instructions from the frontend
    let (tx, mut rx) = tokio::sync::mpsc::unbounded_channel::<ConnectionCommand>();

    // Send initial ClientHello
    let hello = fsm.start_handshake();
    let text = serde_json::to_string(&hello)?;
    ws_writer
        .send(Message::Text(text.into()))
        .await
        .map_err(|e| anyhow!("send hello failed: {}", e))?;
    info!("sent ClientHello");

    // Heartbeat ticker; cadence may be updated after ServerHello
    let mut ticker = interval(Duration::from_millis(fsm.config.shared.heartbeat_ms));

    // todo: fix this insane nesting
    tokio::spawn(async move {
        loop {
            select! {
                Some(cmd) = rx.recv() => {
                    match cmd {
                        ConnectionCommand::SendMessage(msg) => {
                            let text = serde_json::to_string(&msg).unwrap();
                            match ws_writer.send(Message::Text(text.into())).await {
                                Ok(_) => {}
                                Err(e) => {
                                    error!("send message failed: {}", e);
                                    break;
                                }
                            }
                        }
                        ConnectionCommand::Close => {
                            let _ = ws_writer.send(Message::Close(None)).await;
                            break;
                        }
                    }
                }
                incoming = ws_reader.next() => {
                    match incoming {
                        Some(Ok(msg)) => {
                            match msg {
                                Message::Text(txt) => {
                                    match serde_json::from_str::<ServerToClient>(txt.as_str()) {
                                        Ok(server_msg) => {
                                            info!("received server message: {:?}", server_msg);
                                            if let Some(next_client) = fsm.on_server_message(&server_msg) {
                                                let text = serde_json::to_string(&next_client).unwrap();
                                                match ws_writer.send(Message::Text(text.into())).await {
                                                    Ok(_) => {}
                                                    Err(e) => {
                                                        error!("send message failed: {}", e);
                                                        break;
                                                    }
                                                }
                                            }
                                        }
                                        Err(_) => {
                                            // Ignore rest of messages for now
                                        }
                                    }
                                }
                                Message::Ping(payload) => {
                                    match ws_writer.send(Message::Pong(payload)).await {
                                        Ok(_) => {}
                                        Err(e) => {
                                            error!("send pong failed: {}", e);
                                            break;
                                        }
                                    }
                                }
                                Message::Close(_frame) => {
                                    break;
                                }
                                _ => {
                                    // Ignore binary for now
                                }
                            }
                        }
                        Some(Err(_e)) => {
                            break;
                        }
                        None => {
                            break;
                        }
                    }
                }
                _ = ticker.tick() => {
                    if let Some(hb) = fsm.heartbeat() {
                        let text = serde_json::to_string(&hb).unwrap();
                        if let Err(e) = ws_writer.send(Message::Text(text.into())).await {
                            error!("send heartbeat failed: {}", e);
                            break;
                        }
                    }
                    if fsm.is_timed_out() {
                        let _ = ws_writer.send(Message::Close(None)).await;
                        break;
                    }
                }
            }
        }
    });

    Ok(tx)
}
