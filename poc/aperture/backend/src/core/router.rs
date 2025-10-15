use std::sync::Arc;

use aperture_lib::messages::ServerToClient;
use aperture_lib::session::SessionToClient;
use aperture_lib::DiscardResult;
use tokio::sync::mpsc;

use crate::core::connection::handle_server::handle_from_server;
use crate::core::connection::handle_session::handle_from_session;
use crate::core::Core;
use crate::core::CoreCmd;

pub async fn router(
    core: Arc<Core>,
    mut server_inbound_rx: mpsc::Receiver<ServerToClient>,
    mut session_inbound_rx: mpsc::Receiver<SessionToClient>,
    mut cmd_rx: mpsc::Receiver<CoreCmd>,
) {
    // optional: timers, backoff state, request maps, etc.
    loop {
        tokio::select! {
            Some(msg) = server_inbound_rx.recv() => handle_from_server(&core, msg).await,
            Some(msg) = session_inbound_rx.recv() => handle_from_session(&core, msg).await,
            Some(cmd) = cmd_rx.recv() => {
                match cmd {
                    CoreCmd::SendServer(m) => { core.server_outbound_tx.send(m).await.okay(); }
                    CoreCmd::SendSession(m) => { core.session_outbound_tx.send(m).await.okay(); }
                    CoreCmd::GetSnapshot { tx } => {
                        // let snap = core.state.read().await.clone();
                        // let _ = tx.send(snap);
                    }
                    CoreCmd::Login { token, tx } => {
                        // let res = async {
                        //   core.a_tx.send(::Text(format!(r#"{{"login":"{token}"}}"#))).await?;
                        //   Ok::<_, anyhow::Error>(())
                        // }.await;
                        // let _ = tx.send(res);
                    }
                }
            }
            else => break,
        }
    }
}
