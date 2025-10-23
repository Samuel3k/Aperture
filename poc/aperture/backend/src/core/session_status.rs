use aperture_lib::token::AuthToken;
use serde::Serialize;

#[derive(Debug, Clone, Default, Serialize)]
pub enum SessionStatus {
    #[default]
    Nonexistent,

    Nonconnected {
        sat: AuthToken,
        url: String,
    },

    Connected {},
}
