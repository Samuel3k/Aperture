//! commands for interacting with the client-server connection

// template:
// #[tauri::command(async)]
// pub async fn cmd(state: State<'_, AppState>) -> Result<(), ()> {}

use std::path::PathBuf;

use aperture_lib::messages::ClientToServer;
use aperture_lib::token::ProjectId;
use aperture_lib::token::SessionId;
use aperture_lib::token::UserId;
use aperture_lib::DiscardResult;
use tauri::State;
use tracing::debug;

use crate::AppState;

#[tauri::command(async)]
pub async fn set_config_path(state: State<'_, AppState>, path: String) -> Result<(), ()> {
    debug!("updating config from: {}", path);
    state
        .core
        .set_config_from_path(&PathBuf::from(path))
        .await
        .okay();
    Ok(())
}

#[tauri::command(async)]
pub async fn connect(state: State<'_, AppState>) -> Result<String, ()> {
    let url = state.core.state.read().await.config.full_url();
    debug!("set url: {url:?}");
    state.core.set_server_url(url);
    Ok(state.core.connect().await)
}

#[tauri::command(async)]
pub async fn available_sessions(
    state: State<'_, AppState>,
    project: ProjectId,
) -> Result<(), ()> {
    state
        .core
        .send(ClientToServer::RequestSessions { project })
        .await;
    Ok(())
}

#[tauri::command(async)]
pub async fn fetch_users(state: State<'_, AppState>) -> Result<(), ()> {
    state.core.send(ClientToServer::RequestUsers).await;
    Ok(())
}

#[tauri::command(async)]
pub async fn auth(state: State<'_, AppState>) -> Result<(), ()> {
    state.core.auth().await;
    Ok(())
}

#[tauri::command(async)]
pub async fn create_session(
    state: State<'_, AppState>,
    name: String,
    template: String,
    project: ProjectId,
) -> Result<(), ()> {
    state.core.create_session(name, project, template).await;
    Ok(())
}

#[tauri::command(async)]
pub async fn delete_session(state: State<'_, AppState>, id: SessionId) -> Result<(), ()> {
    state
        .core
        .send(ClientToServer::DeleteSession { session_id: id })
        .await;
    Ok(())
}

#[tauri::command(async)]
pub async fn connect_to_session(
    state: State<'_, AppState>,
    id: SessionId,
) -> Result<(), ()> {
    state.core.request_session(id).await;
    Ok(())
}

#[tauri::command(async)]
pub async fn request_projects(state: State<'_, AppState>) -> Result<(), ()> {
    state.core.send(ClientToServer::RequestProjects).await;
    Ok(())
}

#[tauri::command(async)]
pub async fn create_project(
    state: State<'_, AppState>,
    name: String,
    members: Vec<UserId>,
) -> Result<(), ()> {
    state
        .core
        .send(ClientToServer::CreateProject { name, members })
        .await;
    Ok(())
}

#[tauri::command(async)]
pub async fn create_issue(
    state: State<'_, AppState>,
    in_project: ProjectId,
    title: String,
    desc: String,
    assigned: Vec<UserId>,
) -> Result<(), ()> {
    state
        .core
        .create_issue(in_project, title, desc, assigned)
        .await;
    Ok(())
}

#[tauri::command(async)]
pub async fn delete_project(state: State<'_, AppState>, name: ProjectId) -> Result<(), ()> {
    state
        .core
        .send(ClientToServer::DeleteProject { name })
        .await;
    Ok(())
}

#[tauri::command(async)]
pub async fn disconnect(state: State<'_, AppState>) -> Result<(), ()> {
    state.core.disconnect_server().await;
    Ok(())
}

#[tauri::command(async)]
pub async fn exit(state: State<'_, AppState>) -> Result<(), ()> {
    state.core.shutdown();
    Ok(())
}
