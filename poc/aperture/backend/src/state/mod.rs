use std::path::PathBuf;

use crate::config::ClientConfig;
use crate::config_edit::ConfigEditSession;
use crate::state::file_state::FileState;

pub mod file_state;

pub struct AppState {
    pub config_path: Option<PathBuf>,
    pub config_edit_session: Option<ConfigEditSession<ClientConfig>>,
    pub cached_files: Vec<FileState>,
    pub current_file: Option<FileState>,
}

impl Default for AppState {
    fn default() -> Self {
        AppState {
            config_path: None,
            cached_files: Vec::new(),
            current_file: None,
            config_edit_session: None,
        }
    }
}
