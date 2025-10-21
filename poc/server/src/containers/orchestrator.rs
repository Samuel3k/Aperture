use std::collections::HashMap;
use std::sync::Arc;

use anyhow::Result;
use anyhow::anyhow;
use aperture_lib::container_cfg::UserContainerConfig;
use aperture_lib::container_cfg::combine;
use aperture_lib::session::SessionSummary;
use bollard::Docker;
use bollard::errors::Error;
use bollard::query_parameters::CreateContainerOptionsBuilder;
use bollard::query_parameters::InspectContainerOptionsBuilder;
use bollard::query_parameters::ListContainersOptionsBuilder;
use bollard::query_parameters::StartContainerOptionsBuilder;
use tokio::sync::watch::Receiver;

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
        let (_host, create) = combine(
            user_cfg,
            self.server_cfg.borrow().container_cfg.clone(),
            session,
        )?;

        // name the container so we can find it later
        let name = format!("user-{}-{}", session.owner, session.id);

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
        let host_addr = {
            let info = self
                .docker
                .inspect_container(
                    &created.id,
                    Some(InspectContainerOptionsBuilder::new().build()),
                )
                .await?;
            let host_port = info
                .network_settings
                .and_then(|ns| ns.ports)
                .and_then(|mut map| map.remove("7000/tcp"))
                .and_then(|v| v.and_then(|mut v| v.pop()))
                .and_then(|b| b.host_port)
                .unwrap_or_default();
            format!("127.0.0.1:{host_port}")
        };

        // spawn watchdogs:
        // TODO:

        let handle = ContainerHandle {
            id: created.id,
            name,
            host_addr,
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

    /// start an existing container (by name)
    pub async fn start_existing_container(&self, name: &str) -> Result<ContainerHandle> {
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
                }
                Err(e) => return Err(e.into()),
            }
        }

        // determine host address
        let host_addr = info
            .network_settings
            .and_then(|ns| ns.ports)
            .and_then(|mut map| map.remove("7000/tcp"))
            .and_then(|v| v.and_then(|mut v| v.pop()))
            .and_then(|b| b.host_port)
            .map(|hp| format!("127.0.0.1:{hp}"))
            .unwrap_or_default();

        Ok(ContainerHandle {
            id: info.id.unwrap_or_default(),
            name: name.to_string(),
            host_addr,
        })
    }
}
