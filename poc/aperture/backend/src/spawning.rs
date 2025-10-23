use std::future::Future;

pub trait Spawner: Send + Sync + 'static {
    fn spawn(&self, fut: impl Future<Output = ()> + Send + 'static);
}

#[derive(Copy, Clone)]
pub struct TauriSpawner;
impl Spawner for TauriSpawner {
    fn spawn(&self, fut: impl Future<Output = ()> + Send + 'static) {
        tauri::async_runtime::spawn(fut);
    }
}

#[derive(Copy, Clone)]
pub struct TokioSpawner;
impl Spawner for TokioSpawner {
    fn spawn(&self, fut: impl Future<Output = ()> + Send + 'static) {
        tokio::spawn(fut);
    }
}

#[derive(Copy, Clone)]
pub enum SpawnerObj {
    Tok(TokioSpawner),
    Tau(TauriSpawner),
}

impl SpawnerObj {
    pub fn spawn(&self, fut: impl Future<Output = ()> + Send + 'static) {
        match self {
            Self::Tok(x) => x.spawn(fut),
            Self::Tau(x) => x.spawn(fut),
        }
    }
}
