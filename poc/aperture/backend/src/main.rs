// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    if let Ok(mode) = std::env::var("VITE_APP_MODE") {
        if mode == "test" {
            // Print a colored message to the terminal.
            println!(
                "\n\x1b[33;1m--- Tauri application is running in TEST MODE ---\x1b[0m\n"
            );
            println!(
                "\n\x1b[33;1m--- All Tauri calls will resolve successfully. ---\x1b[0m\n"
            );
        }
    }

    client_lib::run()
}
