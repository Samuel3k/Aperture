//! we use many different tokens,
//! this is an interface to have the underlying implementation swappable

use std::fmt::Display;
use std::time::UNIX_EPOCH;

use serde::Deserialize;
use serde::Serialize;

/// a token, generic for now, later we might want to generate it based on salts
/// or env info
#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, PartialOrd, Ord)]
pub struct Token(pub u64);

/// token sent by client to authorise access to a session.
/// can be hash of uname + pwd ?
pub type AuthToken = Token;

// todo: turn type into struct ?
pub type ProjectId = String;

/// idempotency
pub type IdempKey = Token;

/// for request-response matching, just a number, might change later
pub type SerialId = i64;

pub type SessionId = Token;
pub type ConnectionId = Token;

/// a client id is specific to the client software installation (or maybe
/// running instance?)
pub type ClientId = Token;
/// a user id is specific to a user, basically username
pub type UserId = String;

impl Token {
    pub fn new_random() -> Self {
        Self(
            std::time::SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_nanos() as u64
                & 0xffffffff,
        )
    }
}

impl Display for Token {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{}", self.0)
    }
}

impl TryFrom<&str> for Token {
    type Error = ();

    fn try_from(value: &str) -> Result<Self, Self::Error> {
        let v: u64 = value.parse().map_err(|_| ())?;
        Ok(Token(v))
    }
}

impl TryFrom<&String> for Token {
    type Error = ();

    fn try_from(value: &String) -> Result<Self, Self::Error> {
        let v: u64 = value.parse().map_err(|_| ())?;
        Ok(Token(v))
    }
}

impl From<u64> for Token {
    fn from(value: u64) -> Self {
        Self(value)
    }
}
