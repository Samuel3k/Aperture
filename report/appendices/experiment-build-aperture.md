# Experiment: Building Aperture within Aperture

This appendix will provide:
- the nix shell used for the dependencies of Aperture
- the exact 1-1 set of commands used to build Aperture
- the request trace to the session
- the log trace inside the session container

## Nix shell for building aperture

```nix
let
  pkgs = import <nixpkgs> { };
in
pkgs.mkShell {
  nativeBuildInputs = with pkgs; [
    pkg-config
    gobject-introspection
    cargo 
    cargo-tauri
    bun
    jdk21_headless
    gradle
  ];

  buildInputs = with pkgs;[
    at-spi2-atk
    atkmm
    cairo
    gdk-pixbuf
    glib
    gtk3
    harfbuzz
    librsvg
    libsoup_3
    pango
    webkitgtk_4_1
    openssl
  ];
}
```

## Commands ran to build aperture
```bash
ls                                           # debug see if shell.nix is there 

git clone https://github.com/andtsa/aperture # clone aperture

ls                                           # debug see if aperture cloned

cd aperture                                  # cd into aperture root

cargo build                                  # build rust components (server, orchestrator)

cd aperture                                  # cd into front-end

bun i                                        # install npm dependencies (via bun)

bun run build                                # build front-end

cd ../session                                # cd back to session

gradle fatJar                                # build session far jar 
```

## Request trace
_presented are the request in JSON that were sent to the session_

```json
// sent
{
  "t": "attach",
  "client_id": 3,
  "sat": 69
}

// received
{
  "t": "generic",
  "seq": 0,
  "content": "authorised"
}

// sent
{
  "t": "execute.command",
  "seq": 3,
  "command": "ls"
}

// sent 
{
  "t": "execute.command",
  "seq": 3,
  "command": "git clone https://github.com/andtsa/aperture"
}

// sent
{
  "t": "execute.command",
  "seq": 3,
  "command": "ls"
}

// sent 
{
  "t": "execute.command",
  "seq": 3,
  "command": "cd aperture"
}

// sent
{
  "t": "execute.command",
  "seq": 3,
  "command": "cargo build"
}

// sent
{
  "t": "execute.command",
  "seq": 3,
  "command": "cd aperture"
}

// sent
{
  "t": "execute.command",
  "seq": 3,
  "command": "bun i"
}

// sent
{
  "t": "execute.command",
  "seq": 3,
  "command": "bun run build"
}

// sent
{
  "t": "execute.command",
  "seq": 3,
  "command": "cd ../session"
}

// sent
{
  "t": "execute.command",
  "seq": 3,
  "command": "gradle fatJar"
}
```

_Omitted are the responses received from the lines printed to the terminal child stdout and stderr since they are > 900. However all the responses from the terminal child are available below:_

## Logs inside the container
The logs for the experiment can be found at the following link on Pastebin:

https://pastebin.com/8QidmR0Q