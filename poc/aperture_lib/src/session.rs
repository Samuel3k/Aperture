//! the concept of a session is deep and complex

use serde::Deserialize;
use serde::Serialize;

use crate::token::SessionId;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum SessionState {
    Unborn,
    Running,
    Abandoned,
    Comatose,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SessionSummary {
    pub session_id: SessionId,
    pub project_ref: String,
    pub state: SessionState,
}
