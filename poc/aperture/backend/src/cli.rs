use anyhow::Result;
use tracing::log::info;

#[tokio::main]
async fn main() -> Result<()> {
    // set up logging
    tracing_subscriber::fmt()
        .with_max_level(tracing::Level::TRACE)
        .init();

    println!("Starting CLI client...");

    // hardocded target url
    let target_url = "ws://127.0.0.1:8080/ws";
    info!("Target URL: {}", target_url);

    // run the client connection state machine
    client_lib::connection::connect_and_run(target_url).await?;

    Ok(())
}
