use std::sync::Arc;

use aperture_lib::session::SessionToClient;
use aperture_lib::DiscardResult;
use tracing::debug;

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
        SessionToClient::GenericResponse { seq, ref content } => {
            debug!("session generic #{seq}: {content:?}");
            // core.events_tx
            //     .send(Event::Error(
            //         "GENERIC_RESPONSE".into(),
            //         format!("received generic response #{seq}: {}", content.clone()),
            //     ))
            //     .okay();

            if let Some(chx) = core.seshrm.write().await.remove(&seq) {
                // resolve the future
                chx.send(Ok(msg.clone())).okay();
            }
        }
        SessionToClient::AddInFileResponse { path, offset, content } => {
            core.events_tx.send(Event::AddInFileEvent(path, offset, content)).okay();
        }
        SessionToClient::RemoveInFileResponse { path, start_offset, end_offset } => {
            core.events_tx.send(Event::RemoveInFileEvent(path, start_offset, end_offset)).okay();
        }
    }
}
