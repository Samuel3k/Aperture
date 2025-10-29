# Aperture IDE

Aperture is an open-source, self-hostable remote development IDE designed for collaborative software engineering, project management, and reproducible development environments. It aims to address common issues in developer workflows, such as resource constraints, environment setup, and collaboration across teams.

## Features

- **Remote Editing:** Edit code in real time from any device, with changes synchronized across clients.
- **Reproducible Environments:** Sessions are defined by configuration files, ensuring consistent builds and execution regardless of developer machine.
- **Multi-language Support:** Built-in support for multiple programming languages (Rust, TypeScript, Kotlin, etc.).
- **Integrated Project & Issue Management:** Manage projects, members, and issues directly within the IDE.
- **Extensible Architecture:** Modular design allows for future integration of additional views (WebView, CLIView) and language servers.
- **Self-hostable:** Deploy on your own infrastructure for full control over data and workflows.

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

## License

Aperture IDE is open-source.

## Links

- [Project Report](report/index.qmd)
- [GitLab Repository](https://gitlab.ewi.tudelft.nl/cs4505/2025-2026/team-100)