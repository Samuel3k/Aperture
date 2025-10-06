//! session handler logic

use aperture_lib::messages::ServerToClient;
use aperture_lib::session::SessionSummary;
use aperture_lib::token::IdempKey;
use aperture_lib::token::ProjectId;

pub async fn list_sessions_for_user(_user: &str) -> Vec<SessionSummary> {
    // no real sessions yet
    vec![]
}

pub async fn create_or_attach_stub(
    _user: &str,
    _project_ref: &ProjectId,
    _idemp: Option<IdempKey>,
) -> ServerToClient {
    ServerToClient::SessionReady {
        session_id: "sess-stub".into(),
        sat: "<placeholder>".into(),
        capabilities: vec![],
    }
}
