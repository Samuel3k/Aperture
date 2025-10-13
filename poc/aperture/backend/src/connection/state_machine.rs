//! Client-side connection state machine
//!
//! This state machine is transport-agnostic: it does not speak WebSocket
//! directly. It produces ClientToServer messages to send and consumes
//! ServerToClient messages to update its state. An outer transport/task calls
//! these methods and performs actual IO.

use std::time::Duration;
use std::time::Instant;

use aperture_lib::config::Features;
use aperture_lib::config::Version;
use aperture_lib::connection::ConnectionState;
use aperture_lib::messages::ClientToServer;
use aperture_lib::messages::ServerToClient;
use aperture_lib::token;
use aperture_lib::token::AuthToken;
use aperture_lib::token::ClientId;
use aperture_lib::token::SerialId;
use aperture_lib::token::SessionId;
use tracing::log::debug;

use crate::config::ClientConfig;

/// Client connection state machine
pub struct ClientConnection {
    pub id: ClientId,
    pub state: ConnectionState,
    pub config: ClientConfig,
    pub client_version: Option<Version>,
    pub features: Option<Vec<Features>>,
    pub last_heartbeat: Instant,
    pub last_sent_heartbeat: Instant,
    pub session: Option<SessionInfo>,
    pub req_id: SerialId,
}

#[allow(unused)]
pub struct SessionInfo {
    pub id: SessionId,
    pub sat: AuthToken,
}

impl ClientConnection {
    /// Create a new client connection state machine with default config and
    /// features.
    pub fn new(
        client_version: Version,
        features: Vec<Features>,
        config: ClientConfig,
    ) -> Self {
        let now = Instant::now();
        Self {
            id: token(),
            state: ConnectionState::New,
            config,
            client_version: Some(client_version),
            features: Some(features),
            last_heartbeat: now,
            last_sent_heartbeat: now,
            session: None,
            req_id: 0,
        }
    }

    /// Start the handshake by producing a ClientHello message.
    /// Call this right after creating the state machine.
    pub fn start_handshake(&mut self) -> ClientToServer {
        let version = self
            .client_version
            .take()
            .expect("start_handshake() must be called only once");
        ClientToServer::ClientHello {
            client_version: version,
            // features: self.features.take().unwrap_or_default(),
            // idemp: None,
            // req_id: None,
            client_id: self.id,
        }
    }

    /// consume a server message and (optionally) produce the next client
    /// message
    pub fn on_server_message(&mut self, msg: &ServerToClient) -> Option<ClientToServer> {
        match (&self.state, msg) {
            // Initial handshake
            (ConnectionState::New, ServerToClient::ServerHello { heartbeat_ms, .. }) => {
                debug!("received ServerHello");
                // Update heartbeat cadence based on server preference
                self.config.shared.heartbeat_ms = *heartbeat_ms;
                self.state = ConnectionState::Initialised;

                // Immediately send Authenticate (mock)
                debug!("sending Authenticate");
                Some(ClientToServer::Authenticate {
                    access: self.config.auth_token, // todo: real auth from frontend
                })
            }
            // Heartbeat ack: just update liveness, no responde needed
            (_, ServerToClient::HeartbeatAck { .. }) => {
                self.last_heartbeat = Instant::now();
                None
            }
            // Session is ready: store session info
            (
                ConnectionState::Authorised,
                ServerToClient::SessionReady {
                    session_id, sat, ..
                },
            ) => {
                self.session = Some(SessionInfo {
                    id: *session_id,
                    sat: *sat,
                });
                // todo: trigger connecting to session
                None
            }

            // receive list of available sessions
            (ConnectionState::Authorised, ServerToClient::AvailableSessions { items }) => {
                // debug print for now
                println!("Available sessions:");
                for s in items {
                    println!("{}:\n| {s:?}", s.session_id);
                }
                None
            }

            // todo: rest
            _ => None,
        }
    }

    pub fn heartbeat(&mut self) -> Option<ClientToServer> {
        let now = Instant::now();
        let interval = Duration::from_millis(self.config.shared.heartbeat_ms);
        if now.saturating_duration_since(self.last_sent_heartbeat) >= interval {
            self.last_sent_heartbeat = now;
            Some(ClientToServer::Heartbeat)
        } else {
            None
        }
    }

    /// Returns true if the connection should be considered dead due to missed
    /// heartbeats.
    pub fn is_timed_out(&self) -> bool {
        let now = Instant::now();
        let allowed = Duration::from_millis(self.config.shared.heartbeat_ms)
            * self.config.shared.revoke_thresh as u32;
        now.saturating_duration_since(self.last_heartbeat) > allowed
    }
}
