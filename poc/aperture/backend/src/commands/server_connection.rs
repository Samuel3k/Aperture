//! commands for interacting with the client-server connection

// template:
// #[tauri::command(async)]
// pub async fn cmd(state: State<'_, AppState>) -> Result<(), ()> {}

use aperture_lib::token::SessionId;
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
    template: String
) -> Result<(), ()> {
    state.core.create_session(name, template).await;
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
pub async fn exit(state: State<'_, AppState>) -> Result<(), ()> {
    state.core.shutdown();
    Ok(())
}
