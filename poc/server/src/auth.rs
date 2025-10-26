//! # authorisation

use aperture_lib::messages::ServerToClient;
use aperture_lib::token::AuthToken;
use aperture_lib::token::UserId;

use crate::session;

pub async fn validate_access_token(
    user: &UserId,
    token: &AuthToken,
) -> Result<(), ServerToClient> {
    match session().read().await.server_cfg.borrow().users.get(user) {
        None => Err(ServerToClient::Error {
            code: "NOT_REGISTERED".into(),
            message: "this server does not know about you".into(),
        }),
        Some(t) if t == token => Ok(()),
        _ => Err(ServerToClient::Error {
            code: "UNAUTHORISED".into(),
            message: "access token invalid".into(),
        }),
    }
}
