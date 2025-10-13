use std::io::BufRead;
use std::io::BufReader;
use std::path::PathBuf;
use std::str::FromStr;

use anyhow::Result;
use aperture_lib::config::read_config_file;
use aperture_lib::config::Config;
use aperture_lib::messages::ClientToServer;
use aperture_lib::token::Token;
use client_lib::config::ClientConfig;
use client_lib::connection::ConnectionCommand;
use inquire::validator::ErrorMessage;
use inquire::validator::Validation;
use inquire::CustomType;
use tokio::sync::mpsc::UnboundedSender;
use tracing::log::info;

#[tokio::main]
async fn main() -> Result<()> {
    // set up logging
    tracing_subscriber::fmt()
        .with_max_level(tracing::Level::DEBUG)
        .init();

    println!("Starting CLI client...");

    let commands = [
        "specify config file",
        "run client",
        "available sessions",
        "create session",
        "attach session",
        "specify template",
        "exit",
    ];

    let mut config = ClientConfig::default();

    let mut send_channel = None;
    let mut template_path = None;

    loop {
        // inquire multiple choice (single select) from commands
        // let choice =
        //     inquire::Select::new("select a command:", commands.to_vec()).prompt()?;
        // read single line (number) directly since inquire doesn't work when printing
        // logs to stdout
        println!("select a command:");
        for (i, cmd) in commands.iter().enumerate() {
            println!("  {}) {}", i, cmd);
        }
        let mut buf = BufReader::new(std::io::stdin());
        let mut line = String::new();
        buf.read_line(&mut line)?;
        let choice: usize = match line.trim().parse() {
            Ok(num) if num < commands.len() => num,
            _ => {
                println!(
                    "invalid choice, please enter a number between 0 and {}",
                    commands.len() - 1
                );
                continue;
            }
        };

        match choice {
            0 => {
                // specify config file
                let file = match prompt_path("enter path to config file:") {
                    Ok(file) => file,
                    Err(e) => {
                        println!("error with file path input: {}", e);
                        continue;
                    }
                };
                println!("config file: {}", file.display());
                if !file.exists() {
                    println!("config file does not exist, creating default...");
                    if let Err(e) = std::fs::write(
                        &file,
                        Config::format_string(&ClientConfig::default())?,
                    ) {
                        println!("error creating default config file: {}", e);
                        continue;
                    }
                } else if !file.is_file() {
                    println!("config path is not a file");
                    continue;
                } else {
                    // read config file and update local config variable
                    match read_config_file::<ClientConfig>(&file) {
                        Ok(c) => {
                            config = c;
                            println!("config loaded successfully");
                        }
                        Err(e) => {
                            println!("error reading config file: {}", e);
                            continue;
                        }
                    }
                }
            }
            1 => {
                // run client
                send_channel = Some(connect_and_run(&config).await?);
            }
            2 => {
                // available sessions
                if let Some(sc) = &send_channel {
                    sc.send(ConnectionCommand::SendMessage(
                        ClientToServer::RequestSessions,
                    ))?;
                }
            }
            3 => {
                // create session
                if let Some(sc) = &send_channel {
                    sc.send(ConnectionCommand::SendMessage(ClientToServer::Create {
                        template: std::fs::read_to_string(template_path.as_ref().unwrap())
                            .unwrap(),
                        req_id: 1,
                    }))?;
                }
            }
            4 => {
                // get session id from user
                let session_id: u128 =
                    CustomType::new("enter session id to attach:").prompt()?;
                // attach session
                if let Some(sc) = &send_channel {
                    sc.send(ConnectionCommand::SendMessage(ClientToServer::Attach {
                        session_id: Token(session_id),
                        req_id: 2,
                    }))?;
                }
            }
            5 => {
                // specify template
                let file = match prompt_path("enter path to template file:") {
                    Ok(file) => file,
                    Err(e) => {
                        println!("error with file path input: {}", e);
                        continue;
                    }
                };
                println!("template file: {}", file.display());
                if !file.exists() {
                    println!("template file does not exist");
                    continue;
                } else if !file.is_file() {
                    println!("template path is not a file");
                    continue;
                } else {
                    template_path = Some(file);
                    println!("template path set successfully");
                }
            }

            6 => {
                println!("exiting...");
                break;
            }
            _ => {}
        }
    }

    Ok(())
}

async fn connect_and_run(
    config: &ClientConfig,
) -> Result<UnboundedSender<ConnectionCommand>> {
    // hardocded target url
    let target_url = config.full_url();
    info!("target URL: {}", target_url);

    // run the client connection state machine
    client_lib::connection::connect_and_run(&target_url).await
}

fn prompt_path(label: &str) -> Result<PathBuf> {
    let path: String = CustomType::new(label)
        .with_error_message("please enter a valid path")
        // Validate AFTER parsing into PathBuf
        .with_validator(|p: &String| match PathBuf::from_str(p) {
            Err(_) => Ok(Validation::Invalid(ErrorMessage::from("invalid path"))),
            Ok(_) => Ok(Validation::Valid),
        })
        .prompt()?;
    Ok(PathBuf::from_str(&path)?)
}
