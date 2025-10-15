//! each new connection has a state machine to handle it
//!
//! the state machine is driven exclusively by incoming messages

use aperture_lib::connection::ConnectionState;
use aperture_lib::messages::ClientToServer;
use aperture_lib::messages::ServerToClient;
use aperture_lib::token::ClientId;
use aperture_lib::token::ConnectionId;
use aperture_lib::token::SerialId;
use aperture_lib::token::Token;
use axum::extract::ws::Message;
use axum::extract::ws::WebSocket;
use futures::SinkExt;
use futures::StreamExt;
use futures::stream::SplitSink;
use futures::stream::SplitStream;
use tokio::time::Duration;
use tokio::time::Instant;
use tracing::debug;
use tracing::trace;

use crate::auth::validate_access_token;
use crate::config::ServerConfig;
use crate::containers::config::ContainerConfig;
use crate::session_handler::SESSION_HANDLER;
use crate::session_handler::SessionHandler;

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
            client_id: Token(0),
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
                                .unwrap_or(ClientToServer::Heartbeat);
                            debug!("Received message from client: {:?}", msg);
                            self.receive_message(&msg).await;
                        }
                        Some(Ok(Message::Ping(p))) => {
                            trace!("received ping");
                            self.last_heartbeat = Instant::now();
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
            (_, ClientToServer::Heartbeat) => {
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
                ClientToServer::ClientHello { client_id },
            ) => {
                self.client_id = *client_id;
                debug!("Received ClientHello from {:?}", client_id);
                // formalities
                self.state =
                    ServerConnectionState::Intermediate(PartialState::SendingHello);

                // Construct and send ServerHello
                let connection_id: ConnectionId = self.client_id; // stub: reuse client_id
                let heartbeat_ms = self.server_config.global_config.heartbeat_ms;
                debug!("setting heartbeat cadence to 1/{heartbeat_ms}ms");
                let server_msg = ServerToClient::ServerHello {
                    connection_id,
                    // capabilities: vec![], // capabilities TBD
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
            // request sessions
            (
                ServerConnectionState::Proper(ConnectionState::Authorised),
                ClientToServer::RequestSessions,
            ) => {
                debug!("request_sessions from {:?}", self.client_id);

                let reply: ServerToClient = {
                    let sh = SESSION_HANDLER.lock().unwrap();

                    let items: Vec<_> = sh
                        .storage
                        .sessions
                        .values()
                        .filter(|s| {
                            s.owner == self.client_id
                                || s.with_access.contains(&self.client_id)
                        })
                        .cloned()
                        .collect();

                    ServerToClient::AvailableSessions { items }
                }; // drop lock

                let _ = self
                    .writer
                    .send(Message::Text(serde_json::to_string(&reply).unwrap().into()))
                    .await;
            }

            // Create session (requires auth)
            (
                ServerConnectionState::Proper(ConnectionState::Authorised),
                ClientToServer::Create { template, req_id },
            ) => {
                debug!("create from {:?}", self.client_id);

                let res = self.create_session_response(&template, req_id).await;

                if let Err(e) = res {
                    let resp = ServerToClient::Error {
                        code: "SESSION_CREATE_FAILED".into(),
                        message: format!("failed to create session: {e}"),
                    };
                    let _ = self
                        .writer
                        .send(Message::Text(serde_json::to_string(&resp).unwrap().into()))
                        .await;
                }
            }

            // attach session (requires auth)
            (
                ServerConnectionState::Proper(ConnectionState::Authorised),
                ClientToServer::Attach { session_id, req_id },
            ) => {
                debug!("attach from {:?}", self.client_id);

                // LOCKED (fetch what we need and decide the response payload, but dont
                // await while holding a lock)
                let reply: ServerToClient = {
                    let sh = SESSION_HANDLER.lock().unwrap();

                    match sh.live_instances.get(session_id) {
                        Some(instance) => {
                            let allowed = instance.info.owner == self.client_id
                                || instance.info.with_access.contains(&self.client_id);

                            if !allowed {
                                ServerToClient::Error {
                                    code: "FORBIDDEN".into(),
                                    message: "you do not have access to this session"
                                        .into(),
                                }
                            } else {
                                let sat = instance.access;
                                ServerToClient::SessionReady {
                                    session_id: *session_id,
                                    resp_id: *req_id,
                                    sat,
                                }
                            }
                        }
                        None => ServerToClient::Error {
                            code: "SESSION_NOT_FOUND".into(),
                            message: "session not found or not active".into(),
                        },
                    }
                }; // <— lock dropped here

                let _ = self
                    .writer
                    .send(Message::Text(serde_json::to_string(&reply).unwrap().into()))
                    .await;
            }

            _ => {
                // For now, ignore other combinations until implemented
            }
        }
    }

    pub async fn create_session_response(
        &mut self,
        template: &&String,
        req_id: &SerialId,
    ) -> Result<(), String> {
        // we're holding the SH lock: create + prepare, but no await here
        let (session_id, orchestrator, info) = {
            let mut sh = SESSION_HANDLER.lock().unwrap();

            let session_summary = sh.create_session(self.client_id);
            let session_id = session_summary.session_id;

            let (orchestrator, info) = sh.prepare_launch(session_id).map_err(|e| {
                debug!("prepare_launch failed: {}", e);
                // we;ll send the error below after we drop the lock.
                e
            })?;

            (session_id, orchestrator, info)
        }; // <— lock dropped here

        // Parse config outside the lock
        let res: Result<(), String> = match toml::from_str::<ContainerConfig>(template) {
            Ok(cfg) => {
                // no lock: async container request
                let container = SessionHandler::request_container(
                    orchestrator,
                    cfg.clone(),
                    info.clone(),
                    self.server_config.clone(),
                )
                .await?;

                // LOCKED: commit the live instance
                let sat = {
                    let mut sh = SESSION_HANDLER.lock().unwrap();
                    sh.commit_launch(session_id, info.clone(), container);

                    // read back the SAT for the response
                    sh.live_instances
                        .get(&session_id)
                        .map(|inst| inst.access)
                        .ok_or_else(|| "live instance missing after commit".to_string())?
                };

                // no lock: send the success message
                let _ = self
                    .writer
                    .send(Message::Text(
                        serde_json::to_string(&ServerToClient::SessionReady {
                            session_id,
                            resp_id: *req_id,
                            sat,
                        })
                        .unwrap()
                        .into(),
                    ))
                    .await;

                Ok(())
            }
            Err(e) => Err(format!("user container template failed: {e}")),
        };
        res
    }
}
