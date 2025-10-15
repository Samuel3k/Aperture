use std::sync::Arc;

use aperture_lib::messages::ClientToServer;
use aperture_lib::messages::ServerToClient;
use aperture_lib::session::ClientToSession;
use aperture_lib::session::SessionToClient;
use aperture_lib::DiscardResult;
use serde::Deserialize;
use serde::Serialize;
use tokio::sync::broadcast;
use tokio::sync::mpsc;
use tokio::sync::oneshot;
use tokio::sync::watch;
use tokio::sync::RwLock;

use crate::core::connection::socket::socket_task;
use crate::core::queryable::QueryableState;
use crate::core::router::router;
use crate::spawning::Spawner;
pub mod config_edit;
pub mod connection;
pub mod file_edit;
pub mod queryable;
pub mod router;

/// backend to frontend event
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum Event {
    Debug(String),
    Error(String),
    _Other,
}

/// frontend to core commands
#[derive(Debug)]
pub enum CoreCmd {
    SendServer(ClientToServer),
    SendSession(ClientToSession),
    GetSnapshot {
        tx: oneshot::Sender<QueryableState>,
    },
    // higher-level intents:
    Login {
        token: String,
        tx: oneshot::Sender<anyhow::Result<()>>,
    },
    // ...
}

pub struct Core {
    pub state: RwLock<QueryableState>,
    events_tx: broadcast::Sender<Event>, // frontend subscribes
    server_inbound_tx: mpsc::Sender<ServerToClient>,
    session_inbound_tx: mpsc::Sender<SessionToClient>,
    cmd_tx: mpsc::Sender<CoreCmd>,
    server_outbound_tx: mpsc::Sender<ClientToServer>,
    session_outbound_tx: mpsc::Sender<ClientToSession>,
    shutdown: watch::Sender<bool>,
    run_server: watch::Sender<bool>,
    run_session: watch::Sender<bool>,
    // todo: these should not be here,
    // currently duplicates state.config
    server_url: Arc<RwLock<String>>,
    session_url: Arc<RwLock<String>>,
}

impl Core {
    pub fn new(spawner: impl Spawner) -> Arc<Self> {
        let (events_tx, _rx) = broadcast::channel(1024);
        let (server_inbound_tx, server_inbound_rx) = mpsc::channel::<ServerToClient>(2048);
        let (session_inbound_tx, session_inbound_rx) =
            mpsc::channel::<SessionToClient>(2048);
        let (cmd_tx, cmd_rx) = mpsc::channel::<CoreCmd>(512);
        let (server_outbound_tx, server_outbound_rx) = mpsc::channel::<ClientToServer>(512);
        let (session_outbound_tx, session_outbound_rx) =
            mpsc::channel::<ClientToSession>(512);
        let (shutdown, shutdown_rx) = watch::channel(false);
        let (run_server, run_server_rx) = watch::channel(false);
        let (run_session, run_session_rx) = watch::channel(false);

        let state = QueryableState::default();

        let server_url = state.config.full_url();

        let core = Arc::new(Self {
            state: RwLock::new(state),
            events_tx,
            server_inbound_tx,
            session_inbound_tx,
            cmd_tx: cmd_tx.clone(),
            server_outbound_tx: server_outbound_tx.clone(),
            session_outbound_tx: session_outbound_tx.clone(),
            shutdown,
            run_server,
            run_session,
            server_url: Arc::new(RwLock::new(server_url)),
            session_url: Arc::new(RwLock::new(String::new())),
        });

        // router task (the "brain")
        {
            let core_ref = Arc::clone(&core);
            spawner.spawn(router(
                core_ref,
                server_inbound_rx,
                session_inbound_rx,
                cmd_rx,
            ));
        }

        // server socket task
        {
            let in_tx_c = core.server_inbound_tx.clone();
            let shutdown_rx_c = shutdown_rx.clone();
            spawner.spawn(socket_task(
                core.server_url.clone(),
                server_outbound_rx,
                in_tx_c,
                shutdown_rx_c,
                run_server_rx,
            ));
        }

        // session socket task
        {
            let in_tx_c = core.session_inbound_tx.clone();
            spawner.spawn(socket_task(
                core.session_url.clone(),
                session_outbound_rx,
                in_tx_c,
                shutdown_rx,
                run_session_rx,
            ));
        }

        core
    }

    pub fn subscribe(&self) -> broadcast::Receiver<Event> {
        self.events_tx.subscribe()
    }

    pub fn send_event(&self, event: Event) {
        self.events_tx.send(event).okay();
    }

    // pub async fn snapshot(&self) -> QueryableState {
    // self.state.read().await.clone() }

    pub async fn send_cmd(&self, cmd: CoreCmd) {
        self.cmd_tx.send(cmd).await.okay();
    }

    pub fn shutdown(&self) {
        self.shutdown.send(true).okay();
    }
}
