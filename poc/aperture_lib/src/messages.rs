//! message format definition

use serde::Deserialize;
use serde::Serialize;

use crate::projects::Project;
use crate::session::SessionSummary;
use crate::token::AuthToken;
use crate::token::ClientId;
use crate::token::ConnectionId;
use crate::token::ProjectId;
use crate::token::SessionId;
use crate::token::UserId;

#[derive(Debug, Serialize, Deserialize)]
#[serde(tag = "t")]
pub enum ClientToServer {
    #[serde(rename = "client_hello")]
    ClientHello {
        client_id: ClientId,
        // client_version: Version,
        // features: Vec<Features>,
    },

    #[serde(rename = "authenticate")]
    Authenticate { access: AuthToken, user_id: UserId },

    #[serde(rename = "heartbeat")]
    Heartbeat,

    #[serde(rename = "request_sessions")]
    RequestSessions { project: ProjectId },

    #[serde(rename = "request_projects")]
    RequestProjects,

    #[serde(rename = "request_users")]
    RequestUsers,

    #[serde(rename = "create")]
    Create {
        /// a declarative config template for the new session,
        /// can specify image + image config
        template: String,
        name: String,
        project: ProjectId,
        // req_id: SerialId,
    },

    #[serde(rename = "create_project")]
    CreateProject {
        name: ProjectId,
        members: Vec<UserId>,
    },

    #[serde(rename = "delete_project")]
    DeleteProject { name: ProjectId },

    #[serde(rename = "create_issue")]
    CreateIssue {
        in_project: ProjectId,
        title: String,
        desc: String,
        assigned: Vec<UserId>,
    },

    #[serde(rename = "delete_session")]
    DeleteSession { session_id: SessionId },

    #[serde(rename = "attach")]
    ConnectToSession { session_id: SessionId },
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

    #[serde(rename = "authorise")]
    Authorise { success: bool },

    #[serde(rename = "heartbeat_ack")]
    HeartbeatAck,

    #[serde(rename = "available_sessions")]
    AvailableSessions { items: Vec<SessionSummary> },

    #[serde(rename = "available_projects")]
    AvailableProjects { items: Vec<Project> },

    #[serde(rename = "available_users")]
    AvailableUsers { items: Vec<String> },

    #[serde(rename = "session_ready")]
    SessionReady {
        session_id: SessionId,
        url: String,
        sat: AuthToken,
        heartbeat: u64,
        // resp_id: SerialId,
        // capabilities: Vec<Features>,
    },

    #[serde(rename = "error")]
    Error { code: String, message: String },
}
