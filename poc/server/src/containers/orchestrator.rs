use std::collections::HashMap;
use std::path::Path;
use std::sync::Arc;
use std::time::Duration;

use anyhow::Result;
use anyhow::anyhow;
use aperture_lib::DiscardResult;
use aperture_lib::container_cfg::UserContainerConfig;
use aperture_lib::container_cfg::combine;
use aperture_lib::session::SessionSummary;
use aperture_lib::token;
use aperture_lib::token::Token;
use bollard::Docker;
use bollard::errors::Error;
use bollard::query_parameters::CreateContainerOptionsBuilder;
use bollard::query_parameters::InspectContainerOptionsBuilder;
use bollard::query_parameters::ListContainersOptionsBuilder;
use bollard::query_parameters::RemoveContainerOptionsBuilder;
use bollard::query_parameters::StartContainerOptionsBuilder;
use bollard::query_parameters::StopContainerOptionsBuilder;
use bollard::secret::ContainerInspectResponse;
use tokio::sync::watch::Receiver;
use tokio::time::sleep;
use tracing::debug;

use crate::config::ServerConfig;
use crate::containers::ContainerHandle;

#[derive(Debug)]
pub struct Orchestrator {
    pub docker: Arc<Docker>,
    pub server_cfg: Receiver<ServerConfig>,
}

impl Orchestrator {
    /// connects to the docker engine,
    /// only returns an err if that fails
    pub fn boot(
        server_cfg: Receiver<ServerConfig>,
    ) -> Result<Self, bollard::errors::Error> {
        // connects over windows pipe on windows and unix socket on unix
        let docker = Arc::new(Docker::connect_with_local_defaults()?);

        Ok(Self { docker, server_cfg })
    }

    pub async fn request_container(
        &self,
        user_cfg: UserContainerConfig,
        session: &SessionSummary,
    ) -> Result<ContainerHandle> {
        // issue a sat for this container
        let sat = token();

        let (_host, create) = combine(
            user_cfg,
            self.server_cfg.borrow().container_cfg.clone(),
            session,
            sat,
        )?;

        // name the container so we can find it later
        let name = format!(
            "session-{}-{}-{:x}",
            session.owner, session.name, session.id.0
        );
        tracing::debug!("requesting new container {name}");

        tracing::debug!("creating host mount");
        let source_path = create
            .host_config
            .as_ref()
            .and_then(|config| config.mounts.as_ref())
            .and_then(|mounts| mounts.first())
            .and_then(|mount| mount.source.as_ref())
            .map(Path::new);
        if let Some(p) = source_path {
            tokio::fs::create_dir_all(p).await.okay();
            #[cfg(unix)]
            {
                use std::os::unix::fs::PermissionsExt;
                tokio::fs::set_permissions(p, std::fs::Permissions::from_mode(0o777))
                    .await
                    .okay();
            }
        }

        // create container!
        let created = self
            .docker
            .create_container(
                Some(CreateContainerOptionsBuilder::new().name(&name).build()),
                create,
            )
            .await?;

        // start the container
        self.docker
            .start_container(
                &created.id,
                Some(StartContainerOptionsBuilder::new().build()),
            )
            .await?;

        // discover the published host port
        let info = self.wait_container_up(&name, 8080, 32).await?;

        let session_port = discover_session_port(&info)
            .ok_or(anyhow!("could not discover ports for new container"))?;

        let ip = self.server_cfg.borrow().addr.clone();
        // spawn watchdogs:
        // TODO:

        let handle = ContainerHandle {
            id: created.id,
            name,
            sat,
            session_addr: session_addr(ip, session_port),
        };

        Ok(handle)
    }

    /// returns true if a container with the given name exists (running or
    /// stopped)
    pub async fn container_exists(&self, name: &str) -> Result<bool> {
        // include both running and stopped containers
        let filters = HashMap::from([("name", vec![name])]);

        let containers = self
            .docker
            .list_containers(Some(
                ListContainersOptionsBuilder::new()
                    .all(true)
                    .filters(&filters)
                    .build(),
            ))
            .await?;

        // docker container names always have a leading slash (`/`)
        Ok(containers.iter().any(|c| {
            c.names.as_ref().is_some_and(|names| {
                names.iter().any(|n| n.trim_start_matches('/') == name)
            })
        }))
    }

