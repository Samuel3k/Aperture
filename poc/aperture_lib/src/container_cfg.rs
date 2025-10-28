use std::collections::HashMap;
use std::path::PathBuf;

use anyhow::bail;
use bollard::secret::ContainerCreateBody;
use bollard::secret::HostConfig;
use bollard::secret::PortBinding;
use bollard::secret::RestartPolicy;
use serde::Deserialize;
use serde::Serialize;
use tracing::error;
use tracing::warn;

use crate::config::AbstractConfig;
use crate::session::SessionSummary;
use crate::token::AuthToken;
use crate::token::UserId;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct UserContainerConfig {
    /// allow the user to choose from a predefined list of images,
    /// which must include
    /// - a JRE
    /// - the session jar
    /// - and any tools they want, such as git, language servers, etc
    #[serde(default)]
    pub image: String,

    /// the user can configure *some* environment variables,
    /// from a whitelist stored on the server
    /// (and ideally documented)
    #[serde(default)]
    pub env: HashMap<String, String>,

    /// the server sets a hard cap on memory/container,
    /// but if the user wants to set a lower value,
    /// they should be able to.
    ///
    /// limit is set in **bytes**
    #[serde(default)]
    pub memory: Option<usize>,

    /// just like memory,
    /// user can set a limit lower than that of the server
    ///
    /// limit is in nano-cpus,
    /// i.e. cores * 10^-9
    #[serde(default)]
    pub cpus: Option<usize>,

    /// same as memory/cpu,
    /// set a cap on number of process ids.
    ///
    /// 0 or -1 implies unlimited, None to keep default
    #[serde(default)]
    pub max_pids: Option<usize>,

    /// other users that can access this session
    #[serde(default)]
    pub allowlist: Vec<UserId>, /* in the future, the user should be able to mount files
                                 * from the server onto
                                 * the container fs.
                                 *
                                 * this can be used, for example, to let the users share
                                 * files
                                 * with other users, or use the same files across
                                 * multiple sessions
                                 * (for example one session in a linux container and
                                 * another in a
                                 * windows container, for testing)
                                 *
                                 * to implement this we will need access control lists
                                 * on the server side,
                                 * to check who can mount which directories,
                                 * and prevent someone from mounting /etc/passwd to
                                 * their container
                                 * for example. */
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct ServerContainerConfig {
    /// available images the user can choose from
    pub images: Vec<String>,

    pub max_memory: usize,
    /// total memory limit (mem + swap) in bytes,
    /// set to -1 to enable infinite swap
    #[serde(default)]
    pub max_mem_swap: Option<i64>,
    pub max_cpus: usize,
    pub max_pids: usize,

    /// Network mode to use for this container.
    /// Supported standard values are:
    /// - `bridge`,
    /// - `host`,
    /// - `none`, and
    /// - `container:<name|id>`.
    ///
    /// Any other value is taken as a custom network's name
    /// to which this container should connect to.
    #[serde(default)]
    pub network_mode: Option<String>,

    /// port bindings in the format
    /// (port, protocol),
    /// e.g. (80, tcp)
    ///
    /// protocols as documented by bollard:
    /// - tcp
    /// - udp
    /// - sctp
    #[serde(default)]
    pub port_binding: Vec<(u16, String)>,

    #[serde(default)]
    pub restart_policy: Option<RestartPolicy>,

    /// the working directory to run commands in
    #[serde(default)]
    pub workdir: Option<PathBuf>,

    /// environment variables the user is allowed to set
    #[serde(default)]
    pub allowed_env_keys: Vec<String>,

    /// commands to be run on container start
    #[serde(default)]
    pub startup_cmd: Vec<String>,
    // future features:
    // - available tools -> potentially also how to install them?
    // - healthcheck [`bollard_stubs::models::HealthConfig`]
}

impl AbstractConfig for UserContainerConfig {}
impl AbstractConfig for ServerContainerConfig {}

pub fn combine(
    user_cfg: UserContainerConfig,
    server_cfg: ServerContainerConfig,
    session: &SessionSummary,
    sat: AuthToken,
) -> anyhow::Result<(HostConfig, ContainerCreateBody)> {
    let memory = sortofmax(user_cfg.memory, server_cfg.max_memory);
    let nano_cpus = sortofmax(user_cfg.cpus, server_cfg.max_cpus);
    let pids_limit = sortofmax(user_cfg.max_pids, server_cfg.max_pids);

    let memory_swap = match (server_cfg.max_mem_swap, memory) {
        (Some(-1), _) => Some(-1),
        (Some(a), Some(b)) => Some(a.max(b)),
        (None, _) => None,
        _ => unreachable!(),
    };

    let mut map = HashMap::new();
    expose_port(&mut map, 8080, "tcp");
    expose_port(&mut map, 7000, "tcp");
    for (po, pr) in server_cfg.port_binding {
        if po != 7000 {
            expose_port(&mut map, po, &pr);
        } else {
            warn!("port 7000 is reserved for aperture healthcheck");
        }
    }
    let exposed_ports = Some(map);

    let mut port_bindings: HashMap<String, Option<Vec<PortBinding>>> = HashMap::new();
    // port_bindings.insert(
    //     "7000/tcp".into(),
    //     Some(vec![PortBinding {
    //         host_ip: Some("127.0.0.1".into()),
    //         host_port: Some(String::new()), // empty string => random host port
    //     }]),
    // );
    port_bindings.insert(
        "8080/tcp".into(),
        Some(vec![PortBinding {
            host_ip: Some("127.0.0.1".into()),
            host_port: Some(String::new()), // empty string => random host port
        }]),
    );

    let image = if server_cfg.images.contains(&user_cfg.image) {
        Some(user_cfg.image)
    } else {
        error!("user image {} not available", user_cfg.image);
        error!("available images: {:?}", server_cfg.images);
        bail!(
            "image {} is not available. available images are: {:?}",
            user_cfg.image,
            server_cfg.images
        );
    };

    let env = Some(
        user_cfg
            .env
            .into_iter()
            .filter(|(x, _)| server_cfg.allowed_env_keys.contains(x))
            .map(|(x, y)| format!("{x}={y}"))
            .chain([
                format!("SESSION_SAT={sat}"),
                "JAVA_TOOL_OPTIONS=-XX:+UseContainerSupport".into(),
            ])
            .collect(),
    );

    let cmd = Some(server_cfg.startup_cmd);

    let labels = Some(HashMap::from([
        ("aperture.session_id".into(), session.id.to_string()),
        ("aperture.managed".into(), "true".into()),
        ("manager".into(), "aperture".into()),
        ("user_id".into(), session.owner.to_string()),
    ]));

    let mounts = Some(vec![bollard::models::Mount {
        target: Some("/home/runner/workspace".into()),
        source: Some(format!(
            "{}/containers/{}/{}",
            std::env::var("HOME").unwrap_or("/tmp/aperture".into()),
            session.project,
            session.name
        )),
        typ: Some(bollard::models::MountTypeEnum::BIND),
        read_only: Some(false),
        ..Default::default()
    }]);

    let host = HostConfig {
        memory,
        nano_cpus,
        pids_limit,
        memory_swap,
        network_mode: server_cfg.network_mode,
        restart_policy: server_cfg.restart_policy,
        init: Some(true),
        privileged: Some(false),
        readonly_rootfs: Some(true),
        security_opt: Some(vec!["no-new-privileges".into()]),
        cap_drop: Some(vec!["ALL".into()]),
        tmpfs: Some(HashMap::from([(
            "/tmp".into(),
            "rw,noexec,nosuid,size=256m".into(),
        )])),
        shm_size: Some(256 * 1024 * 1024),
        mounts,
        publish_all_ports: Some(true),
        port_bindings: Some(port_bindings),
        ..Default::default()
    };

    let create = ContainerCreateBody {
        image,
        working_dir: server_cfg.workdir.map(|x| x.to_string_lossy().to_string()),
        stop_signal: Some("SIGTERM".into()),
        stop_timeout: Some(5),
        host_config: Some(host.clone()),
        labels,
        exposed_ports,
        cmd,
        env,
        ..Default::default()
    };

    Ok((host, create))
}

fn sortofmax(u: Option<usize>, s: usize) -> Option<i64> {
    Some(
        u.map(|x| if x == 0 { s } else { x.min(s) } as i64)
            .unwrap_or(s as i64),
    )
}

fn expose_port(map: &mut HashMap<String, HashMap<(), ()>>, port: u16, proto: &str) {
    map.insert(format!("{port}/{proto}"), HashMap::new());
}
