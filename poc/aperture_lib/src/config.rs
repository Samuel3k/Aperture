//! # declarative config
//! all configuration for aperture should be declarative,
//! the dev stub will hardcode it all here

use std::fmt::Display;
use std::path::Path;

use serde::Deserialize;
use serde::Serialize;

/// universal config for aperture.
#[derive(Clone, Copy, Serialize, Deserialize)]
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
}

impl Default for Config {
    fn default() -> Self {
        #[cfg(not(debug_assertions))]
        panic!("release versions should not use default config!");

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
