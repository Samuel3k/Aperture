//! the concept of a session is deep and complex

use serde::Deserialize;
use serde::Serialize;

use crate::token;
use crate::token::AuthToken;
use crate::token::ClientId;
use crate::token::SessionId;
use crate::token::UserId;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum SessionState {
    Unborn,
    Running,
    Abandoned,
    Comatose,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SessionSummary {
    /// the username of the person who owns this session
    pub owner: UserId,
    pub with_access: Vec<UserId>,
    pub id: SessionId,
    pub state: SessionState,
}

impl SessionSummary {
    pub fn new(user: UserId) -> Self {
        Self {
            owner: user,
            with_access: vec![],
            id: token(),
            state: SessionState::Unborn,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ClientToSession {
    Attach { client_id: ClientId, sat: AuthToken },
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum SessionToClient {
    Error { code: String, message: String },
    Attach { client_id: ClientId, sat: AuthToken },
}
