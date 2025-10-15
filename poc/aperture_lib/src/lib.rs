//! # aperture lib
//! shared types, message defs + encoding

use crate::token::Token;

pub mod config;
pub mod connection;
pub mod error;
pub mod messages;
pub mod projects;
pub mod session;
pub mod token;

/// shorthand for generating new (non-)random token
pub fn token() -> Token {
    Token::new_random()
}

pub trait DiscardResult: Sized {
    fn okay(self);
}

impl<T: Sized, E: std::fmt::Debug> DiscardResult for Result<T, E> {
    fn okay(self) {
        match self {
            Ok(_) => {}
            Err(e) => {
                tracing::error!("tried to discard error: {e:?}")
            }
        }
    }
}
