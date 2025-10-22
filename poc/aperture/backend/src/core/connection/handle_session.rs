use std::sync::Arc;

use aperture_lib::session::SessionToClient;
use aperture_lib::DiscardResult;

use crate::core::Core;
use crate::core::Event;

pub async fn handle_from_session(core: &Arc<Core>, msg: SessionToClient) {
    match msg {
        SessionToClient::Attach { client_id, sat } => {
            unimplemented!("session tried to connect to client {client_id}, sat={sat}")
        }
        SessionToClient::Error { code, message } => {
            core.events_tx.send(Event::Error(code, message)).okay();
        }
        SessionToClient::GenericResponse { seq, content } => {
            core.events_tx
                .send(Event::Error(
                    "GENERIC_RESPONSE".into(),
                    format!("received generic response #{seq}: {content}"),
                ))
                .okay();
        }
    }
}
