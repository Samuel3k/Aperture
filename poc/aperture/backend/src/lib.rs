use std::sync::Arc;

use aperture_lib::DiscardResult;
use tauri::Emitter;
use tauri::Manager;

#[allow(unused_imports)]
use crate::commands::*;
use crate::core::Core;
use crate::core::Event;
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
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_log::Builder::new().build())
        .setup(move |app| {
            let core = Core::new(TauriSpawner);
            let mut rx = core.subscribe();
            let app_handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                while let Ok(ev) = rx.recv().await {
                    match ev {
                        Event::Debug(t) => {
                            app_handle.emit("debug", t).okay();
                        }
                        Event::Error(t) => {
                            app_handle.emit("error", t).okay();
                        }
                        _ => {}
                    }
                }
            });
            app.manage(AppState { core });
            Ok(())
        })
        // .on_window_event(|e| {
        //     if let tauri::WindowEvent::CloseRequested { .. } = e.event() {
        //         if let Some(state) = e.window().::<AppState>() {
        //             state.core.shutdown();
        //         }
        //     }
        // })
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            commands::create_default_config,
            commands::open_config,
            commands::update_config_string,
            commands::validate_config,
            commands::commit_config,
            commands::end_config_session
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