    pub async fn wait_container_up(
        &self,
        name: &str,
        internal_port: u16,
        timeout_secs: u64,
    ) -> Result<ContainerInspectResponse> {
        let key = format!("{}/tcp", internal_port);

        debug!("waiting for {key} in {name}");

        let mut elapsed = 0;
        loop {
            let info = self
                .docker
                .inspect_container(
                    name,
                    Some(InspectContainerOptionsBuilder::new().build()),
                )
                .await?;
            if let Some(ns) = &info.network_settings
                && let Some(ports) = &ns.ports
                && ports.get(&key).and_then(|v| v.as_ref()).is_some()
            {
                return Ok(info);
            }
            if elapsed >= timeout_secs * 5 {
                anyhow::bail!("timed out waiting for port mapping on {name}");
            }
            sleep(Duration::from_millis(200)).await;
            elapsed += 1;
        }
    }

    /// start an existing container (by name)
    pub async fn start_existing_container(&self, name: &str) -> Result<ContainerHandle> {
        debug!("starting existing container: {name}");
        // inspect the container to ensure it exists
        let info = self
            .docker
            .inspect_container(name, Some(InspectContainerOptionsBuilder::new().build()))
            .await
            .map_err(|_| anyhow!("Container `{name}` not found"))?;

        // check if its running
        let is_running = info.state.as_ref().and_then(|s| s.running).unwrap_or(false);

        if !is_running {
            // Attempt to start it
            match self
                .docker
                .start_container(name, Some(StartContainerOptionsBuilder::new().build()))
                .await
            {
                Ok(_) => {}
                Err(Error::DockerResponseServerError {
                    status_code: 409, ..
                }) => {
                    // already running - ignore
                    debug!("container was already running (ignored error)");
                }
                Err(e) => return Err(e.into()),
            }
        }

        let info = self.wait_container_up(name, 8080, 20).await?;

        // determine host address
        let session_port = discover_session_port(&info)
            .ok_or(anyhow!("could not discover ports for new container"))?;

        let sat = info
            .config
            .ok_or(anyhow!("container config missing"))?
            .env
            .ok_or(anyhow!("container doesn't have env?"))?
            .iter()
            .find_map(|var| {
                var.split_once("=").and_then(|(key, val)| {
                    if key == "SESSION_SAT" {
                        Token::try_from(val).ok()
                    } else {
                        None
                    }
                })
            })
            .ok_or(anyhow!("could not find SAT in existing container"))?;

        let ip = self.server_cfg.borrow().addr.clone();

        Ok(ContainerHandle {
            id: info.id.unwrap_or_default(),
            name: name.to_string(),
            session_addr: session_addr(ip, session_port),
            sat,
        })
    }

    pub async fn shutdown_container(&self, name: &str) {
        // if the container is running,
        // kill it. this can fail if its not running,
        // but then it wasnt running so its still fine.
        self.docker
            .stop_container(name, Some(StopContainerOptionsBuilder::new().t(10).build()))
            .await
            .okay();
    }

    pub async fn delete_container(&self, name: &str) -> Result<(), String> {
        self.shutdown_container(name).await;
        self.docker
            .remove_container(
                name,
                Some(RemoveContainerOptionsBuilder::new().force(true).build()),
            )
            .await
            .map_err(|e| e.to_string())
    }
}

fn discover_session_port(info: &ContainerInspectResponse) -> Option<u16> {
    // we know that the session process binds to the container's
    // internal port :8080
    let internal = 8080;
    let proto = "tcp";
    let key = format!("{internal}/{proto}");
    debug!(?info.network_settings);
    let ports = info
        .network_settings
        .as_ref()
        .and_then(|ns| ns.ports.as_ref())
        .and_then(|p| p.get(&key));

    debug!("ports: {ports:?}");

    // When published, this is Some(Vec<PortBinding>); when exposed but not
    // published it's Some(None) or None.
    ports?
        .as_ref()?
        .iter()
        .filter_map(|b| b.host_port.as_deref())
        .filter_map(|hp| hp.parse::<u16>().ok())
        .next()
}

fn session_addr(ip: String, port: u16) -> String {
    format!("ws://{ip}:{port}/session")
}
