//! a cli client for preliminary testing

use std::path::PathBuf;
use std::str::FromStr;
use std::time::Duration;

use anyhow::Result;
use aperture_lib::messages::ClientToServer;
use aperture_lib::token::SessionId;
use aperture_lib::token::Token;
use client_lib::core::Core;
use client_lib::core::Event;
use client_lib::spawning::SpawnerObj;
use client_lib::spawning::TokioSpawner;
use tokio::io::stdin;
use tokio::io::AsyncBufReadExt;
use tokio::io::BufReader;
use tokio::sync::broadcast::Receiver;
use tokio::time::sleep;
use tracing::debug;
use tracing::error;
use tracing::info;
use tracing::warn;

enum Command {
    Connect,
    Auth,
    Sessions,
    Create(PathBuf),
    ConnectToSession(SessionId),
    Attach,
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
    let core = Core::new(SpawnerObj::Tok(TokioSpawner));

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
            Command::Auth => {
                info!("authenticating");
                core.auth().await;
            }
            Command::Create(f) => {
                if !f.is_file() {
                    error!("{} is not a file", f.display());
                    continue;
                }
                let Ok(template) = std::fs::read_to_string(&f) else {
                    error!("error reading file");
                    continue;
                };

                info!("creating session");
                core.create_session("your_mom".into(), "bourdelo".into(), template)
                    .await;
            }
            Command::ConnectToSession(sesh) => {
                info!("attaching to {sesh}");
                core.request_session(sesh).await;
            }
            Command::Sessions => {
                core.send(ClientToServer::RequestSessions {
                    project: "your_mom".into(),
                })
                .await;
            }
            Command::Attach => {
                debug!("{:?}", core.session_attach().await);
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
    } else if from.starts_with("auth") {
        Command::Auth
    } else if from.starts_with("create") {
        let Some((_, s)) = from.split_once(" ") else {
            return Command::Unknown;
        };
        Command::Create(PathBuf::from_str(s).unwrap())
    } else if from.starts_with("sessions") {
        Command::Sessions
    } else if from.starts_with("sconnect") {
        let Some((_, s)) = from.split_once(" ") else {
            return Command::Unknown;
        };
        Command::ConnectToSession(Token::try_from(s).unwrap())
    } else if from.starts_with("attach") {
        // let Some((_, s)) = from.split_once(" ") else {
        //     return Command::Unknown;
        // };
        Command::Attach
        //Token::try_from(s).unwrap())
        // let Some((sesh, sat)) =
        // from.trim_start_matches("attach").split_once(" ") else {
        //     return Command::Unknown;
        // };
        //
        // debug!("parsing sesh={sesh:?} sat={sat:?}");
        // Command::Attach(
        //     Token::try_from(sesh).unwrap(),
        //     Token::try_from(sat).unwrap(),
        // )
    } else {
        Command::Unknown
    }
}

async fn print_events(mut recv: Receiver<Event>) {
    while let Ok(e) = recv.recv().await {
        info!("frontend event: {e:?}");
    }
}
