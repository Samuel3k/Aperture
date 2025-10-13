use anyhow::Result;
use aperture_lib::session::SessionSummary;
use bollard::query_parameters::CreateContainerOptionsBuilder;
use bollard::query_parameters::InspectContainerOptionsBuilder;
use bollard::query_parameters::StartContainerOptionsBuilder;
use serde::Deserialize;
use serde::Serialize;

use crate::config::ServerConfig;
use crate::containers::ContainerHandle;
use crate::containers::DOCKER;
use crate::containers::config::ContainerConfig;
use crate::containers::config::to_container_create_body;

#[derive(Debug, Serialize, Deserialize)]
pub struct Orchestrator {
    pub running_containers: Vec<ContainerHandle>,
}

impl Orchestrator {
    pub fn boot() -> Self {
        // let docker = DOCKER.clone();

        Self {
            running_containers: vec![],
        }
    }

    pub async fn request_container(
        &self,
        cfg: &ContainerConfig,
        session: &SessionSummary,
        sc: &ServerConfig,
    ) -> Result<ContainerHandle> {
        let docker = DOCKER.clone();

        // name + labels so we can find the container later
        let name = format!("user-{}-{}", session.owner, session.session_id);
        let mut labels = cfg.labels.clone();
        labels.insert("manager".into(), "aperture".into());
        labels.insert("user_id".into(), session.owner.to_string());
        labels.insert("session_id".into(), session.session_id.to_string());

        let mut cc = cfg.clone();
        cc.labels = labels;

        // create internal config from the declarative configuration TODO: platform spec
        // that should match the image provided
        let container_cfg = to_container_create_body(&cc, sc);

        // create container!
        let created = docker
            .create_container(
                Some(CreateContainerOptionsBuilder::new().name(&name).build()),
                container_cfg,
            )
            .await?;

        // start the container
        docker
            .start_container(
                &created.id,
                Some(StartContainerOptionsBuilder::new().build()),
            )
            .await?;

        // discover the published host port
        let host_addr = {
            let p = cc.expose_port;
            let info = docker
                .inspect_container(
                    &created.id,
                    Some(InspectContainerOptionsBuilder::new().build()),
                )
                .await?;
            let host_port = info
                .network_settings
                .and_then(|ns| ns.ports)
                .and_then(|mut map| map.remove(&format!("{p}/tcp")))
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
