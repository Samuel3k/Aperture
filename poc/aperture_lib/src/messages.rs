//! message format definition

use serde::Deserialize;
use serde::Serialize;

use crate::config::Version;
use crate::session::SessionSummary;
use crate::token::AuthToken;
use crate::token::ClientId;
use crate::token::ConnectionId;
use crate::token::SerialId;
use crate::token::SessionId;

#[derive(Debug, Serialize, Deserialize)]
#[serde(tag = "t")]
pub enum ClientToServer {
    #[serde(rename = "client_hello")]
    ClientHello {
        client_version: Version,
        client_id: ClientId,
        // features: Vec<Features>,
        // #[serde(default)]
        // idemp: Option<IdempKey>,
        // #[serde(default)]
        // req_id: Option<SerialId>,
    },

    #[serde(rename = "authenticate")]
    Authenticate { access: AuthToken },

    #[serde(rename = "heartbeat")]
    Heartbeat, // {

    #[serde(rename = "request_sessions")]
    RequestSessions,

    #[serde(rename = "create")]
    Create {
        /// a declarative config template for the new session,
        /// can specify image + image config
        template: String,
        req_id: SerialId,
    },
    #[serde(rename = "attach")]
    Attach {
        session_id: SessionId,
        req_id: SerialId,
    },
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(tag = "t")]
pub enum ServerToClient {
    #[serde(rename = "server_hello")]
    ServerHello {
        connection_id: ConnectionId,
        // capabilities: Vec<Features>,
        heartbeat_ms: u64,
    },

    #[serde(rename = "sessions")]
    Sessions { items: Vec<SessionSummary> },

    #[serde(rename = "heartbeat_ack")]
    HeartbeatAck {},

    #[serde(rename = "available_sessions")]
    AvailableSessions { items: Vec<SessionSummary> },

    #[serde(rename = "session_ready")]
    SessionReady {
        session_id: SessionId,
        // url: String, todo!!
        sat: AuthToken,
        resp_id: SerialId,
        // capabilities: Vec<Features>,
    },

    #[serde(rename = "error")]
    Error { code: String, message: String },
}
