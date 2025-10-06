//! client side of the connection protocol

pub mod state_machine;

use std::time::Duration;

use anyhow::anyhow;
use anyhow::Result;
use aperture_lib::config::Config;
use aperture_lib::config::Features;
use aperture_lib::config::Version;
use aperture_lib::messages::ServerToClient;
use futures::SinkExt;
use futures::StreamExt;
use tokio::select;
use tokio::time::interval;
use tokio_tungstenite::connect_async;
use tokio_tungstenite::tungstenite::Message;
use tracing::log::info;

use crate::connection::state_machine::ClientConnection;

/// Connect to the server via WebSocket and run the client state machine until
/// the connection closes or a timeout occurs.
pub async fn connect_and_run(ws_url: &str) -> Result<()> {
    // Build initial client state (version/features are placeholders for now)
    let client_version = Version {
        major: 0,
        minor: 0,
        patch: 1,
    };
    let features = vec![Features::Auth];
    let config = Config::default();

    let mut fsm = ClientConnection::new(client_version, features, config);

    info!("connecting to {}", ws_url);
    // Establish websocket connection
    let (ws_stream, _resp) = connect_async(ws_url)
        .await
        .map_err(|e| anyhow!("websocket connect failed: {}", e))?;

    info!("websocket connected");

    let (mut ws_writer, mut ws_reader) = ws_stream.split();

    // Send initial ClientHello
    let hello = fsm.start_handshake();
    let text = serde_json::to_string(&hello)?;
    ws_writer
        .send(Message::Text(text.into()))
        .await
        .map_err(|e| anyhow!("send hello failed: {}", e))?;
    info!("sent ClientHello");

    // Heartbeat ticker; cadence may be updated after ServerHello
    let mut ticker = interval(Duration::from_millis(fsm.config.heartbeat_ms));

    // todo: fix this insane nesting
    loop {
        select! {
            incoming = ws_reader.next() => {
                match incoming {
                    Some(Ok(msg)) => {
                        match msg {
                            Message::Text(txt) => {
                                match serde_json::from_str::<ServerToClient>(txt.as_str()) {
                                    Ok(server_msg) => {
                                        if let Some(next_client) = fsm.on_server_message(&server_msg) {
                                            let text = serde_json::to_string(&next_client)?;
                                            ws_writer.send(Message::Text(text.into())).await?;
                                        }
                                        // If heartbeat cadence was updated by ServerHello, adjust ticker.
                                        // Recreate ticker when interval changes.
                                        // Simple approach: always reset ticker to current cadence.
                                        ticker = interval(Duration::from_millis(fsm.config.heartbeat_ms));
                                    }
                                    Err(_) => {
                                        // Ignore rest of messages for now
                                    }
                                }
                            }
                            Message::Ping(payload) => {
                                ws_writer.send(Message::Pong(payload)).await?;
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
                    let text = serde_json::to_string(&hb)?;
                    if let Err(e) = ws_writer.send(Message::Text(text.into())).await {
                        return Err(anyhow!("failed to send heartbeat: {}", e));
                    }
                }
                if fsm.is_timed_out() {
                    let _ = ws_writer.send(Message::Close(None)).await;
                    break;
                }
            }
        }
    }

    Ok(())
}
