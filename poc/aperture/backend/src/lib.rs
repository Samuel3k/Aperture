use std::sync::Arc;

use aperture_lib::DiscardResult;
use tauri::Emitter;
use tauri::Manager;
use tracing::error;

#[allow(unused_imports)]
use crate::commands::*;
use crate::core::Core;
use crate::core::Event;
use crate::spawning::SpawnerObj;
use crate::spawning::TauriSpawner;

pub mod commands;
pub mod config;
pub mod core;
pub mod spawning;

#[derive(Clone)]
pub struct AppState {
    core: Arc<Core>,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_log::Builder::new().build())
        .setup(move |app| {
            let core = Core::new(SpawnerObj::Tau(TauriSpawner));
            let mut rx = core.subscribe();
            let app_handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                while let Ok(ev) = rx.recv().await {
                    match ev {
                        Event::Debug(t) => {
                            app_handle.emit("debug", t).okay();
                        }
                        Event::Error(c, m) => {
                            app_handle.emit("error", format!("{c}:{m}")).okay();
                        }
                        Event::AvailableSessions(sessions) => {
                            let res = catastrophic_unwrap(serde_json::to_string(&sessions));
                            app_handle.emit("sessions", res).okay();
                        }
                        Event::TerminalOut(c) => {
                            app_handle.emit("terminalout", c).okay();
                        }
                        Event::AvailableProjects(projects) => {
                            let res = catastrophic_unwrap(serde_json::to_string(&projects));
                            app_handle.emit("projects", res).okay();
                        }
                        Event::FsUpdate(tree) => {
                            let res = catastrophic_unwrap(serde_json::to_string(&tree));
                            app_handle.emit("update_filesystem", res).okay();
                        }
                        Event::FileAdd(path, offset, content) => {
                            let update = serde_json::json!({
                                "type": "add",
                                "path": path,
                                "offset": offset,
                                "content": content,
                            });
                            let Ok(update_str) = serde_json::to_string(&update) else {
                                error!("catastrophic serde error: file update isnt serialiseable???");
                                std::process::exit(6942);
                            };
                            app_handle.emit("update_file", update_str).okay();
                        }
                        Event::FileRemove(path, start_offset, end_offset) => {
                            let update = serde_json::json!({
                                "type": "remove",
                                "path": path,
                                "startOffset": start_offset,
                                "endOffset": end_offset,
                            });
                            let Ok(update_str) = serde_json::to_string(&update) else {
                                error!("catastrophic serde error: file update isnt serialiseable???");
                                std::process::exit(6942);
                            };
                            app_handle.emit("update_file", update_str).okay();
                        }
                        _ => {}
                    }
                }
            });
            app.manage(AppState { core });
            Ok(())
        })
        .on_window_event(|w, e| {
            if let tauri::WindowEvent::CloseRequested { .. } = e {
                w.state::<AppState>().core.shutdown();
            }
        })
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            commands::config::detected_config,
            commands::config::create_default_config,
            commands::config::open_config,
            commands::config::update_config_string,
            commands::config::validate_config,
            commands::config::commit_config,
            commands::config::end_config_session,
            commands::server_connection::connect,
            commands::server_connection::available_sessions,
            commands::server_connection::auth,
            commands::server_connection::connect_to_session,
            commands::server_connection::delete_session,
            commands::server_connection::create_project,
            commands::server_connection::create_issue,
            commands::server_connection::request_projects,
            commands::server_connection::delete_project,
            commands::server_connection::exit,
            commands::session_connection::attach,
            commands::session_connection::detach,
            commands::session_connection::execute_command,
            commands::session_connection::folder_create,
            commands::session_connection::file_create,
            commands::session_connection::file_delete,
            commands::session_connection::file_open,
            commands::session_connection::file_close,
            commands::session_connection::file_sync,
            commands::session_connection::lsp_definition,
            commands::session_connection::file_add,
            commands::session_connection::file_remove,
            commands::session_connection::fs_sync,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

/// some errors are worse than others
///
/// this will probably never fail,
/// but if it does,
/// we *have* to know so we can debug it!
fn catastrophic_unwrap<T, E: std::fmt::Debug>(res: Result<T, E>) -> T {
    match res {
        Ok(t) => t,
        Err(e) => {
            error!("catastrophic serde error: {e:?}");
            std::process::exit(6942);
        }
    }
}
