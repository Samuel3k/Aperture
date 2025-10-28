use std::path::PathBuf;

use aperture_lib::config::Config;
use tauri::State;
use tokio::io::AsyncWriteExt;
use tracing::debug;

use crate::config::ClientConfig;
use crate::core::config_edit::ConfigEditSession;
use crate::AppState;

#[tauri::command(async)]
pub async fn detected_config(state: State<'_, AppState>) -> Result<String, ()> {
    state
        .core
        .state
        .read()
        .await
        .config_path
        .as_ref()
        .map(|p| p.display().to_string())
        .ok_or(())
}

#[tauri::command(async)]
pub async fn create_default_config(config_path: PathBuf) -> Result<(), String> {
    let default_config = ClientConfig::default();
    let config_str = Config::format_string(&default_config).unwrap();

    let mut file = tokio::fs::File::create(config_path)
        .await
        .map_err(|e| e.to_string())?;
    file.write_all(config_str.as_bytes())
        .await
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command(async)]
pub async fn open_config(
    state: State<'_, AppState>,
    config_path: String,
) -> Result<String, String> {
    let mut edit_state = state.core.state.write().await;
    edit_state.config_edit_session =
        match ConfigEditSession::new(config_path.clone().into()) {
            Ok(session) => Some(session),
            Err(e) => {
                debug!("Error opening config: {:?}", e);
                return Err(e.to_string());
            }
        };

    Ok(edit_state
        .config_edit_session
        .as_ref()
        .unwrap()
        .cur_string
        .clone())
}

#[tauri::command(async)]
pub async fn update_config_string(
    state: State<'_, AppState>,
    new_string: String,
) -> Result<(), String> {
    let mut edit_state = state.core.state.write().await;
    match &mut edit_state.config_edit_session {
        Some(session) => {
            session.cur_string = new_string;
            Ok(())
        }
        None => Err("you're not editing anything".to_string()),
    }
}

#[tauri::command(async)]
pub async fn validate_config(state: State<'_, AppState>) -> Result<(), String> {
    let edit_state = state.core.state.read().await;
    match &edit_state.config_edit_session {
        Some(session) => {
            session.validate().map_err(|e| e.to_string())?;
            Ok(())
        }
        None => Err("you're not editing anything".to_string()),
    }
}

#[tauri::command(async)]
pub async fn commit_config(state: State<'_, AppState>) -> Result<(), String> {
    let mut edit_state = state.core.state.write().await;
    if edit_state.config_edit_session.is_some() {
        let (new_conf, at_path) = edit_state
            .config_edit_session
            .as_mut()
            .unwrap()
            .commit()
            .map_err(|e| e.to_string())?;
        edit_state.config = new_conf;
        edit_state.config_path = Some(at_path);
        let url = edit_state.config.full_url();
        state.core.set_server_url(url);
        Ok(())
    } else {
        Err("you're not editing anything".to_string())
    }
}

#[tauri::command(async)]
pub async fn end_config_session(state: State<'_, AppState>) -> Result<(), ()> {
    let mut edit_state = state.core.state.write().await;
    edit_state.config_edit_session = None;
    Ok(())
}
