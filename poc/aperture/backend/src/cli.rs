//! a cli client for preliminary testing

use std::time::Duration;

use anyhow::Result;
use client_lib::core::Core;
use client_lib::core::Event;
use client_lib::spawning::TokioSpawner;
use tokio::io::stdin;
use tokio::io::AsyncBufReadExt;
use tokio::io::BufReader;
use tokio::sync::broadcast::Receiver;
use tokio::time::sleep;
use tracing::info;
use tracing::warn;

enum Command {
    Connect,
    Exit,
    Unknown,
}

#[tokio::main]
async fn main() -> Result<()> {
    // Initialize tracing subscriber for logging
    tracing_subscriber::fmt()
        .with_max_level(tracing::Level::DEBUG)
        .without_time()
        .init();

    // 1. instantiate Core
    let core = Core::new(TokioSpawner);

    tokio::spawn(print_events(core.subscribe()));

    // 2. read config files
    // todo
    // 3. parse user command from stdin
    let mut reader = BufReader::new(stdin()).lines();
    while let Some(line) = reader.next_line().await.expect("could not read line") {
        match read_command(&line) {
            Command::Connect => {
                info!("connecting... {}", core.connect().await);
            }
            Command::Exit => {
                core.shutdown();
                sleep(Duration::from_millis(500)).await;
                return Ok(());
            }
            Command::Unknown => {
                warn!("unknwon command {line:?}");
            }
        }
    }

    Ok(())
}

fn read_command(from: &str) -> Command {
    if from.starts_with("connect") {
        Command::Connect
    } else if from.starts_with("exit") || from.starts_with("quit") {
        Command::Exit
    } else {
        Command::Unknown
    }
}

async fn print_events(mut recv: Receiver<Event>) {
    while let Ok(e) = recv.recv().await {
        info!("frontend event: {e:?}");
    }
}
