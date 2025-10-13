//! sending instructions to the connection task

pub enum ConnectionCommand {
    SendMessage(aperture_lib::messages::ClientToServer),
    Close,
}
