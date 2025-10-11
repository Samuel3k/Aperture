//! aperture main process.
//!
//! responsible for
//! - starting connection listener
//! - providing database access

use aperture_server::connection::listener;
use tracing::info;

#[tokio::main]
async fn main() -> ! {
    info!("aperture launching...");

    // start listening
    let ch = tokio::spawn(listener::run());

    loop {}
}
