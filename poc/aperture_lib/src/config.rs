//! # declarative config
//! all configuration for aperture should be declarative,
//! the dev stub will hardcode it all here

use std::fmt::Debug;
use std::fmt::Display;
use std::path::Path;
use std::path::PathBuf;
use std::str::FromStr;

use anyhow::Context;
use anyhow::Result;
use serde::Deserialize;
use serde::Deserializer;
use serde::Serialize;
use serde::de::DeserializeOwned;
use tracing::debug;

pub trait AbstractConfig: Clone + Serialize + DeserializeOwned + Debug + PartialEq {}

/// universal config for aperture.
#[derive(Clone, Copy, Serialize, Deserialize, Debug, PartialEq)]
pub struct Config {
    /// WS heartbeat timeout for all connections
    pub heartbeat_ms: u64,
    /// after how many missed heartbeats to revoke a connection
    pub revoke_thresh: u64,
}

/// specify versions for compatibility check between client, server, session
#[derive(Debug, Serialize, Deserialize)]
pub struct Version {
    /// a mismatch in major version means complete incompatibility
    pub major: u8,
    /// a minor version mismatch should yield a warning,
    /// in a full implementation, the higher versioned system
    /// would use fewer features to ensure compatibility.
    pub minor: u8,
    /// patch version mismatch might result in a debug warning but nothing else
    pub patch: u8,
}

/// version compatibility
#[derive(Debug, Serialize, Deserialize)]
pub enum Compatibility {
    Yes,
    Warn,
    No,
}

/// feature flags for checking version match
/// todo: these should be initialised using cargo feature flags (binary contains
/// feature or not)
#[derive(Debug, Serialize, Deserialize)]
pub enum Features {
    Lsp,
    Pty,
    Fs,
    Auth,
}

impl Config {
    /// read the config from a declarative config file
    pub fn from_file(_file: &Path) -> Self {
        unimplemented!()
    }

    /// wrapper around toml serialization so we can easily swap to something
    /// else later if needed
    pub fn format_string<C: Serialize>(c: &C) -> Result<String> {
        let toml =
            toml::to_string_pretty(c).context("Could not serialize the config to toml.")?;
        Ok(toml)
    }

    /// wrapper around toml deserialization so we can easily swap to something
    /// else later if needed
    pub fn from_string<C: DeserializeOwned>(s: &str) -> Result<C> {
        let config: C =
            toml::from_str(s).context("Could not parse the toml config string.")?;
        Ok(config)
    }
}

impl AbstractConfig for Config {}

impl Default for Config {
    fn default() -> Self {
        Config {
            heartbeat_ms: 5000,
            revoke_thresh: 3,
        }
    }
}

impl Version {
    pub fn compatible(&self, with: &Self) -> Compatibility {
        match (self.major == with.major, self.minor == with.minor) {
            (false, _) => Compatibility::No,
            (true, false) => Compatibility::Warn,
            _ => Compatibility::Yes,
        }
    }
}

impl Display for Version {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "v{}{}{}", self.major, self.minor, self.patch)
    }
}

/// read some config from a declarative config file
pub fn read_config_file<C: DeserializeOwned>(path: &Path) -> Result<C> {
    if !path.exists() {
        return Err(anyhow::anyhow!("config file {:?} does not exist", path));
    }
    if !path.is_file() {
        return Err(anyhow::anyhow!("config file {:?} is not a file", path));
    }

    let content = std::fs::read_to_string(path)?;

    let config: C = Config::from_string(content.as_str())
        .context("Could not parse the toml config file.")?;

    Ok(config)
}

/// create a default config file at the given path
pub fn create_default_config_file<C: Serialize + Default>(path: &Path) -> Result<()> {
    if path.exists() {
        return Err(anyhow::anyhow!("config file {:?} already exists", path));
    }
    let config = C::default();

    let toml = Config::format_string(&config)
        .context("Could not serialize the config to toml.")?;
    std::fs::write(path, toml).context("Could not write the config file to disk.")?;
    Ok(())
}

pub fn try_detect_conf_path(env_var: &str, file_name: &str) -> Option<PathBuf> {
    match std::env::var(env_var) {
        Ok(s) => match PathBuf::from_str(&s) {
            Ok(path) => {
                debug!("config file found: {}", path.display());
                return Some(path);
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
                .join(format!("{file_name}.toml"));
            if default_path.is_file() {
                debug!("config file found: {}", default_path.display());
                return Some(default_path);
            } else {
                debug!("no file found at {}", default_path.display());
            }
        }
        Err(e) => debug!("no home variable?? {e:?}"),
    }

    None
}

pub fn validate_identifier<'de, D>(deserializer: D) -> Result<String, D::Error>
where
    D: Deserializer<'de>,
{
    let s = String::deserialize(deserializer)?;
    let re = regex::Regex::new(r"^[a-zA-Z0-9][a-zA-Z0-9_.-]*$").unwrap();
    if re.is_match(&s) {
        Ok(s)
    } else {
        Err(serde::de::Error::custom(
            "invalid identifier: must match [a-zA-Z0-9][a-zA-Z0-9_.-]*",
        ))
    }
}
