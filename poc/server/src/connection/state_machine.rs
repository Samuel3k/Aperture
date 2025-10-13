//! each new connection has a state machine to handle it
//!
//! the state machine is driven exclusively by incoming messages

use aperture_lib::connection::ConnectionState;
use aperture_lib::messages::ClientToServer;
use aperture_lib::messages::ServerToClient;
use aperture_lib::token::ClientId;
use aperture_lib::token::ConnectionId;
use axum::extract::ws::Message;
use axum::extract::ws::WebSocket;
use futures::SinkExt;
use futures::StreamExt;
use futures::stream::SplitSink;
use futures::stream::SplitStream;
use tokio::time::Duration;
use tokio::time::Instant;
use tracing::log::debug;

use crate::auth::validate_access_token;
use crate::config::ServerConfig;
use crate::session_handler::create_or_attach_stub;

pub struct ConnectionInstance {
    pub client_id: ClientId,
    pub state: ServerConnectionState,
    pub server_config: ServerConfig,
    pub last_heartbeat: Instant,
    pub writer: SplitSink<WebSocket, Message>,
    pub reader: SplitStream<WebSocket>,
}

pub enum PartialState {
    SendingHello,
    AwaitingAuth,
    CreatingSession,
}

pub enum ServerConnectionState {
    Proper(ConnectionState),
    Intermediate(PartialState),
}

impl ConnectionInstance {
    pub fn new(
        server_config: ServerConfig,
        reader: SplitStream<WebSocket>,
        writer: SplitSink<WebSocket, Message>,
    ) -> Self {
        Self {
            client_id: Default::default(),
            state: ServerConnectionState::Proper(ConnectionState::New),
            server_config,
            last_heartbeat: Instant::now(),
            writer,
            reader,
        }
    }

    pub async fn run(mut self) {
        let hb_ms = self.server_config.global_config.heartbeat_ms;
        let revoke_thresh = self.server_config.global_config.revoke_thresh;
        let mut ticker = tokio::time::interval(Duration::from_millis(hb_ms));

        loop {
            tokio::select! {
                maybe = self.reader.next() => {
                    match maybe {
                        Some(Ok(Message::Text(text))) => {
                            // Placeholder conversion: try to parse JSON; if it fails, treat as Heartbeat
                            let msg = serde_json::from_str::<ClientToServer>(&text)
                                .unwrap_or(ClientToServer::Heartbeat { req_id: None });
                            self.receive_message(&msg).await;
                        }
                        Some(Ok(Message::Ping(p))) => {
                            let _ = self.writer.send(Message::Pong(p)).await;
                        }
                        Some(Ok(Message::Close(_))) => {
                            break;
                        }
                        Some(Ok(_)) => {
                            // ignore Binary/Pong for now
                        }
                        Some(Err(_)) => {
                            break;
                        }
                        None => {
                            break;
                        }
                    }
                }
                _ = ticker.tick() => {
                    let elapsed = Instant::now().saturating_duration_since(self.last_heartbeat);
                    if elapsed.as_millis() as u64 > hb_ms.saturating_mul(revoke_thresh) {
                        let _ = self.writer.send(Message::Close(None)).await;
                        break;
                        // todo: release resources, notify session, etc
                    }
                }
            }
        }
    }

    pub async fn receive_message(&mut self, msg: &ClientToServer) {
        match (&self.state, msg) {
            // Heartbeat is allowed in any state
            (_, ClientToServer::Heartbeat { .. }) => {
                debug!("Received Heartbeat from {:?}", self.client_id);
                self.last_heartbeat = Instant::now();
                let _ = self
                    .writer
                    .send(Message::Text(
                        serde_json::to_string(&ServerToClient::HeartbeatAck {})
                            .unwrap()
                            .into(),
                    ))
                    .await;
            }
            // Initial handshake
            (
                ServerConnectionState::Proper(ConnectionState::New),
                ClientToServer::ClientHello { .. },
            ) => {
                debug!("Received ClientHello from {:?}", self.client_id);
                self.state =
                    ServerConnectionState::Intermediate(PartialState::SendingHello);

                // Construct and send ServerHello
                let connection_id: ConnectionId = self.client_id; // stub: reuse client_id
                let heartbeat_ms = self.server_config.global_config.heartbeat_ms;
                let server_msg = ServerToClient::ServerHello {
                    connection_id,
                    capabilities: vec![], // capabilities TBD
                    heartbeat_ms,
                };
                match self
                    .writer
                    .send(Message::Text(
                        serde_json::to_string(&server_msg).unwrap().into(),
                    ))
                    .await
                {
                    Ok(()) => {
                        self.state =
                            ServerConnectionState::Proper(ConnectionState::Initialised)
                    }
                    Err(err) => {
                        debug!(
                            "Failed to send ServerHello to {:?}: {}",
                            self.client_id, err
                        );
                        // On send failure, we might want to close the
                        // connection or handle it
                        // appropriately. For now, we just log the error.
                    }
                }
            }
            // Authentication
            (
                ServerConnectionState::Proper(ConnectionState::Initialised),
                ClientToServer::Authenticate { access, .. },
            ) => {
                debug!("Authenticate from {:?}", self.client_id);
                match validate_access_token(access) {
                    Ok(()) => {
                        self.state =
                            ServerConnectionState::Proper(ConnectionState::Authorised);
                    }
                    Err(err_msg) => {
                        let _ = self
                            .writer
                            .send(Message::Text(
                                serde_json::to_string(&err_msg).unwrap().into(),
                            ))
                            .await;
                    }
                }
            }
            // Create or attach session (requires auth)
            (
                ServerConnectionState::Proper(ConnectionState::Authorised),
                ClientToServer::CreateOrAttach {
                    project_ref, idemp, ..
                },
            ) => {
                debug!("CreateOrAttach from {:?}", self.client_id);
                let resp = create_or_attach_stub("dev-user", project_ref, *idemp).await;
                let _ = self
                    .writer
                    .send(Message::Text(serde_json::to_string(&resp).unwrap().into()))
                    .await;
            }
            _ => {
                // For now, ignore other combinations until implemented
            }
        }
    }
}
