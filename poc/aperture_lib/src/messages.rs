//! message format definition

use serde::Deserialize;
use serde::Serialize;
use uuid::Uuid;

use crate::config::Features;
use crate::config::Version;
use crate::session::SessionSummary;
use crate::token::IdempKey;
use crate::token::ProjectId;
use crate::token::SerialId;

#[derive(Debug, Serialize, Deserialize)]
#[serde(tag = "t")]
pub enum Inbound {
    #[serde(rename = "client_hello")]
    ClientHello {
        client_version: Version,
        features: Vec<Features>,
        #[serde(default)]
        idemp: Option<IdempKey>,
        #[serde(default)]
        req_id: Option<SerialId>,
    },

    #[serde(rename = "authenticate")]
    Authenticate {
        access: String,
        #[serde(default)]
        req_id: Option<SerialId>,
    },

    #[serde(rename = "heartbeat")]
    Heartbeat {
        #[serde(default)]
        req_id: Option<SerialId>,
    },

    #[serde(rename = "create_or_attach")]
    CreateOrAttach {
        project_ref: ProjectId,
        /// a declarative config template for the new session,
        /// can specify image + image config
        #[serde(default)]
        template: Option<String>,
        #[serde(default)]
        idemp: Option<IdempKey>,
        #[serde(default)]
        req_id: Option<SerialId>,
    },
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(tag = "t")]
pub enum Outbound {
    #[serde(rename = "server_hello")]
    ServerHello {
        connection_id: Uuid,
        capabilities: Vec<Features>,
        heartbeat_ms: u64,
    },

    #[serde(rename = "sessions")]
    Sessions { items: Vec<SessionSummary> },

    #[serde(rename = "heartbeat_ack")]
    HeartbeatAck {},

    #[serde(rename = "session_ready")]
    SessionReady {
        session_id: String,
        sat: String,
        capabilities: Vec<Features>,
    },

    #[serde(rename = "error")]
    Error { code: String, message: String },
}
