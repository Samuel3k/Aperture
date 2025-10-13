#TODO: Incorporate back into README.md or remove
# inner workings
aperture's functionality can be summarised as follows:

```mermaid
sequenceDiagram
    participant UI as Client View (UI)
    participant BE as Client Backend
    participant CH as Connection Handler
    participant SH as Session Handler
    participant OR as Orchestrator
    participant SC as Session Container

    UI->>BE: authenticate(server, user, password)

    BE->>CH: authenticate(user, password)
    CH->>SH: request_existing_sessions(user)
    SH-->>CH: available sessions
    CH-->>BE: available sessions
    BE-->>UI: available sessions
    UI->>BE: request_session(session_id)
    BE->>CH: request_session(session_id)
    CH->>SH: request_session(user, session_id | new session)

    SH->>OR: create_container(image, resources, config)
    OR->>SC: boot container
    OR-->>SH: container_ready(endpoint, token)
    SH-->>CH: session_ready(endpoint, token)
    CH-->>BE: connect_to(endpoint, token)
    BE<<->>SC: IDE attaches (LSP / FS / shell)
    activate BE
    BE->>UI: LSP, FS
    UI->>BE: actions, keystrokes

    SC-->>SH: heartbeats / metrics
    BE->>CH: close
    deactivate BE
    CH->>SH: release_session
    CH-->>BE: ack
    BE->>UI: close
    SH->>OR: stop_container
    OR->>SC: graceful_shutdown
    SC->>SH: persist files
```