//! commands for interacting with the client-server connection

// template:
// #[tauri::command(async)]
// pub async fn cmd(state: State<'_, AppState>) -> Result<(), ()> {}

use tauri::State;

use crate::AppState;

#[tauri::command(async)]
pub async fn connect(state: State<'_, AppState>) -> Result<String, ()> {
    Ok(state.core.connect().await)
}
