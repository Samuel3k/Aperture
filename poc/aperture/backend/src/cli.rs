//! a cli client for preliminary testing

use client_lib::core::Core;
use client_lib::spawning::TokioSpawner;

#[tokio::main]
async fn main() -> ! {
    // todo:
    // 1. instantiate Core
    let core = Core::new(TokioSpawner);
    // 2. read config files
    // 3. parse user command from stdin
    loop {}
}
