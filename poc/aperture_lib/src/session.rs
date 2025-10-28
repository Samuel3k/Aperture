//! the concept of a session is deep and complex

use serde::Deserialize;
use serde::Serialize;

use crate::container_cfg::UserContainerConfig;
use crate::token;
use crate::token::AuthToken;
use crate::token::ClientId;
use crate::token::ProjectId;
use crate::token::SerialId;
use crate::token::SessionId;
use crate::token::UserId;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "t")]
pub enum ClientToSession {
    #[serde(rename = "attach")]
    Attach { client_id: ClientId, sat: AuthToken },

    #[serde(rename = "lsp.definition")]
    LspDefinitionRequest {
        seq: SerialId,
        #[serde(rename = "isVirtualFile")]
        is_virtual_file: bool,
        #[serde(rename = "varName")]
        var_name: String,
        path: String,
    },

    #[serde(rename = "file.add")]
    FileAdd {
        path: String,
        seq: SerialId,
        offset: i32,
        content: String,
        client_id: ClientId,
    },

    #[serde(rename = "file.remove")]
    FileRemove {
        path: String,
        seq: SerialId,
        #[serde(rename = "startOffset")]
        start_offset: i32,
        #[serde(rename = "endOffset")]
        end_offset: i32,
        client_id: ClientId,
    },

    #[serde(rename = "file.create")]
    FileCreate {
        seq: SerialId,
        path: String,
        #[serde(rename = "initContent")]
        init_content: String,
        #[serde(rename = "virtual")]
        is_virtual: bool,
    },

    #[serde(rename = "file.create.dir")]
    CreateDir { path: String, seq: SerialId },

    #[serde(rename = "file.open")]
    FileOpen { path: String, seq: SerialId },

    #[serde(rename = "file.close")]
    FileClose { path: String, seq: SerialId },

    #[serde(rename = "file.delete")]
    FileDelete { path: String, seq: SerialId },

    #[serde(rename = "file.sync")]
    FileSync { path: String, seq: SerialId },

    #[serde(rename = "execute.command")]
    ExecuteCommandRequest { command: String, seq: SerialId },

    #[serde(rename = "file.system.sync")]
    FsSync { seq: SerialId },
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "t")]
pub enum SessionToClient {
    #[serde(rename = "error")]
    Error { code: String, message: String },

    // in a future where the session can attach to the client (reverse tunnel),
    // #[serde(rename = "attach")]
    // Attach { client_id: ClientId, sat: AuthToken },
    #[serde(rename = "generic")]
    GenericResponse { seq: SerialId, content: String },

    #[serde(rename = "terminal.out")]
    TerminalOutResponse { content: String },

    #[serde(rename = "server.message")]
    ServerMessage { message: String },

    #[serde(rename = "server.file_structure_update")]
    ServerFsUpdate {
        #[serde(rename = "fileSystemNode")]
        file_system_node: FsNode,
    },

    #[serde(rename = "file.update.append")]
    FileAdd {
        path: String,
        #[serde(rename = "position")]
        offset: i32,
        content: String,
    },

    #[serde(rename = "file.update.delete")]
    FileRemove {
        path: String,
        #[serde(rename = "startOffset")]
        start_offset: i32,
        #[serde(rename = "endOffset")]
        end_offset: i32,
    },
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename = "FileSystemNode")]
pub struct FsNode {
    pub path: String,
    #[serde(rename = "type")]
    pub node_type: String,
    pub children: Vec<FsNode>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum SessionState {
    Unborn,
    Running,
    Abandoned,
    Comatose,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SessionSummary {
    /// non-unique, purely for visual descriptiveness
    pub name: String,
    /// the username of the person who owns this session
    pub owner: UserId,
    pub with_access: Vec<UserId>,
    pub id: SessionId,
    pub state: SessionState,
    pub project: ProjectId,
}

impl SessionSummary {
    pub fn new(
        user: UserId,
        name: String,
        project: ProjectId,
        cfg: &UserContainerConfig,
    ) -> Self {
        Self {
            owner: user,
            name: if name.is_empty() {
                "untitled".into()
            } else {
                name
            },
            with_access: cfg.allowlist.clone(),
            id: token(),
            state: SessionState::Unborn,
            project,
        }
    }
}
