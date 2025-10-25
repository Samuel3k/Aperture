//! commands for interacting with the client-server connection

// template:
// #[tauri::command(async)]
// pub async fn cmd(state: State<'_, AppState>) -> Result<(), ()> {}

use aperture_lib::token::ProjectId;
use aperture_lib::token::SessionId;
use aperture_lib::token::UserId;
use tauri::State;

use crate::AppState;

#[tauri::command(async)]
pub async fn connect(state: State<'_, AppState>) -> Result<String, ()> {
    Ok(state.core.connect().await)
}

#[tauri::command(async)]
pub async fn available_sessions(state: State<'_, AppState>) -> Result<(), ()> {
    state.core.available_sessions().await;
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
    project: Option<String>
) -> Result<(), ()> {
    state.core.create_session(name, project, template).await;
    Ok(())
}

#[tauri::command(async)]
pub async fn delete_session(state: State<'_, AppState>, id: SessionId) -> Result<(), ()> {
    state.core.delete_session(id).await;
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
    state.core.request_projects().await;
    Ok(())
}

#[tauri::command(async)]
pub async fn create_project(
    state: State<'_, AppState>,
    name: String,
    members: Vec<UserId>,
) -> Result<(), ()> {
    state.core.create_project(name, members).await;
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
pub async fn exit(state: State<'_, AppState>) -> Result<(), ()> {
    state.core.shutdown();
    Ok(())
}
