//! tauri bindings for communicating with hte session

// template:
// #[tauri::command(async)]
// pub async fn cmd(state: State<'_, AppState>) -> Result<(), ()> {}

use aperture_lib::session::ClientToSession;
use aperture_lib::session::SessionToClient;
use tauri::State;

use crate::AppState;

/// attaches the client to the currently requested session
/// Ok -> string is the url of the session
/// Err -> just a text error, see core.session_attach
#[tauri::command(async)]
pub async fn attach(state: State<'_, AppState>) -> Result<String, String> {
    state.core.session_attach().await
}

#[tauri::command(async)]
pub async fn detach(state: State<'_, AppState>) -> Result<(), ()> {
    state.core.detach_session().await;
    Ok(())
}

#[tauri::command(async)]
pub async fn lsp_definition(
    state: State<'_, AppState>,
    var_name: String,
    path: String,
) -> Result<SessionToClient, String> {
    let seq = state.core.seq.next();
    let msg = ClientToSession::LspDefinitionRequest {
        seq,
        is_virtual_file: false,
        var_name,
        path,
    };
    let chr = state
        .core
        .session_request(seq, msg)
        .await
        .map_err(|e| e.to_string())?;
    chr.await
        .map_err(|e| e.to_string())?
        .map_err(|e| e.to_string())
}

#[tauri::command(async)]
pub async fn execute_command(
    state: State<'_, AppState>,
    command: String,
) -> Result<(), ()> {
    let seq = state.core.seq.next();
    state
        .core
        .execute_command(seq, command)
        .await;
    Ok(())

}
