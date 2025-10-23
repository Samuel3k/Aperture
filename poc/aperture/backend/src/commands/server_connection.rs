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

/// attaches the client to the currently requested session
/// Ok -> string is the url of the session
/// Err -> just a text error, see core.session_attach
#[tauri::command(async)]
pub async fn attach(state: State<'_, AppState>) -> Result<String, String> {
    state.core.session_attach().await
}

#[tauri::command(async)]
pub async fn auth(state: State<'_, AppState>) -> Result<(), ()> {
    state.core.auth().await;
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
pub async fn detach_session(state: State<'_, AppState>) -> Result<(), ()> {
    state.core.detach_session().await;
    Ok(())
}

#[tauri::command(async)]
pub async fn exit(state: State<'_, AppState>) -> Result<(), ()> {
    state.core.shutdown();
    Ok(())
}
