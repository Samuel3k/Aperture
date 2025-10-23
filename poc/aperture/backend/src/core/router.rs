use std::sync::Arc;

use aperture_lib::messages::ServerToClient;
use aperture_lib::session::SessionToClient;
use tokio::sync::mpsc;

use crate::core::connection::handle_server::handle_from_server;
use crate::core::connection::handle_session::handle_from_session;
use crate::core::Core;

pub async fn router(
    core: Arc<Core>,
    mut server_inbound_rx: mpsc::Receiver<ServerToClient>,
    mut session_inbound_rx: mpsc::Receiver<SessionToClient>,
) {
    // optional: timers, backoff state, request maps, etc.
    loop {
        tokio::select! {
            Some(msg) = server_inbound_rx.recv() => handle_from_server(&core, msg).await,
            Some(msg) = session_inbound_rx.recv() => handle_from_session(&core, msg).await,
            else => break,
        }
    }
}
