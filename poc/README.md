# Aperture IDE

Aperture is an open-source self-hostable remote development IDE with specialised software engineers, quality assurance professionals, project managers etc.

## Installation and development

Before contributing to or testing Aperture, you must ensure you have all the necessary dependencies. You can either use the provided `shell.nix` file with the Nix package manager by running `nix-shell shell.nix` after changing directory to `team-100/poc` or follow the manual installation instructions below.

### Minimum Requirements

The following tools are required to build and run the Aperture IDE demo:

*   **Rust**: The core of Aperture is written in Rust. You will need `rustc` and `cargo` to compile the project.
*   **Bun**: A fast JavaScript runtime and toolkit used for the frontend.
*   **Tauri**: A framework for building desktop apps with web technologies. `cargo-tauri` is required.
*   A C compiler, such as **GCC** or **Clang**.
*   **pkg-config**: A helper tool used to find information about installed libraries.

### System-Specific Dependencies

#### For WSL (Ubuntu/Debian)

You will need to install several development libraries. Open a terminal and run the following command:

```shell
sudo apt update
sudo apt install libwebkit2gtk-4.0-dev \
    build-essential \
    curl \
    wget \
    file \
    libxdo-dev \
    libssl-dev \
    libgtk-3-dev \
    librsvg2-dev \
    libayatana-appindicator3-dev \
    librsvg2-dev \
    pkg-config
```

#### For macOS

You can use [Homebrew](https://brew.sh/) to install the necessary dependencies.

```shell
# Install command-line tools
xcode-select --install

# Install dependencies with Homebrew
brew install openssl librsvg pkg-config webkitgtk
```

### Installation Steps

1.  **Install Rust**:
    It is recommended to install Rust using `rustup`.
    ```shell
    curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
    ```
    This command will install the latest stable version of Rust. After installation, you'll also have access to Cargo, the Rust build tool and package manager.

2.  **Install Bun**:
    You can install Bun using the following command:
    ```shell
    curl -fsSL https://bun.com/install | bash
    ```

3.  **Install Tauri CLI**:
    Once Cargo is installed, you can install the Tauri CLI with the following command:
    ```shell
    cargo install tauri-cli
    ```

## Running the Demo

After setting up our environment, you simply need to run the demo. This can be done in the following way:

1.  Navigate to the `/team-100/poc/aperture/` folder.
2.  Run the command `bun run tauri dev`.
3.  Play around with the demo. Enjoy!

<!-- TODO: Incorporate back into README.md or remove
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
--->
