use std::sync::Arc;

use anyhow::Result;
use aperture_lib::container_cfg::UserContainerConfig;
use aperture_lib::container_cfg::combine;
use aperture_lib::session::SessionSummary;
use bollard::Docker;
use bollard::query_parameters::CreateContainerOptionsBuilder;
use bollard::query_parameters::InspectContainerOptionsBuilder;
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
}
