//! # authorisation

use aperture_lib::messages::ServerToClient;
use aperture_lib::token::AuthToken;

pub fn validate_access_token(token: &AuthToken) -> Result<(), ServerToClient> {
    // PoC: static token from env DEV_TOKEN (default "dev-token")
    let expected = std::env::var("DEV_TOKEN").unwrap_or_else(|_| "dev-token".into());
    if expected.eq(&token.to_string()) {
        Ok(())
    } else {
        Err(ServerToClient::Error {
            code: "UNAUTHENTICATED".into(),
            message: "access token invalid".into(),
        })
    }
}
