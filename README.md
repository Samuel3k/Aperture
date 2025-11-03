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

![](assets/componentmap.png)

The **Client** implements the bridge pattern, making it easy to add and maintain new UI platforms, like native, web and CLI.

The **Server** is implemented as a monolith, due to minimal overhead and code duplication.

The **Session** is implemented as a microkernel, as this provides excellent extensibility. It uses the Nix package manager to generate reproducible environments.

For the full description of our architectural decisions and the alternatives, please refer to the report.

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
├── poc                     # Proof-of-concept implementation
│   ├── aperture            # Client built using Tauri
│   │   ├── backend         # Client backend code (Rust)
│   │   └── src             # Client frontend code (React + Typescript)
│   │       ├── components  # Reusable react components
│   │       ├── pages       # Pages within the client
│   │       └── __tests__   # Frontend tests (Vitest)
│   ├── aperture_lib        # Shared Rust library (protocol, communication logic)
│   ├── builder             # Docker image used during CI/CD build
│   ├── configs             # Default configuration files
│   ├── server              # Server-side code, session orchestration
│   └── session             # Session process (Kotlin)            
├── journals                # Developer journals
├── appendix                # Project appendices
├── report                  # Project report (markdown, diagrams)
└── .gitlab-ci.yml          # CI/CD pipeline configuration             
```

## Proof of Concept (PoC)

### Goals

The primary goal of this PoC was to validate the core architectural design's **feasibility** and to demonstrate its ability to meet our key quality goals of **compatibility and reliability** for remote, collaborative code editing, building, and execution. Additionally, we aim to confirm that our chosen technologies can deliver a stable experience for users, and inform the project's future development and expansion.


### Implemented features
We have implemented the following features in our proof of concept:

- Declarative configurations for server, session and client. This includes resource limits and user management.
- An in-app editor for the session config.
- The ability to create and delete projects, including user-level access control.
- The ability to create and delete reproducible session using nix configs, including access control.
- Creating, deleting and opening files using an filetree.
- Files are persisted onto the disk.
- Editing of text/code files including syntax highlighting.
- Rudimentary session-side typescript LSP.
- Concurrent use of session by multiple clients, including concurrent editing of the same file.
- A terminal allowing users to execute commands in the session container.
- Project management using an issue board (Frontend only, no backend).

### Experiments

We show the soundness of our solution through two main experiments.

Our first experiment tests **compatibility** by using the system to build a project with many dependencies. We use the Aperture project itself for this, as it uses three programming languages and therefore has many dependencies. The key is that the build is performed on a reproducible session defined by a config file, proving the compatibility of our session orchestration.

Our second experiment tests **reliability** by connecting 2 clients to 1 session and having them both type 100 characters in the same file, on the same line. If the system is reliable, the clients and the server should eventually show the same file content, including exactly 200 characters.

For a more in-depth description and the results, refer to the report.

### Installation & Development

See [poc/README.md](poc/README.md) for detailed installation instructions.

## Automated testing

The PoC contains automated testing for the client frontend. These tests can be run with `bun run test:frontend`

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