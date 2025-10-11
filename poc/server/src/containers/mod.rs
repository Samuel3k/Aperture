//! orchestrator logic

pub mod config;

use std::sync::Arc;
use std::time::Duration;

use bollard::Docker;
use bollard::query_parameters::StopContainerOptionsBuilder;
use once_cell::sync::Lazy;
use tokio::sync::Notify;
use tokio::task::JoinHandle;

use crate::containers::config::ContainerConfig;

/// a hook to the [`Docker`] engine, accessible anywhere by `clone()`.
pub static DOCKER: Lazy<Arc<Docker>> = Lazy::new(|| {
    // Linux/macOS over /var/run/docker.sock
    Arc::new(Docker::connect_with_unix_defaults().expect("docker connect"))
});

pub struct Orchestrator {
    pub running_containers: Vec<ContainerHandle>,
    docker_handle: Arc<Docker>,
}

pub struct ContainerHandle {
    user_heartbeat: ContainerHeartbeat,
    session_heartbeat: ContainerHeartbeat,
    orchestrator_heartbeat: ContainerHeartbeat,
}

pub struct ContainerHeartbeat {
    pub id: String,
    // signal usage/heartbeat
    pub last_used: Arc<Notify>,
    /// watchdog kills the container if not pet by all of:
    /// - the session
    /// - the orchestrator
    /// - the user
    /// each one with a different timeout value
    watchdog: JoinHandle<()>,
}

impl Orchestrator {
    pub fn boot() -> Self {
        let docker = DOCKER.clone();

        Self {
            running_containers: vec![],
            docker_handle: docker,
        }
    }

    pub fn request_container(&self, config: &ContainerConfig) -> ContainerHandle {
        todo!()
    }
}

impl ContainerHeartbeat {
    pub fn spawn_watchdog(id: String, idle_for: Duration) -> Self {
        let notify = Arc::new(Notify::new());
        let last_used = notify.clone();

        let id_copy = id.clone();
        let watchdog = tokio::spawn(async move {
            loop {
                // Wait for either heartbeat or timeout
                let timeout = tokio::time::sleep(idle_for);
                tokio::pin!(timeout);

                tokio::select! {
                    _ = notify.notified() => { /* heartbeat: loop again */ }
                    _ = &mut timeout => {
                        // Idle: stop (AutoRemove cleans up)
                        let params = StopContainerOptionsBuilder::new().signal("stop").build();
                        let _ = DOCKER
                            .stop_container(&id_copy, Some(params))
                            .await;
                        break;
                    }
                }
            }
        });

        ContainerHeartbeat {
            id,
            last_used,
            watchdog,
        }
    }
}
