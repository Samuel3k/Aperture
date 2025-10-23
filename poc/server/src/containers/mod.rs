//! ...

use aperture_lib::token::AuthToken;

pub mod orchestrator;

#[derive(Debug)]
pub struct ContainerHandle {
    pub id: String,
    pub name: String,
    pub sat: AuthToken,
    pub session_addr: String,
}
