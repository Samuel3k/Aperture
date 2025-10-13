//! orchestrator logic

pub mod config;

use std::sync::Arc;

use bollard::Docker;
use bollard::query_parameters::StopContainerOptionsBuilder;
use once_cell::sync::Lazy;
use serde::Deserialize;
use serde::Serialize;

/// a hook to the [`Docker`] engine, accessible anywhere by `clone()`.
pub static DOCKER: Lazy<Arc<Docker>> = Lazy::new(|| {
    // Linux/macOS over /var/run/docker.sock
    Arc::new(Docker::connect_with_unix_defaults().expect("docker connect"))
});

#[derive(Debug, Serialize, Deserialize)]
pub struct ContainerHandle {
    pub id: String,
    pub name: String,
    pub host_addr: String,
    // #[serde(skip)]
    // user_heartbeat: ContainerHeartbeat,
    // #[serde(skip)]
    // session_heartbeat: ContainerHeartbeat,
    // #[serde(skip)]
    // orchestrator_heartbeat: ContainerHeartbeat,
}

// #[derive(Debug, Default)]
// pub struct ContainerHeartbeat {
//     /// the id of the container, used to tell the docker engine where to
// shoot     id: String,
//     /// signal usage/heartbeat
//     pub last_used: Option<Arc<Notify>>,
//     /// watchdog kills the container if not pet by all of:
//     /// - the session
//     /// - the orchestrator
//     /// - the user
//     /// each one with a different timeout value
//     _watchdog: Option<JoinHandle<()>>,
// }

// impl ContainerHeartbeat {
//     pub fn spawn_watchdog(id: String, idle_for: Duration) -> Self {
//         let notify = Arc::new(Notify::new());
//         let last_used = Some(notify.clone());
//
//         let id_copy = id.clone();
//         let watchdog = tokio::spawn(async move {
//             loop {
//                 // wait for either heartbeat or timeout
//                 let timeout = tokio::time::sleep(idle_for);
//                 tokio::pin!(timeout);
//
//                 tokio::select! {
//                     _ = notify.notified() => { /* heartbeat: loop again */ }
//                     _ = &mut timeout => {
//                         // sigstop, AutoRemove cleans up after
//                         let params =
// StopContainerOptionsBuilder::new().signal("stop").build();
// let _ = DOCKER                             .stop_container(&id_copy,
// Some(params))                             .await;
//                         break;
//                     }
//                 }
//             }
//         });
//
//         ContainerHeartbeat {
//             id,
//             last_used,
//             _watchdog: Some(watchdog),
//         }
//     }
//
//     pub fn pet(&self) -> bool {
//         if let Some(n) = &self.last_used {
//             n.notify_one();
//             true
//         } else {
//             false
//         }
//     }
// }

// in case of panic, ensure all containers are shut down
impl Drop for ContainerHandle {
    fn drop(&mut self) {
        let id = self.id.clone();
        tokio::spawn(async move {
            let _ = DOCKER
                .stop_container(&id, Some(StopContainerOptionsBuilder::new().t(5).build())) // sigterm then kill after 5s
                .await;
        });
    }
}
