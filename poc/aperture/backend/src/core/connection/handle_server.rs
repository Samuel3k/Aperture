use std::sync::Arc;

use aperture_lib::messages::ServerToClient;
use aperture_lib::DiscardResult;
use tracing::debug;

use crate::core::Core;
use crate::core::Event;

pub async fn handle_from_server(core: &Arc<Core>, msg: ServerToClient) {
    match msg {
        ServerToClient::Error { code, message } => {
            debug!("received {code:?} error from server: {message:?}");
            core.events_tx.send(Event::Error(code, message)).okay();
        }
        ServerToClient::ServerHello {
            connection_id,
            heartbeat_ms,
        } => {
            debug!("server hello with connection_id={connection_id}");
            let mut settings = core.server_connection_settings.borrow().clone();
            settings.heartbeat = heartbeat_ms;
            core.server_connection_settings.send(settings).okay();
            core.events_tx.send(Event::ServerConnected).okay();
        }
        ServerToClient::Authorise { success } => {
            debug!("{}authorised!", if success { "" } else { "not " });
            if success {
                core.events_tx.send(Event::Authorised).okay();
            } else {
                core.events_tx.send(Event::Unauthorised).okay();
            }
        }
        ServerToClient::HeartbeatAck => { /* ignore */ }
        ServerToClient::SessionReady {
            session_id,
            url,
            sat,
            resp_id,
        } => {
            debug!("session ready! connect at {url}, id={session_id} sat={sat} resp_id={resp_id}");
        }
        ServerToClient::AvailableSessions { items } => {
            core.events_tx.send(Event::AvailableSessions(items)).okay();
        }
    }
}
