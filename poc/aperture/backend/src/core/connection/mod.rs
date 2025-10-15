//! help

use aperture_lib::messages::ServerToClient;
use aperture_lib::session::SessionToClient;

pub mod handle_server;
pub mod handle_session;
pub mod socket;

#[derive(Debug, Clone)]
pub struct Settings {
    pub url: String,
    /// in ms
    pub heartbeat: u64,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            url: String::new(),
            heartbeat: 5000,
        }
    }
}

pub trait ConnectErrorMessage {
    fn connect_error(msg: String) -> Self;
}

impl ConnectErrorMessage for ServerToClient {
    fn connect_error(msg: String) -> Self {
        Self::Error {
            code: "CANNOT_CONNECT".into(),
            message: format!("client cannot connect to server: {msg}"),
        }
    }
}

impl ConnectErrorMessage for SessionToClient {
    fn connect_error(msg: String) -> Self {
        Self::Error {
            code: "CANNOT_CONNECT".into(),
            message: format!("client cannot connect to session: {msg}"),
        }
    }
}
