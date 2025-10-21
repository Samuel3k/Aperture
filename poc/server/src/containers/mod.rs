//! ...

pub mod orchestrator;

#[derive(Debug)]
pub struct ContainerHandle {
    pub id: String,
    pub name: String,
    pub host_addr: String,
}
