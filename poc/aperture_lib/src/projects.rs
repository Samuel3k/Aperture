//! PM view // projects, issues etc

use std::collections::BTreeMap;

use serde::Deserialize;
use serde::Serialize;

use crate::token::UserId;

#[derive(Debug, Serialize, Deserialize)]
pub struct Project {
    pub owner: UserId,
    pub issues: BTreeMap<u32, Issue>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Issue {
    pub status: IssueStatus,
    pub assigned: Vec<UserId>,
    pub title: String,
    pub description: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub enum IssueStatus {
    Open,
    Completed,
    Closed,
}
