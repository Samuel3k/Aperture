use std::path::PathBuf;
use std::str::FromStr;

use anyhow::Result;
use aperture_lib::config::read_config_file;
use aperture_lib::config::Config;
use client_lib::config::ClientConfig;
use inquire::validator::ErrorMessage;
use inquire::validator::Validation;
use inquire::CustomType;
use tracing::log::info;

#[tokio::main]
async fn main() -> Result<()> {
    // set up logging
    tracing_subscriber::fmt()
        .with_max_level(tracing::Level::INFO)
        .init();

    println!("Starting CLI client...");

    let commands = ["specify config file", "run client", "exit"];

    let mut config = ClientConfig::default();

    loop {
        // inquire multiple choice (single select) from commands
        let choice =
            inquire::Select::new("select a command:", commands.to_vec()).prompt()?;

        let ans = commands
            .iter()
            .position(|&r| r == choice)
            .unwrap_or(usize::MAX);

        match ans {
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
                connect_and_run(&config).await?;
            }
            2 => {
                println!("exiting...");
                break;
            }
            _ => {}
        }
    }

    Ok(())
}

async fn connect_and_run(config: &ClientConfig) -> Result<()> {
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
        .with_validator(|p: &String| match PathBuf::from_str(&p) {
            Err(_) => return Ok(Validation::Invalid(ErrorMessage::from("invalid path"))),
            Ok(_) => Ok(Validation::Valid),
        })
        .prompt()?;
    Ok(PathBuf::from_str(&path)?)
}
