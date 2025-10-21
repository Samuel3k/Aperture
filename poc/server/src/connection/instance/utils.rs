use aperture_lib::container_cfg::UserContainerConfig;
use aperture_lib::messages::ServerToClient;

pub fn parse_user_container_template(
    template: &str,
) -> Result<UserContainerConfig, ServerToClient> {
    match toml::from_str::<UserContainerConfig>(template) {
        Ok(cc) => Ok(cc),
        Err(e) => Err(ServerToClient::Error {
            code: "CONFIG_ERROR".into(),
            message: format!("error parsing container template: {e:?}"),
        }),
    }
}
