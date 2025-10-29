use anyhow::Result;
use aperture_lib::connection::ConnectionState;
use aperture_lib::messages::ClientToServer;
use tracing::debug;

use crate::connection::instance::ConnectionInstance;

impl ConnectionInstance {
    pub async fn dispatch(&mut self, msg: ClientToServer) -> Result<()> {
        use ClientToServer::*;
        match (self.state, &msg) {
            // heartbeat allowed in any state
            (_, Heartbeat) => self.on_heartbeat().await,

            (ConnectionState::New, ClientHello { client_id }) => {
                self.on_client_hello(*client_id).await
            }

            (ConnectionState::Initialised, Authenticate { access, user_id }) => {
                self.on_authenticate(user_id, access).await
            }

            (ConnectionState::Authorised, RequestSessions { project }) => {
                self.on_request_sessions(project.clone()).await
            }

            (
                ConnectionState::Authorised,
                Create {
                    template,
                    name,
                    project,
                },
            ) => self.on_create(template, name, project.clone()).await,

            (ConnectionState::Authorised, ConnectToSession { session_id }) => {
                self.on_connect_sesh(*session_id).await
            }

            (ConnectionState::Authorised, DeleteSession { session_id }) => {
                self.on_delete_sesh(*session_id).await;
                Ok(())
            }

            (ConnectionState::Authorised, DeleteProject { name }) => {
                self.on_delete_project(name.clone()).await;
                Ok(())
            }

            (ConnectionState::Authorised, RequestProjects) => {
                self.on_request_projects().await;
                Ok(())
            }

            (ConnectionState::Authorised, RequestUsers) => {
                self.on_request_users().await;
                Ok(())
            }

            (ConnectionState::Authorised, CreateProject { name, members }) => {
                self.on_create_project(name, members).await;
                Ok(())
            }

            (
                ConnectionState::Authorised,
                CreateIssue {
                    in_project,
                    title,
                    desc,
                    assigned,
                },
            ) => {
                self.on_create_issue(in_project, title, desc, assigned)
                    .await;
                Ok(())
            }

            // everything else ignore for now
            (state, msg) => {
                debug!("[state {state:?}] received {msg:?}");
                Ok(())
            }
        }
    }
}
