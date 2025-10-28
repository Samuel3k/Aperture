//! tauri bindings for communicating with hte session

// template:
// #[tauri::command(async)]
// pub async fn cmd(state: State<'_, AppState>) -> Result<(), ()> {}

use std::sync::Arc;

use aperture_lib::session::ClientToSession;
use aperture_lib::session::SessionToClient;
use aperture_lib::token::ClientId;
use aperture_lib::token::SerialId;
use tauri::State;

use crate::core::Core;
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
    send_await(
        &state.core,
        seq,
        ClientToSession::LspDefinitionRequest {
            seq,
            is_virtual_file: false,
            var_name,
            path,
        },
    )
    .await
}

#[tauri::command(async)]
pub async fn file_add(
    state: State<'_, AppState>,
    path: String,
    offset: i32,
    content: String,
) -> Result<SessionToClient, String> {
    let seq = state.core.seq.next();
    send_await(
        &state.core,
        seq,
        ClientToSession::FileAdd {
            path,
            seq,
            offset,
            content,
            client_id: state.core.state.read().await.client_id,
        },
    )
    .await
}

#[tauri::command(async)]
pub async fn file_remove(
    state: State<'_, AppState>,
    path: String,
    start_offset: i32,
    end_offset: i32,
) -> Result<SessionToClient, String> {
    let seq = state.core.seq.next();
    send_await(
        &state.core,
        seq,
        ClientToSession::FileRemove {
            path,
            seq,
            start_offset,
            end_offset,
            client_id: state.core.state.read().await.client_id,
        },
    )
    .await
}

#[tauri::command(async)]
pub async fn folder_create(
    state: State<'_, AppState>,
    path: String,
) -> Result<SessionToClient, String> {
    let seq = state.core.seq.next();
    send_await(&state.core, seq, ClientToSession::CreateDir { seq, path }).await
}

#[tauri::command(async)]
pub async fn file_create(
    state: State<'_, AppState>,
    path: String,
    init_content: String,
) -> Result<SessionToClient, String> {
    let seq = state.core.seq.next();
    send_await(
        &state.core,
        seq,
        ClientToSession::FileCreate {
            path,
            seq,
            init_content,
            is_virtual: false,
        },
    )
    .await
}

#[tauri::command(async)]
pub async fn file_delete(
    state: State<'_, AppState>,
    path: String,
) -> Result<SessionToClient, String> {
    let seq = state.core.seq.next();
    send_await(&state.core, seq, ClientToSession::FileDelete { seq, path }).await
}

#[tauri::command(async)]
pub async fn file_open(
    state: State<'_, AppState>,
    path: String,
) -> Result<SessionToClient, String> {
    let seq = state.core.seq.next();
    send_await(&state.core, seq, ClientToSession::FileOpen { path, seq }).await
}

#[tauri::command(async)]
pub async fn file_close(
    state: State<'_, AppState>,
    path: String,
) -> Result<SessionToClient, String> {
    let seq = state.core.seq.next();
    send_await(&state.core, seq, ClientToSession::FileClose { path, seq }).await
}

#[tauri::command(async)]
pub async fn file_sync(
    state: State<'_, AppState>,
    path: String,
) -> Result<SessionToClient, String> {
    let seq = state.core.seq.next();
    send_await(&state.core, seq, ClientToSession::FileSync { path, seq }).await
}

#[tauri::command(async)]
pub async fn fs_sync(state: State<'_, AppState>) -> Result<SessionToClient, String> {
    let seq = state.core.seq.next();
    send_await(&state.core, seq, ClientToSession::FsSync { seq }).await
}

/// helper
async fn send_await(
    core: &Arc<Core>,
    seq: SerialId,
    msg: ClientToSession,
) -> Result<SessionToClient, String> {
    let chr = core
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
    state.core.execute_command(seq, command).await;
    Ok(())
}
