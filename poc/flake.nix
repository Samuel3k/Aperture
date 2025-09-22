{
  description = "RemDev shell";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
  };

  outputs = { self, nixpkgs }: let
    system = "x86_64-linux";
    pkgs = import nixpkgs { inherit system; };
  in {
    devShells.${system}.default = pkgs.mkShell {
      nativeBuildInputs = with pkgs; [
        pkg-config
        gobject-introspection
        rustc
        cargo
        cargo-tauri
        bun
        gcc
        sccache
      ];

      buildInputs = with pkgs; [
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

      shellHook = ''
        export RUSTC_WRAPPER="${pkgs.sccache}/bin/sccache"
        export SCCACHE_DIR="$PWD/.sccache"
        echo "--- sccache enabled ---"
      '';

    };
  };
}
