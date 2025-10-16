use aperture_lib::messages::ServerToClient;

use crate::containers::config::ContainerConfig;

pub fn parse_user_container_template(
    template: &str,
) -> Result<ContainerConfig, ServerToClient> {
    match toml::from_str::<ContainerConfig>(template) {
        Ok(cc) => Ok(cc),
        Err(e) => Err(ServerToClient::Error {
            code: "CONFIG_ERROR".into(),
            message: format!("error parsing container template: {e:?}")
        })
    }
}
