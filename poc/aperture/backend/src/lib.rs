use std::path::PathBuf;
use std::sync::Mutex;

use aperture_lib::config::Config;
use tauri::Manager;
use tauri::State;
use tracing::debug;

use crate::config_edit::ConfigEditSession;
use crate::state::AppState;

pub mod config;
pub mod config_edit;
pub mod connection;
pub mod state;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            app.manage(Mutex::new(AppState::default()));
            Ok(())
        })
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            create_default_config,
            open_config,
            save_config,
            discard_config,
            update_config_string,
            validate_config,
            commit_config,
            end_config_session
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[tauri::command]
fn create_default_config(config_path: PathBuf) -> Result<(), String> {
    use std::io::Write;
    let default_config = config::ClientConfig::default();
    let config_str = Config::format_string(&default_config).unwrap();

    let mut file = std::fs::File::create(config_path).map_err(|e| e.to_string())?;
    file.write_all(config_str.as_bytes()).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn open_config(
    state: State<'_, Mutex<AppState>>,
    config_path: PathBuf,
) -> Result<(), String> {
    let mut app_state = state.lock().unwrap();
    app_state.config_edit_session = match ConfigEditSession::new(config_path.clone()) {
        Ok(session) => Some(session),
        Err(e) => {
            debug!("Error opening config: {:?}", e);
            return Err(e.to_string());
        }
    };

    Ok(())
}

#[tauri::command]
fn save_config(state: State<'_, Mutex<AppState>>) -> Result<(), String> {
    let app_state = state.lock().unwrap();
    match &app_state.config_edit_session {
        Some(session) => {
            session.save().map_err(|e| e.to_string())?;
            Ok(())
        }
        None => Err("you're not editing anything".to_string()),
    }
}

#[tauri::command]
fn discard_config(state: State<'_, Mutex<AppState>>) -> Result<(), String> {
    let app_state = state.lock().unwrap();
    match &app_state.config_edit_session {
        Some(session) => {
            session.discard().map_err(|e| e.to_string())?;
            Ok(())
        }
        None => Err("you're not editing anything".to_string()),
    }
}

#[tauri::command]
fn update_config_string(
    state: State<'_, Mutex<AppState>>,
    new_string: String,
) -> Result<(), String> {
    let mut app_state = state.lock().unwrap();
    match &mut app_state.config_edit_session {
        Some(session) => {
            session.cur_string = new_string;
            Ok(())
        }
        None => Err("you're not editing anything".to_string()),
    }
}

#[tauri::command]
fn validate_config(state: State<'_, Mutex<AppState>>) -> Result<(), String> {
    let app_state = state.lock().unwrap();
    match &app_state.config_edit_session {
        Some(session) => {
            session.validate().map_err(|e| e.to_string())?;
            Ok(())
        }
        None => Err("you're not editing anything".to_string()),
    }
}

#[tauri::command]
fn commit_config(state: State<'_, Mutex<AppState>>) -> Result<(), String> {
    let mut app_state = state.lock().unwrap();
    match &mut app_state.config_edit_session {
        Some(session) => {
            session.commit().map_err(|e| e.to_string())?;
            Ok(())
        }
        None => Err("you're not editing anything".to_string()),
    }
}

#[tauri::command]
fn end_config_session(state: State<'_, Mutex<AppState>>) {
    let mut app_state = state.lock().unwrap();
    app_state.config_edit_session = None;
}
