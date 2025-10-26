//! PM view // projects, issues etc

use std::collections::BTreeSet;

use serde::Deserialize;
use serde::Serialize;

use crate::token::ProjectId;
use crate::token::SessionId;
use crate::token::UserId;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Project {
    /// unique identifier
    pub name: ProjectId,
    pub owner: UserId,
    pub members: BTreeSet<UserId>,
    pub issues: BTreeSet<Issue>,
    pub sessions: BTreeSet<SessionId>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq, PartialOrd, Ord)]
pub struct Issue {
    pub status: IssueStatus,
    pub assigned: BTreeSet<UserId>,
    pub title: String,
    pub description: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq, PartialOrd, Ord)]
pub enum IssueStatus {
    Open,
    Completed,
    Closed,
}
