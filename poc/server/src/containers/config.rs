//! configuration for specifying how to spin up a container

use std::collections::HashMap;

use bollard::models::HostConfig;
use bollard::models::Mount;
use bollard::models::MountTypeEnum;
use bollard::models::PortBinding;
use bollard::models::RestartPolicy;
use bollard::models::RestartPolicyNameEnum;
use bollard::secret::ContainerCreateBody;
use serde::Deserialize;
use serde::Serialize;

use crate::config::ServerConfig;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ContainerConfig {
    pub image: String,
    pub env: HashMap<String, String>,
    pub labels: HashMap<String, String>,
    pub user: Option<String>,

    // TODO: move some of these to a server config

    // Networking
    pub expose_port: u16,             // 8080 (container port)
    pub network_mode: Option<String>, // "bridge" (default), custom net, "host" (linux)

    // Resources
    pub memory_bytes: Option<i64>, // e.g. 1_500_000_000
    pub vcpus: Option<f32>,        // e.g. 1.0 → nano_cpus=1_000_000_000
    pub pids_limit: Option<i64>,

    // FS & mounts
    pub read_only_root: bool,
    pub bind_mounts: Vec<(String, String, bool)>, // (host_path, container_path, rw)
    pub tmpfs: Vec<(String, String)>,             // (container_path, opts like "size=64m")

    // security
    pub cap_add: Vec<String>,
    pub cap_drop: Vec<String>,
    pub no_new_privs: bool,

    // lifecycle
    pub auto_remove: bool, // clean up on exit
    pub restart_on_failure: bool, /* daemon restarts on non-0 exit (if not
                            * AutoRemove) */
}

pub fn to_host_config(cc: &ContainerConfig) -> HostConfig {
    // Port bindings
    let port_bindings = {
        let mut m = HashMap::new();
        m.insert(
            format!("{}/tcp", cc.expose_port),
            Some(vec![PortBinding {
                host_ip: Some("127.0.0.1".into()),
                host_port: Some("0".into()), // ask Docker to choose a free port
            }]),
        );
        Some(m)
    };

    // mounts: bind + tmpfs
    let mut mounts: Vec<Mount> = vec![];
    for (host, cont, rw) in &cc.bind_mounts {
        mounts.push(Mount {
            target: Some(cont.clone()),
            source: Some(host.clone()),
            typ: Some(MountTypeEnum::BIND),
            read_only: Some(!*rw),
            ..Default::default()
        });
    }
    for (path, _opts) in &cc.tmpfs {
        mounts.push(Mount {
            target: Some(path.clone()),
            typ: Some(MountTypeEnum::TMPFS),
            tmpfs_options: None, // temp
            ..Default::default()
        });
    }

    // restart policy vs AutoRemove are mutually exclusive
    let restart_policy = if cc.auto_remove {
        None
    } else if cc.restart_on_failure {
        Some(RestartPolicy {
            name: Some(RestartPolicyNameEnum::ON_FAILURE),
            maximum_retry_count: Some(3),
        })
    } else {
        Some(RestartPolicy {
            name: Some(RestartPolicyNameEnum::NO),
            maximum_retry_count: None,
        })
    };

    // convert vCPUs -> nano_cpus
    let nano_cpus = cc.vcpus.map(|v| (v * 1_000_000_000f32) as i64);

    HostConfig {
        auto_remove: Some(cc.auto_remove),
        network_mode: cc.network_mode.clone(),
        port_bindings,
        mounts: if mounts.is_empty() {
            None
        } else {
            Some(mounts)
        },
        memory: cc.memory_bytes,
        nano_cpus,
        pids_limit: cc.pids_limit,
        security_opt: Some(if cc.no_new_privs {
            vec!["no-new-privileges".into()]
        } else {
            vec![]
        }),
        cap_add: if cc.cap_add.is_empty() {
            None
        } else {
            Some(cc.cap_add.clone())
        },
        cap_drop: if cc.cap_drop.is_empty() {
            None
        } else {
            Some(cc.cap_drop.clone())
        },
        restart_policy,
        ..Default::default()
    }
}

/// for ContainerCreateBody.exposed_ports: {"8080/tcp": {}}
pub fn expose_tcp(port: u16) -> HashMap<String, HashMap<(), ()>> {
    HashMap::from([(format!("{port}/tcp"), HashMap::new())])
}

/// for HostConfig.port_bindings: {"8080/tcp": [ {host_ip, host_port} ]}
pub fn publish_random_localhost(port: u16) -> HashMap<String, Option<Vec<PortBinding>>> {
    HashMap::from([(
        format!("{port}/tcp"),
        Some(vec![PortBinding {
            host_ip: Some("127.0.0.1".into()),
            host_port: Some("0".into()), // ask Docker to choose a free port
        }]),
    )])
}

pub fn to_container_create_body(
    cc: &ContainerConfig,
    sc: &ServerConfig,
) -> ContainerCreateBody {
    let env = if cc.env.is_empty() {
        None
    } else {
        Some(
            cc.env
                .iter()
                .map(|(k, v)| format!("{k}={v}"))
                .collect::<Vec<_>>(),
        )
    };

    let labels = if cc.labels.is_empty() {
        None
    } else {
        Some(cc.labels.clone())
    };

    let exposed_ports = Some(expose_tcp(cc.expose_port));

    ContainerCreateBody {
        image: Some(cc.image.clone()),
        cmd: Some(vec![sc.session_command.clone()]),
        env,
        labels,
        exposed_ports,
        working_dir: Some(sc.docker_dir.clone()),
        user: cc.user.clone(), // e.g. Some("1000:1000".into())
        tty: Some(false),
        open_stdin: Some(false),
        host_config: Some(to_host_config(cc)),
        ..Default::default()
    }
}
