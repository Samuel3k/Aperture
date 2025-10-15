use std::sync::Arc;

use aperture_lib::messages::ServerToClient;

use crate::core::Core;

pub async fn handle_from_server(core: &Arc<Core>, msg: ServerToClient) {
    match msg {
        ServerToClient::Error { code, message } => {}
        ServerToClient::Sessions { items } => {}
        ServerToClient::ServerHello {
            connection_id,
            heartbeat_ms,
        } => {}
        ServerToClient::HeartbeatAck {} => {}
        ServerToClient::SessionReady {
            session_id,
            sat,
            resp_id,
        } => {}
        ServerToClient::AvailableSessions { items } => {}
    }
}
