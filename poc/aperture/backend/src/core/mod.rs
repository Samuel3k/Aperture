use std::collections::BTreeMap;
use std::sync::Arc;
use std::time::Duration;

use anyhow::anyhow;
use aperture_lib::messages::ClientToServer;
use aperture_lib::messages::ServerToClient;
use aperture_lib::seq::MonotonicSeq;
use aperture_lib::session::ClientToSession;
use aperture_lib::session::SessionSummary;
use aperture_lib::session::SessionToClient;
use aperture_lib::token;
use aperture_lib::token::SerialId;
use aperture_lib::token::SessionId;
use aperture_lib::DiscardResult;
use serde::Deserialize;
use serde::Serialize;
use tokio::sync::broadcast;
use tokio::sync::mpsc;
use tokio::sync::oneshot;
use tokio::sync::oneshot::Receiver;
use tokio::sync::watch;
use tokio::sync::RwLock;
use tokio::time::sleep;

use crate::core::connection::socket::socket_task;
use crate::core::connection::Settings;
use crate::core::queryable::QueryableState;
use crate::core::router::router;
use crate::core::session_status::SessionStatus;
use crate::spawning::SpawnerObj;
pub mod config_edit;
pub mod connection;
pub mod file_edit;
pub mod queryable;
pub mod router;
pub mod session_status;

/// backend to frontend event
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum Event {
    Debug(String),
    Error(String, String),
    AvailableSessions(Vec<SessionSummary>),
    ServerConnected,
    Authorised,
    Unauthorised,
    _Other,
}

/// frontend to core commands
#[derive(Debug)]
pub enum CoreCmd {
    SendServer(ClientToServer),
    SendSession(ClientToSession),
    // GetSnapshot {
    //     tx: oneshot::Sender<QueryableState>,
    // },
    // // higher-level intents:
    // Login {
    //     token: String,
    //     tx: oneshot::Sender<anyhow::Result<()>>,
    // },
    // ...
}

#[allow(dead_code)]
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
    server_connection_settings: watch::Sender<Settings>,
    session_connection_settings: watch::Sender<Settings>,

    // request-response matching
    pub seq: MonotonicSeq,
    /// a req-resp map for communication with the session
    pub seshrm:
        Arc<RwLock<BTreeMap<SerialId, oneshot::Sender<anyhow::Result<SessionToClient>>>>>,

    spawner: SpawnerObj,
}

impl Core {
    pub fn new(spawner: SpawnerObj) -> Arc<Self> {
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

        let mut server_settings = Settings::default();
        let session_settings = Settings::default();
        server_settings.url = state.config.full_url();

        let (server_connection_settings, server_settings_rx) =
            watch::channel(server_settings);
        let (session_connection_settings, session_settings_rx) =
            watch::channel(session_settings);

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
            server_connection_settings,
            session_connection_settings,
            seq: MonotonicSeq::new(26082004),
            seshrm: Arc::new(RwLock::new(BTreeMap::new())),
            spawner,
        });

        // router task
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
                server_settings_rx,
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
                session_settings_rx,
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

    pub async fn connect(&self) -> String {
        let url = { self.server_connection_settings.borrow().url.clone() };
        if url.is_empty() {
            return "cannot connect to server: address is empty".into();
        }
        self.run_server.send(true).okay();
        self.server_outbound_tx
            .send(ClientToServer::ClientHello {
                client_id: self.state.read().await.client_id,
            })
            .await
            .okay();
        url
    }

    pub async fn auth(&self) {
        let token = self.state.read().await.config.auth_token;
        self.server_outbound_tx
            .send(ClientToServer::Authenticate {
                user_id: self.state.read().await.config.user_id.clone(),
                access: token,
            })
            .await
            .okay();
    }

    pub async fn available_sessions(&self) {
        self.server_outbound_tx
            .send(ClientToServer::RequestSessions)
            .await
            .okay();
    }

    pub async fn create_session(&self, name: String, template: String) {
        self.server_outbound_tx
            .send(ClientToServer::Create {
                template,
                name,
                req_id: 42,
            })
            .await
            .okay();
    }

    /// request an existing session from the orchestrating server
    pub async fn request_session(&self, sesh: SessionId) {
        self.server_outbound_tx
            .send(ClientToServer::ConnectToSession {
                session_id: sesh,
                req_id: 43,
            })
            .await
            .okay();
    }

    /// attach => client connects to the session inside the container
    pub async fn session_attach(&self) -> Result<String, String> {
        match &self.state.read().await.session {
            SessionStatus::Nonexistent => {
                Err("cannot connect to session: no session exists".into())
            }
            SessionStatus::Connected {} => {
                Err("cannot connect to session: already connected".into())
            }
            SessionStatus::Nonconnected { sat, url } => {
                self.run_session.send(true).okay();
                self.session_outbound_tx
                    .send(ClientToSession::Attach {
                        client_id: self.state.read().await.client_id,
                        sat: *sat,
                    })
                    .await
                    .okay();

                Ok(url.clone())
            }
        }
    }

    /// request a value from the session,
    /// and asynchronously await a response.
    pub async fn session_request(
        &self,
        seq: SerialId,
        msg: ClientToSession,
    ) -> anyhow::Result<Receiver<anyhow::Result<SessionToClient>>> {
        let (chx, chr) = oneshot::channel();

        self.session_outbound_tx.send(msg).await.okay();

        self.seshrm.write().await.insert(seq, chx);

        let shrm = self.seshrm.clone();
        self.spawner.spawn(async move {
            sleep(Duration::from_millis(6969)).await;
            if let Some(e) = shrm.write().await.remove(&seq) {
                e.send(Err(anyhow!("request timed out"))).okay();
            }
        });

        Ok(chr)
    }

    pub async fn detach_session(&self) {
        self.state.write().await.session = SessionStatus::Nonexistent;
        self.run_session.send(false).okay();
    }

    pub fn shutdown(&self) {
        self.shutdown.send(true).okay();
    }
}
