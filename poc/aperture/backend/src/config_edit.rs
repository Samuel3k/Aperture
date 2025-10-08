//! a session for editing the config through a swap file
//!
//! this should be used by the frontend through a simple text field that
//! periodically saves the content, has a save button, a discard button, a
//! validate button, and a commit button.
use std::path::Path;
use std::path::PathBuf;

use aperture_lib::config::Config;
use serde::de::DeserializeOwned;
use serde::Serialize;

pub enum CeError {
    Io(std::io::Error),
    FileNotFound,
    SwapFileExists,
    InvalidConfig(String),
    OriginalChanged,
    Other(String),
}

pub struct ConfigEditSession<C: Serialize + DeserializeOwned + PartialEq> {
    /// path to the original config file
    pub config_path: PathBuf,
    /// original config content
    /// (used to check if changes were made to the original file)
    pub original_config: C,
    /// path to the swap file
    pub swap_file_path: PathBuf,
    /// the currently edited string
    pub cur_string: String,
}

impl<C: Serialize + DeserializeOwned + PartialEq> ConfigEditSession<C> {
    /// create a new config edit session
    pub fn new(config_path: PathBuf) -> Result<Self, CeError> {
        if !config_path.is_file() {
            return Err(CeError::FileNotFound);
        }

        // make a copy of the config path with .swap appended
        let swap_file_path = with_swap_extension(&config_path);
        if swap_file_path.exists() {
            return Err(CeError::SwapFileExists);
        }
        // copy the content
        std::fs::copy(&config_path, &swap_file_path).map_err(CeError::Io)?;

        // read the original config
        let config_str = std::fs::read_to_string(&config_path).map_err(CeError::Io)?;
        let original_config: C = Config::from_string(&config_str)
            .map_err(|e| CeError::InvalidConfig(e.to_string()))?;

        Ok(Self {
            original_config,
            swap_file_path,
            config_path,
            cur_string: config_str,
        })
    }

    /// save the current string to the swap file
    /// (this does not validate the config, just saves the string)
    pub fn save(&self) -> Result<(), CeError> {
        std::fs::write(&self.swap_file_path, &self.cur_string).map_err(CeError::Io)
    }

    /// discard the changes by removing the swap file
    pub fn discard(self) -> Result<(), CeError> {
        std::fs::remove_file(&self.swap_file_path).map_err(CeError::Io)
    }

    /// validate the current string as config
    pub fn validate(&self) -> Result<(), CeError> {
        let _config: C = Config::from_string(&self.cur_string)
            .map_err(|e| CeError::InvalidConfig(e.to_string()))?;
        Ok(())
    }

    /// check if the original config was changed
    pub fn original_changed(&self) -> bool {
        // read current state of original file
        let content = match std::fs::read_to_string(&self.config_path) {
            Ok(c) => c,
            Err(_) => return true, // if we can't read it, assume it changed
        };

        match Config::from_string::<C>(&content) {
            Ok(c) => c != self.original_config,
            Err(_) => true, // if it can't be parsed, it is definitely changed
        }
    }

    /// commit the changes by replacing the original file with the swap file
    /// * will remove the swap file
    /// * will validate the config before committing
    pub fn commit(self) -> Result<(), CeError> {
        // validate the current string
        self.validate()?;

        // check if the original file was changed
        if self.original_changed() {
            return Err(CeError::OriginalChanged);
        }

        // remove the original file (to avoid issues on some platforms)
        std::fs::remove_file(&self.config_path).map_err(CeError::Io)?;

        // replace the original file with the swap file
        std::fs::rename(&self.swap_file_path, &self.config_path).map_err(CeError::Io)
    }
}

fn with_swap_extension(path: &Path) -> PathBuf {
    let new_name = path
        .file_name()
        .and_then(|n| n.to_str())
        .map(|n| format!("{n}.swap"))
        .expect("invalid UTF-8 in file name");
    path.with_file_name(new_name)
}
