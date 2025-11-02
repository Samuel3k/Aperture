use std::sync::Arc;
use std::time::Duration;

use aperture_lib::messages::ServerToClient;
use aperture_lib::DiscardResult;
use tokio::time::sleep;
use tracing::debug;

use crate::core::connection::Settings;
use crate::core::session_status::SessionStatus;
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
            heartbeat,
        } => {
            debug!("session ready! connect at {url}, id({session_id}) sat({sat})");
            let session = {
                let sh = core.state.read().await;
                sh.session.clone()
            };
            debug!("session status: {session:?}");
            match session {
                SessionStatus::Nonexistent => {
                    // connect
                }
                SessionStatus::Connected {} => {
                    core.events_tx
                        .send(Event::Error(
                            "SESSION_ALREADY_CONNECTED".into(),
                            "received session_ready while already connected to a session"
                                .into(),
                        ))
                        .okay();
                    return;
                }
                SessionStatus::Nonconnected { .. } => {
                    core.events_tx
                        .send(Event::Error(
                            "SESSION_ALREADY_INITIALISED".into(),
                            "received session_ready while another session was already initialised"
                                .into()
                        ))
                        .okay();
                }
            }
            core.session_connection_settings
                .send(Settings {
                    url: url.clone(),
                    heartbeat,
                })
                .okay();
            {
                core.state.write().await.session = SessionStatus::Nonconnected { sat, url };
            } // drop lock

            // Sleep for 3 seconds before trying to attach
            sleep(Duration::from_millis(3000)).await;

            debug!("{:?}", core.session_attach().await);
        }
        ServerToClient::AvailableSessions { items } => {
            core.events_tx.send(Event::AvailableSessions(items)).okay();
        }
        ServerToClient::AvailableProjects { items } => {
            core.events_tx.send(Event::AvailableProjects(items)).okay();
        }
        ServerToClient::AvailableUsers { items } => {
            core.events_tx.send(Event::AvailableUsers(items)).okay();
        }
    }
}
