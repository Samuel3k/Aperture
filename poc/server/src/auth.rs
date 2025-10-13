//! # authorisation

use aperture_lib::messages::ServerToClient;
use aperture_lib::token::AuthToken;
use aperture_lib::token::Token;

pub fn validate_access_token(token: &AuthToken) -> Result<(), ServerToClient> {
    // PoC: static token from env DEV_TOKEN (default "dev-token")
    let expected =
        Token::try_from(&std::env::var("DEV_TOKEN").unwrap_or_else(|_| "42".into()))
            .unwrap();
    if expected.eq(token) {
        Ok(())
    } else {
        Err(ServerToClient::Error {
            code: "UNAUTHORISED".into(),
            message: "access token invalid".into(),
        })
    }
}
