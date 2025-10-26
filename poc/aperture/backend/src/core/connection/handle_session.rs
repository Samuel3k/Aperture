use std::sync::Arc;

use aperture_lib::session::SessionToClient;
use aperture_lib::DiscardResult;
use tracing::debug;

use crate::core::Core;
use crate::core::Event;

pub async fn handle_from_session(core: &Arc<Core>, msg: SessionToClient) {
    match msg {
        SessionToClient::Error { code, message } => {
            core.events_tx.send(Event::Error(code, message)).okay();
        }
        SessionToClient::GenericResponse { seq, ref content } => {
            debug!("session generic #{seq}: {content:?}");

            if let Some(chx) = core.seshrm.write().await.remove(&seq) {
                // resolve the future
                chx.send(Ok(msg.clone())).okay();
            }
        }
        SessionToClient::TerminalOutResponse { content } => {
            core.events_tx.send(Event::TerminalOut(content)).okay();
        }
        SessionToClient::ServerMessage { message } => {
            // idk what to do with this information
            debug!("server message: {message}");
        }
        SessionToClient::ServerFsUpdate { file_system_node } => {
            debug!("fs updated! {file_system_node:?}");
            core.events_tx
                .send(Event::FsUpdate(file_system_node))
                .okay();
        }
        SessionToClient::FileAdd {
            path,
            offset,
            content,
        } => {
            core.events_tx
                .send(Event::FileAdd(path, offset, content))
                .okay();
        }
        SessionToClient::FileRemove {
            path,
            start_offset,
            end_offset,
        } => {
            core.events_tx
                .send(Event::FileRemove(path, start_offset, end_offset))
                .okay();
        }
    }
}
