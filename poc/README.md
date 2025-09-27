# Aperture IDE

Aperture is an open-source self-hostable remote development IDE with specialised software engineers, 
quality assurance professionals, project managers etc.

## Installation and development

Before contributing to Aperture you must make sure you have all the dependencies necessary for starting the
project. To enable easier development, we have made a `flake.nix` file with the nix package manager that contains all required configurations. To open a shell that has all dependencies installed and configured for
the PATH of the shell, run:

```shell
# run inside the team-100/poc
nix develop
```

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

## codebase structure

## server

## communication protocol

## client backend

## client frontend


## to-remove
```
/
| alib: shared rust library between client backend and server
    * this includes the communication logic
    * breaking changes here result in client-server incompatibility!
| aperture
  / backend: client side rust backend
      | - implements the client-side of the communication protocol defined in the shared library
      | - implements business logic used by the frontend
  | - front-end code
      ++ todo: document frontend structure
| server: the programs that a server (hardware) must run to host an aperture server
    
```
