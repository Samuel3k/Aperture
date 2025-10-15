use std::collections::BTreeMap;
use std::path::PathBuf;
use std::str::FromStr;

use aperture_lib::token;
use aperture_lib::token::ClientId;
use serde::Serialize;
use tracing::debug;

use crate::config::ClientConfig;
use crate::core::config_edit::ConfigEditSession;
use crate::core::file_edit::FileState;

#[derive(Debug, Serialize)]
pub struct QueryableState {
    // generic
    /// the actual config currently used.
    /// will start off as default() unless specified by config_path
    pub config: ClientConfig,
    /// if a file path is provided, aperture will check it for updates and
    /// use the settings in AppInstance.config
    pub config_path: Option<PathBuf>,

    // won't be implemented for the PoC:
    // pub client_version: Option<Version>,
    // pub features: Option<Vec<Features>>,

    // file editing
    /// special care is taken for editing the config,
    /// since aperture will also validate it
    pub config_edit_session: Option<ConfigEditSession<ClientConfig>>,

    /// the current file being edited in the main editor:
    /// sync changes here with the frontend
    pub current_file: Option<FileState>,
    /// we won't save every file the user opens in a session locally,
    /// but based on some not-yet-determined rules,
    /// we will cache the most used ones for quicker loading.
    pub cached_files: BTreeMap<String, FileState>,

    // connection
    /// the client id,
    /// still tbd whether generated at runtime or fixed on installation
    pub client_id: ClientId,
}

impl Default for QueryableState {
    fn default() -> Self {
        debug!("instantiating default AppInstance");

        let mut app = QueryableState {
            config: ClientConfig::default(),
            config_path: None,
            client_id: token(),
            cached_files: BTreeMap::new(),
            current_file: None,
            config_edit_session: None,
        };

        if app.try_detect_conf_path() {
            debug!("auto-detected config at {:?}", app.config_path);
        } else {
            debug!("no config auto-detected");
        }

        app
    }
}

impl QueryableState {
    fn try_detect_conf_path(&mut self) -> bool {
        match std::env::var("APERTURE_CLIENT_CONF") {
            Ok(s) => match PathBuf::from_str(&s) {
                Ok(path) => {
                    debug!("config file found: {}", path.display());
                    self.config_path = Some(path);
                    return true;
                }
                Err(e) => debug!("could not parse config var {s:?}: {e:?}"),
            },
            Err(e) => debug!("no environment variable for config path found: {e:?}"),
        }

        match std::env::var("HOME") {
            Ok(home) => {
                let default_path = PathBuf::from_str(&home)
                    .expect("misleading home variable")
                    .join(".config")
                    .join("aperture")
                    .join("client.toml");
                if default_path.is_file() {
                    debug!("config file found: {}", default_path.display());
                    self.config_path = Some(default_path);
                    return true;
                } else {
                    debug!("no file found at {}", default_path.display());
                }
            }
            Err(e) => debug!("no home variable?? {e:?}"),
        }

        false
    }
}
