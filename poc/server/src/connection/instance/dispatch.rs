use anyhow::Result;
use aperture_lib::connection::ConnectionState;
use aperture_lib::messages::ClientToServer;
use tracing::debug;

use crate::connection::instance::ConnectionInstance;

impl ConnectionInstance {
    pub async fn dispatch(&mut self, msg: ClientToServer) -> Result<()> {
        use ClientToServer::*;
        match (self.state, &msg) {
            // heartbeat allowed in any state
            (_, Heartbeat) => self.on_heartbeat().await,

            (ConnectionState::New, ClientHello { client_id, user_id }) => {
                self.on_client_hello(*client_id, user_id).await
            }

            (ConnectionState::Initialised, Authenticate { access, .. }) => {
                self.on_authenticate(access).await
            }

            (ConnectionState::Authorised, RequestSessions) => {
                self.on_request_sessions().await
            }

            (
                ConnectionState::Authorised,
                Create {
                    template,
                    name,
                    req_id,
                },
            ) => self.on_create(template, name, *req_id).await,

            (ConnectionState::Authorised, ConnectToSession { session_id, req_id }) => {
                self.on_connect_sesh(*session_id, *req_id).await
            }

            // everything else ignore for now
            (state, msg) => {
                debug!("[state {state:?}] received {msg:?}");
                Ok(())
            }
        }
    }
}
