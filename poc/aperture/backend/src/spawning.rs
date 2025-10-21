use std::future::Future;

pub trait Spawner: Send + Sync + 'static {
    fn spawn(&self, fut: impl Future<Output = ()> + Send + 'static);
}

#[derive(Clone)]
pub struct TauriSpawner;
impl Spawner for TauriSpawner {
    fn spawn(&self, fut: impl Future<Output = ()> + Send + 'static) {
        tauri::async_runtime::spawn(fut);
    }
}

#[derive(Clone)]
pub struct TokioSpawner;
impl Spawner for TokioSpawner {
    fn spawn(&self, fut: impl Future<Output = ()> + Send + 'static) {
        tokio::spawn(fut);
    }
}
