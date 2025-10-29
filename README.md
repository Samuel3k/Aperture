# Aperture IDE

Aperture is an open-source, self-hostable remote development IDE designed for collaborative software engineering, project management, and reproducible development environments. It aims to address common issues in developer workflows, such as resource constraints, environment setup, and collaboration across teams.

## Features

- **Remote Editing:** Edit code in real time from any device, with changes synchronized across clients.
- **Reproducible Environments:** Sessions are defined by configuration files, ensuring consistent builds and execution regardless of developer machine.
- **Multi-language Support:** Built-in support for multiple programming languages (Rust, TypeScript, Kotlin, etc.).
- **Integrated Project & Issue Management:** Manage projects, members, and issues directly within the IDE.
- **Extensible Architecture:** Modular design allows for future integration of additional views (WebView, CLIView) and language servers.
- **Self-hostable:** Deploy on your own infrastructure for full control over data and workflows.

## System Overview

Aperture consists of several main components:

- **Client UI (UI):** The user interface for developers and managers.
- **Client Backend (BE):** Handles communication and session management for the client.
- **Connection Handler (CH):** Manages authentication, session requests, and bridges to containers.
- **Session Handler (SH):** Orchestrates session creation and validation.
- **Orchestrator (OR):** Boots and manages session containers.
- **Session Container (SC):** Isolated environment for code execution and editing.

### Main Actors

```mermaid

sequenceDiagram
    box Client
        participant UI as Client UI
        participant BE as Client BE
    end
    box Control Plane
        participant CH as Conn Handler
        participant SH as Session Handler
        participant OR as Orchestrator
    end
    box Runtime
        participant SC as Session Container
    end
    
    UI->>BE: authenticate
    BE->>CH: hello/auth
    CH-->>BE: capabilities/sessions
    BE-->>UI: sessions
    UI->>BE: request session
    BE->>CH: create or attach
    CH->>SH: create or attach
    alt New
        SH->>OR: create container
        OR->>SC: boot
        SC->>CH: register
        CH->>SH: ready
    else Resume
        SH->>CH: validate session
    end
    SH-->>CH: issue SAT
    CH-->>BE: session ready
```

### Session Lifecycle

#### Handshake

```mermaid
sequenceDiagram
    participant UI as Client UI
    participant BE as Client BE
    participant CH as Conn Handler
    
    UI->>BE: authenticate(server)
    BE->>CH: clientHello
    CH-->>BE: serverHello
    BE->>CH: authenticate(access token)
```

#### Session Discovery

```mermaid
sequenceDiagram
    participant UI as Client UI
    participant BE as Client BE
    participant CH as Conn Handler
    participant SH as Session Handler
    
    BE->>CH: requestSessions(user)
    CH->>SH: request existing sessions(user)
    SH-->>CH: sessions
    CH-->>BE: sessions
    BE-->>UI: sessions
```

#### User Requests a Session

```mermaid
sequenceDiagram
    participant UI as Client UI
    participant BE as Client BE
    participant CH as Conn Handler
    participant SH as Session Handler
    
    alt Create Session
        UI->>BE: request session(new)
        BE->>CH: create session(project_ref, idem_key)
        CH->>SH: create session(user, params)
    else Attach to Session
        UI->>BE: request session(session_id)
        BE->>CH: attach session(session_id, project_ref, idem_key)
        CH->>SH: attach session(user, params)
    end
```

#### Routing the Session

```mermaid
sequenceDiagram
    participant CH as Conn Handler
    participant SH as Session Handler
    participant OR as Orchestrator
    participant SC as Session Container

    alt New Session
        SH->>OR: create_container(image, resources, config)
        OR->>SC: boot container
    else Resume Session
        SH->>OR: validate_session(session_id)
    end

    SC->>SH: session_register(session_id, pod_uid, agent_token)
```

#### Issuing SAT

```mermaid
sequenceDiagram
    participant BE as Client BE
    participant CH as Conn Handler
    participant SH as Session Handler
    
    CH->>SH: session_ready(session_id)
    SH-->>CH: issue SAT(session_id, scope, exp)
    CH-->>BE: session ready(session_id, SAT)
```

#### Client Attaches to Container

```mermaid
sequenceDiagram
    participant BE as Client BE
    participant CH as Conn Handler
    participant SC as Session Container
    
    BE->>CH: attach(session_id, SAT)
    CH<<->>SC: bridge
    Note right of CH: stream via reverse tunnel
```

#### Data Plane

```mermaid
sequenceDiagram
    participant UI as Client UI
    participant BE as Client BE
    participant SC as Session Container
    
    BE<<->>SC: streams: PTY / LSP / FS / ports
    BE->>UI: LSP, FS
    UI->>BE: keystrokes, actions
```

#### Health Check & Metrics

```mermaid
sequenceDiagram
    participant BE as Client BE
    participant CH as Conn Handler
    participant SH as Session Handler
    participant SC as Session Container
    
    par Health
        BE->>SC: heartbeat
        BE->>SC: heartbeats
        SC-->>BE: 
        SC-->>SH: heartbeats/metrics
    end
```

#### Teardown & Persistence

```mermaid
sequenceDiagram
    participant BE as Client BE
    participant CH as Conn Handler
    participant SH as Session Handler
    participant OR as Orchestrator
    participant SC as Session Container

    BE->>CH: close
    CH->>SH: release session
    SH->>OR: stop container
    OR->>SC: graceful shutdown
    SC->>SH: persist files / exit
```

## Repository Structure

```
/
├── poc/                # Proof-of-concept implementation (backend, frontend, config)
│   ├── aperture/       # Frontend (React + TypeScript) and client backend
│   ├── aperture_lib/   # Shared Rust library (protocol, communication logic)
│   ├── builder/        # Build orchestration logic
│   ├── configs/        # Configuration files
│   ├── server/         # Server-side code
│   ├── session/        # Session management (Kotlin)
│   └── ...             # Other PoC components
├── journals/           # Developer journals
├── appendix/           # Project appendices
├── report/             # Project report (markdown, diagrams)
├── .gitlab-ci.yml      # CI/CD pipeline configuration
└── ...                 # Other project files
```

## Installation & Development

See [poc/README.md](poc/README.md) for detailed installation instructions.

### Quick Start

1. **Install Rust**  
   ```sh
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```

2. **Install Bun**  
   ```sh
   curl -fsSL https://bun.com/install | bash
   ```

3. **Install Tauri CLI**  
   ```sh
   cargo install tauri-cli
   ```

4. **Build & Run the Demo**  
   ```sh
   cd poc/aperture
   bun run tauri dev
   ```

## Running the Backend

To build and run the backend server:

```sh
cd poc
cargo build --release
```

## Continuous Integration

The project uses GitLab CI for automated builds and tests. See [.gitlab-ci.yml](.gitlab-ci.yml) for pipeline details.

## Documentation

- **Report:** See [report/index.qmd](report/index.qmd) and [report/content/](report/content/) for technical documentation and analysis.
- **Developer Journals:** Individual progress and reflections are documented in [journals/](journals/).

## Contributing

Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before contributing.

## License

Aperture IDE is open-source.

## Links

- [Project Report](report/index.qmd)
- [GitLab Repository](https://gitlab.ewi.tudelft.nl/cs4505/2025-2026/team-100)