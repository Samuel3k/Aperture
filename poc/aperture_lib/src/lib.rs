//! # aperture lib
//! shared types, message defs + encoding

use crate::token::Token;

pub mod config;
pub mod connection;
pub mod container_cfg;
pub mod error;
pub mod messages;
pub mod projects;
pub mod seq;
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
    #[track_caller]
    fn okay(self) {
        match self {
            Ok(_) => {}
            Err(e) => {
                let loc = std::panic::Location::caller();
                tracing::error!(
                    "[{}:{}:{}] tried to discard error: {e:?}",
                    loc.file(),
                    loc.line(),
                    loc.column()
                )
            }
        }
    }
}
