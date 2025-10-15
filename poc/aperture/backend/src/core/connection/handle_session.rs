use std::sync::Arc;

use aperture_lib::session::SessionToClient;

use crate::core::Core;

pub async fn handle_from_session(core: &Arc<Core>, msg: SessionToClient) {
    match msg {
        SessionToClient::Attach { client_id, sat } => {}
    }
}
