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
```
2025-11-03T08:40:26.764689993Z let
2025-11-03T08:40:26.764713578Z   pkgs = import <nixpkgs> { };
2025-11-03T08:40:26.764716895Z in
2025-11-03T08:40:26.764719169Z pkgs.mkShell {
2025-11-03T08:40:26.764721343Z   nativeBuildInputs = with pkgs; [
2025-11-03T08:40:26.764723407Z     pkg-config
2025-11-03T08:40:26.764726082Z     gobject-introspection
2025-11-03T08:40:26.764728296Z     cargo 
2025-11-03T08:40:26.764730380Z     cargo-tauri
2025-11-03T08:40:26.764732464Z     bun
2025-11-03T08:40:26.764734588Z     jdk21_headless
2025-11-03T08:40:26.764736662Z     gradle
2025-11-03T08:40:26.764738706Z   ];
2025-11-03T08:40:26.764740730Z 
2025-11-03T08:40:26.764742754Z   buildInputs = with pkgs;[
2025-11-03T08:40:26.764744878Z     at-spi2-atk
2025-11-03T08:40:26.764747002Z     atkmm
2025-11-03T08:40:26.764749016Z     cairo
2025-11-03T08:40:26.764751040Z     gdk-pixbuf
2025-11-03T08:40:26.764753014Z     glib
2025-11-03T08:40:26.764755078Z     gtk3
2025-11-03T08:40:26.764757091Z     harfbuzz
2025-11-03T08:40:26.764759175Z     librsvg
2025-11-03T08:40:26.764761279Z     libsoup_3
2025-11-03T08:40:26.764763343Z     pango
2025-11-03T08:40:26.764779725Z     webkitgtk_4_1
2025-11-03T08:40:26.764782680Z     openssl
2025-11-03T08:40:26.764785486Z   ];
2025-11-03T08:40:26.764787930Z }
2025-11-03T08:40:26.764790004Z 


2025-11-03T08:40:26.821561779Z { 
2025-11-03T08:40:26.821564284Z   "jsonrpc": "2.0",
2025-11-03T08:40:26.821566478Z   "id": 1,
2025-11-03T08:40:26.821568452Z   "method": "initialize",
2025-11-03T08:40:26.821570415Z   "params": {
2025-11-03T08:40:26.821572339Z     "processId": null,
2025-11-03T08:40:26.821574283Z     "rootUri": "/home/runner/workspace",
2025-11-03T08:40:26.821576257Z     "capabilities": {}
2025-11-03T08:40:26.821578070Z   }
2025-11-03T08:40:26.821579813Z } to writer
2025-11-03T08:40:26.821583080Z folder check
2025-11-03T08:40:26.821585134Z already exists
2025-11-03T08:40:26.823701669Z SLF4J(W): No SLF4J providers were found.
2025-11-03T08:40:26.823711357Z SLF4J(W): Defaulting to no-operation (NOP) logger implementation
2025-11-03T08:40:26.823734481Z SLF4J(W): See https://www.slf4j.org/codes.html#noProviders for further details.
2025-11-03T08:40:27.020237216Z LSP JSON: {"jsonrpc":"2.0","method":"window/logMessage","params":{"type":3,"message":"Using Typescript version (bundled) 5.9.3 from path \"/usr/lib/node_modules/typescript/lib/tsserver.js\""}}
2025-11-03T08:40:27.033290654Z Ignoring LSP notification. Panic if this json has id and this is still printed: {"jsonrpc":"2.0","method":"window/logMessage","params":{"type":3,"message":"Using Typescript version (bundled) 5.9.3 from path \"/usr/lib/node_modules/typescript/lib/tsserver.js\""}}
2025-11-03T08:40:27.033409070Z LSP JSON: {"jsonrpc":"2.0","id":1,"result":{"capabilities":{"textDocumentSync":2,"completionProvider":{"triggerCharacters":[".","\"","'","/","@","<"],"resolveProvider":true},"codeActionProvider":true,"codeLensProvider":{"resolveProvider":true},"definitionProvider":true,"documentFormattingProvider":true,"documentRangeFormattingProvider":true,"documentHighlightProvider":true,"documentSymbolProvider":true,"executeCommandProvider":{"commands":["_typescript.applyRefactoring","_typescript.configurePlugin","_typescript.organizeImports","_typescript.applyRenameFile","_typescript.goToSourceDefinition","typescript.tsserverRequest"]},"hoverProvider":true,"inlayHintProvider":true,"linkedEditingRangeProvider":false,"renameProvider":true,"referencesProvider":true,"selectionRangeProvider":true,"signatureHelpProvider":{"triggerCharacters":["(",",","<"],"retriggerCharacters":[")"]},"workspaceSymbolProvider":true,"implementationProvider":true,"typeDefinitionProvider":true,"foldingRangeProvider":true,"semanticTokensProvider":{"documentSelector":null,"legend":{"tokenTypes":["class","enum","interface","namespace","typeParameter","type","parameter","variable","enumMember","property","function","member"],"tokenModifiers":["declaration","static","async","readonly","defaultLibrary","local"]},"full":true,"range":true},"workspace":{"fileOperations":{"willRename":{"filters":[{"scheme":"file","pattern":{"glob":"**/*.{ts,js,jsx,tsx,mjs,mts,cjs,cts}","matches":"file"}},{"scheme":"file","pattern":{"glob":"**","matches":"folder"}}]}}}}}}
2025-11-03T08:40:29.694885566Z TERMINAL CHILD SAYS: this derivation will be built:
2025-11-03T08:40:29.694911095Z TERMINAL CHILD SAYS:   /nix/store/qkc7r813yh9jdwdy219484f7m2gl8b6l-gradle-8.14.3.drv
2025-11-03T08:40:29.694938848Z TERMINAL CHILD SAYS: these 337 paths will be fetched (1542.96 MiB download, 4268.18 MiB unpacked):
2025-11-03T08:40:29.695181642Z TERMINAL CHILD SAYS:   /nix/store/1wqcyv7jskdksni72l93455rp903jh9m-acl-2.3.2
2025-11-03T08:40:29.695184678Z TERMINAL CHILD SAYS:   /nix/store/kkkjy6fyfmw0mclpyvjpcjf7bgq9dj96-alsa-lib-1.2.14
2025-11-03T08:40:29.695209455Z TERMINAL CHILD SAYS:   /nix/store/3imzxbk3rc1sd153pc8q671r88w61hhn-alsa-topology-conf-1.2.5.1
2025-11-03T08:40:29.695228381Z TERMINAL CHILD SAYS:   /nix/store/2qnmmnjdh0nxp0i2wahyz7dqlgbyqvj8-alsa-ucm-conf-1.2.14
2025-11-03T08:40:29.695247948Z TERMINAL CHILD SAYS:   /nix/store/yzv5bz77pmc0bfjy0day7xv0jwanddqy-aspell-0.60.8.1
2025-11-03T08:40:29.695251986Z TERMINAL CHILD SAYS:   /nix/store/2696jz5spwwka28n4jv5285dv3s6m0b7-at-spi2-core-2.56.2
2025-11-03T08:40:29.695270552Z TERMINAL CHILD SAYS:   /nix/store/fxkq0ghfhxh81d2r6hy5mn7r8ng3rgw1-at-spi2-core-2.56.2-dev
2025-11-03T08:40:29.695280080Z TERMINAL CHILD SAYS:   /nix/store/nd8zyvmwqkgdji5scayk8g1lpc7afm34-atkmm-2.28.4
2025-11-03T08:40:29.695289618Z TERMINAL CHILD SAYS:   /nix/store/f3mwb7silslcyml20v93a7jiprfgvxm8-atkmm-2.28.4-dev
2025-11-03T08:40:29.695304507Z TERMINAL CHILD SAYS:   /nix/store/px9868s6266k9bmc9pm66dd7z9vkq26x-attr-2.5.2
2025-11-03T08:40:29.695306761Z TERMINAL CHILD SAYS:   /nix/store/jh25mz26l8ihb96l4sivv5nx9jswavk2-audit-4.1.2-unstable-2025-09-06-lib
2025-11-03T08:40:29.695326759Z TERMINAL CHILD SAYS:   /nix/store/gri8vcm0vsd0vsl32417c6lbx2bsabpb-avahi-0.8
2025-11-03T08:40:29.695329675Z TERMINAL CHILD SAYS:   /nix/store/ciarnmsx8lvsrmdbjddpmx0pqjrm8imb-bash-5.3p3
2025-11-03T08:40:29.695363279Z TERMINAL CHILD SAYS:   /nix/store/fdjz8wqw1yfh3pb58vrsswc30qwz42mx-bash-interactive-5.3p3
2025-11-03T08:40:29.695365223Z TERMINAL CHILD SAYS:   /nix/store/416ykpc2bksb90sd1ia8cybxb3p83mrd-binutils-2.44
2025-11-03T08:40:29.695385201Z TERMINAL CHILD SAYS:   /nix/store/myb8idv24r607ff8zgg5d0n3291mrs3p-binutils-2.44-lib
2025-11-03T08:40:29.695386934Z TERMINAL CHILD SAYS:   /nix/store/918ldr9axgh5kdmpp5fnj2n37pyghwbx-binutils-wrapper-2.44
2025-11-03T08:40:29.695407924Z TERMINAL CHILD SAYS:   /nix/store/7c3v4dg0ym1vdlgbr8qhcrcagqjkads6-brotli-1.1.0
2025-11-03T08:40:29.695420909Z TERMINAL CHILD SAYS:   /nix/store/r5dnrkpnds4xi52cdwakbjvvx049cj3x-brotli-1.1.0-dev
2025-11-03T08:40:29.695435818Z TERMINAL CHILD SAYS:   /nix/store/9qqi70nhacrdaq6i9063cszipizvgxvy-brotli-1.1.0-lib
2025-11-03T08:40:29.695461226Z TERMINAL CHILD SAYS:   /nix/store/5q1fbk4jgwm1zi3fvaa1gx5djd9f3l4s-bubblewrap-0.11.0
2025-11-03T08:40:29.695464723Z TERMINAL CHILD SAYS:   /nix/store/jzjyn4d12klv4kp47c86z4dk1bksbg0q-bun-1.3.1
2025-11-03T08:40:29.695482767Z TERMINAL CHILD SAYS:   /nix/store/gpwlv1hsykscxws6h8r2cv17lkchpmwq-bzip2-1.0.8
2025-11-03T08:40:29.695486214Z TERMINAL CHILD SAYS:   /nix/store/vzj5iy2png2rs6q2kb3svzp0cnd878f1-bzip2-1.0.8-bin
2025-11-03T08:40:29.695506362Z TERMINAL CHILD SAYS:   /nix/store/i20l7xn2a2yxdalwc2c8yp29dia5v2j7-bzip2-1.0.8-dev
2025-11-03T08:40:29.695508316Z TERMINAL CHILD SAYS:   /nix/store/m0ipz6pk73j3hh5krwpfpkwmgwdz2kjf-cairo-1.18.4
2025-11-03T08:40:29.695539626Z TERMINAL CHILD SAYS:   /nix/store/qzl1rm9n79k7019r0mm5cxvgy5h28lfi-cairo-1.18.4-dev
2025-11-03T08:40:29.695541520Z TERMINAL CHILD SAYS:   /nix/store/ynhfvh8h1da3l2hnm15ab2fh3h8a6lf4-cargo-1.89.0
2025-11-03T08:40:29.695570525Z TERMINAL CHILD SAYS:   /nix/store/c4x1xrb923cxpqhycwdhdsfkj7yrax65-cdparanoia-III-10.2
2025-11-03T08:40:29.695573180Z TERMINAL CHILD SAYS:   /nix/store/xs8scz9w9jp4hpqycx3n3bah5y07ymgj-coreutils-9.8
2025-11-03T08:40:29.695593048Z TERMINAL CHILD SAYS:   /nix/store/46zn8caldpg6425h98bbc5rvrl5hwc8i-cracklib-2.10.3
2025-11-03T08:40:29.695595493Z TERMINAL CHILD SAYS:   /nix/store/px7wavb856i9y2n0rn4y9x3j0b2sdr72-cryptsetup-2.8.1
2025-11-03T08:40:29.695618437Z TERMINAL CHILD SAYS:   /nix/store/apw386d39c4imw0ijw18s8k9m1f5nkdx-cups-2.4.14
2025-11-03T08:40:29.695663272Z TERMINAL CHILD SAYS:   /nix/store/rlmk68cdnpi4z13wf4q5y05xq66j502f-cups-2.4.14-dev
2025-11-03T08:40:29.695699672Z TERMINAL CHILD SAYS:   /nix/store/d6spmgs7bvam7k32p15yx2wicr7cdf06-cups-2.4.14-lib
2025-11-03T08:40:29.695705192Z TERMINAL CHILD SAYS:   /nix/store/8np9zvwqmwsnbkbrwm8x7jq4ygdkjz5g-curl-8.16.0
2025-11-03T08:40:29.695743225Z TERMINAL CHILD SAYS:   /nix/store/7m959dd1yzldvw8cxcz1qc89qy3x9csc-dav1d-1.5.1
2025-11-03T08:40:29.695747082Z TERMINAL CHILD SAYS:   /nix/store/215bky9xwd6xz3q6mfl3vf9pgw0nhr48-db-4.8.30
2025-11-03T08:40:29.695749697Z TERMINAL CHILD SAYS:   /nix/store/j8z6fmlwczfl9j00cbrkdjcma7m0ww27-dbus-1.14.10
2025-11-03T08:40:29.695779434Z TERMINAL CHILD SAYS:   /nix/store/n90ph158nyi3m13ckawyall5sxylmmgd-dbus-1.14.10-dev
2025-11-03T08:40:29.695783823Z TERMINAL CHILD SAYS:   /nix/store/1c663ln6chbg168dmri24z9nx6i9g65a-dbus-1.14.10-lib
2025-11-03T08:40:29.695788592Z TERMINAL CHILD SAYS:   /nix/store/g3rba3ad94lxlrz8i1ihrz93fx8fn5i8-dconf-0.40.0-lib
2025-11-03T08:40:29.695790586Z TERMINAL CHILD SAYS:   /nix/store/j4wxzmlx41rcbgn1hc3nxrc4jyb8lslr-dejavu-fonts-minimal-2.37
2025-11-03T08:40:29.695815663Z TERMINAL CHILD SAYS:   /nix/store/7ql4x9i7w7ihxw23vkanvcvrvqhay23c-diffutils-3.12
2025-11-03T08:40:29.695822216Z TERMINAL CHILD SAYS:   /nix/store/vhwd3xc29pbg0y020aavzi1pxw0xh9qx-dns-root-data-2025-04-14
2025-11-03T08:40:29.695842645Z TERMINAL CHILD SAYS:   /nix/store/9xlxcg4yacdqbmihn98ilyqz54653mir-ed-1.22.2
2025-11-03T08:40:29.695844569Z TERMINAL CHILD SAYS:   /nix/store/9yyfg7f6d9v53cw7rn090d6dfsg3vld0-elfutils-0.193
2025-11-03T08:40:29.695865008Z TERMINAL CHILD SAYS:   /nix/store/2qv1sz12bjzqa29zwac9dwjiid9j6yq1-enchant-2.6.9
2025-11-03T08:40:29.695866711Z TERMINAL CHILD SAYS:   /nix/store/zzks84x50a53bsqyan7mqsac192xsjcy-expand-response-params
2025-11-03T08:40:29.695886369Z TERMINAL CHILD SAYS:   /nix/store/86f8ip7shrdrrhwc12gqkspzn9vsd58m-expat-2.7.3
2025-11-03T08:40:29.695888853Z TERMINAL CHILD SAYS:   /nix/store/dhbbj5vc315ryrbq8vakb9sr4c8cb7jb-expat-2.7.3-dev
2025-11-03T08:40:29.695918089Z TERMINAL CHILD SAYS:   /nix/store/fgsb4m0lvs9cydjwy982vd6jsrvwzrfp-fftw-single-3.3.10
2025-11-03T08:40:29.695934200Z TERMINAL CHILD SAYS:   /nix/store/dja5qb5q8nlyfc6wl49xmm6sg9hq052z-file-5.45
2025-11-03T08:40:29.695953317Z TERMINAL CHILD SAYS:   /nix/store/n686xm9c2ak4x02pj9izvkm0zx7ilwir-file-5.45
2025-11-03T08:40:29.695966412Z TERMINAL CHILD SAYS:   /nix/store/qqvfnxa9jg71wp4hfg1l63r4m78iwvl9-findutils-4.10.0
2025-11-03T08:40:29.695984416Z TERMINAL CHILD SAYS:   /nix/store/wm4wszk9k1jsk0v1hx08scp9lkar231i-flac-1.5.0
2025-11-03T08:40:29.695986159Z TERMINAL CHILD SAYS:   /nix/store/4ln36ylpsajlkhd6gssz56flbii7svz8-flite-2.2-lib
2025-11-03T08:40:29.696032859Z TERMINAL CHILD SAYS:   /nix/store/ymdmkdnl1swmlyd9b9kii5khpys633f1-fontconfig-2.17.1
2025-11-03T08:40:29.696039321Z TERMINAL CHILD SAYS:   /nix/store/4gk5hnw626ibg3jzvh78706hih6niwb5-fontconfig-2.17.1-bin
2025-11-03T08:40:29.696055251Z TERMINAL CHILD SAYS:   /nix/store/ip8lx91f7w540zinadr4zk32xi1hq5ky-fontconfig-2.17.1-dev
2025-11-03T08:40:29.696094957Z TERMINAL CHILD SAYS:   /nix/store/37pqcmv5hn278m1anryngfnia3862iqc-fontconfig-2.17.1-lib
2025-11-03T08:40:29.696098324Z TERMINAL CHILD SAYS:   /nix/store/psvw7vs0h8kfggxjxlscsv8hl9189768-freetype-2.13.3
2025-11-03T08:40:29.696122259Z TERMINAL CHILD SAYS:   /nix/store/104x1y8lq59bnmh71vcvym57grcdzc9b-freetype-2.13.3-dev
2025-11-03T08:40:29.696127519Z TERMINAL CHILD SAYS:   /nix/store/8qnl7bdzfj61p1jy477c2wh2jlb2l666-fribidi-1.0.16
2025-11-03T08:40:29.696134202Z TERMINAL CHILD SAYS:   /nix/store/l9x5qbzawkmsm1z7k0cd754hni84lynx-fribidi-1.0.16-dev
2025-11-03T08:40:29.696139823Z TERMINAL CHILD SAYS:   /nix/store/8c4l9cqqj7pixqlmljx5d495pfpw8pys-gawk-5.3.2
2025-11-03T08:40:29.696177104Z TERMINAL CHILD SAYS:   /nix/store/ffrg0560kj0066s4k9pznjand907nlnz-gcc-14.3.0
2025-11-03T08:40:29.696179789Z TERMINAL CHILD SAYS:   /nix/store/z7a34j3xnp66rpddayyxrxwsahxccbip-gcc-14.3.0-lib
2025-11-03T08:40:29.696215888Z TERMINAL CHILD SAYS:   /nix/store/mnd897flngivhxnw8sxznhrcwwc9vyk3-gcc-14.3.0-libgcc
2025-11-03T08:40:29.696227010Z TERMINAL CHILD SAYS:   /nix/store/x8mydcgbry214s802nzvy7fdljx404ym-gcc-wrapper-14.3.0
2025-11-03T08:40:29.696233582Z TERMINAL CHILD SAYS:   /nix/store/1sp8midcj4228wxi654ljz82bmr91b8b-gdbm-1.26-lib
2025-11-03T08:40:29.696254512Z TERMINAL CHILD SAYS:   /nix/store/0vsgjfc9058ldj62vmbb0k833pv9snfz-gdk-pixbuf-2.42.12
2025-11-03T08:40:29.696264581Z TERMINAL CHILD SAYS:   /nix/store/1czky7inzmyir9421d8aybahp51lf2ds-gdk-pixbuf-2.42.12-dev
2025-11-03T08:40:29.696319587Z TERMINAL CHILD SAYS:   /nix/store/z2rky17d63gma8q9php047za3imr59mc-getent-glibc-2.40-66
2025-11-03T08:40:29.696322091Z TERMINAL CHILD SAYS:   /nix/store/m5zldis61kjiylqpxf7jaxs0jsmfq6j4-gettext-0.25.1
2025-11-03T08:40:29.696324616Z TERMINAL CHILD SAYS:   /nix/store/7clk3zy7lpria1v0y9in9ximf7wscva5-giflib-5.2.2
2025-11-03T08:40:29.696327301Z TERMINAL CHILD SAYS:   /nix/store/4z66ad4phbjkmkb8h0cyr6pls8q9l84a-glib-2.84.4
2025-11-03T08:40:29.696337781Z TERMINAL CHILD SAYS:   /nix/store/ji3yqx69njlcrfyc2ai6jr0m2f7l2qcj-glib-2.84.4-bin
2025-11-03T08:40:29.696348281Z TERMINAL CHILD SAYS:   /nix/store/ly2cp9lbsbds7qkn04098svwc5m64yvv-glib-2.84.4-dev
2025-11-03T08:40:29.696351508Z TERMINAL CHILD SAYS:   /nix/store/daamdpmaz2vjvna55ccrc30qw3qb8h6d-glibc-2.40-66
2025-11-03T08:40:29.696374221Z TERMINAL CHILD SAYS:   /nix/store/76zn66xib0r80s5y7p0m1ba3y036sxwh-glibc-2.40-66-bin
2025-11-03T08:40:29.696391584Z TERMINAL CHILD SAYS:   /nix/store/0vqrw0y515015i3065r9s00jcp1cd4hy-glibc-2.40-66-dev
2025-11-03T08:40:29.696394570Z TERMINAL CHILD SAYS:   /nix/store/h7s2cwm56yq37xsriswrwj28b1s1hgr8-glibc-2.40-66-getent
2025-11-03T08:40:29.696425810Z TERMINAL CHILD SAYS:   /nix/store/lbf3iacxyxkspzaq63shy7pb7lnqabw0-glibc-iconv-2.40
2025-11-03T08:40:29.696488600Z TERMINAL CHILD SAYS:   /nix/store/xq6cf12kyh67d1hhvz0bjlf3p98r5sni-glibmm-2.66.8
2025-11-03T08:40:29.696526061Z TERMINAL CHILD SAYS:   /nix/store/xiqflbgf5nqyif024dsgh1b2nd1fqj5s-glibmm-2.66.8-dev
2025-11-03T08:40:29.696584262Z TERMINAL CHILD SAYS:   /nix/store/3cja37awy19d63ipvgpjiksd0qcmwcl2-gmp-6.3.0
2025-11-03T08:40:29.696600874Z TERMINAL CHILD SAYS:   /nix/store/j9sgc900ww49shgx3nmf7irrwk8ak9sy-gmp-with-cxx-6.3.0
2025-11-03T08:40:29.696604241Z TERMINAL CHILD SAYS:   /nix/store/sd9c9h940yv36386mvyq2vqmyv80qnsc-gmp-with-cxx-6.3.0
2025-11-03T08:40:29.696607236Z TERMINAL CHILD SAYS:   /nix/store/00qkznrigrh3axfkx2zlb9dxbf3p976m-gmp-with-cxx-6.3.0-dev
2025-11-03T08:40:29.696609270Z TERMINAL CHILD SAYS:   /nix/store/ambacmwlhkwlx6ngxccsa9z1wdszgwjx-gnu-config-2024-01-01
2025-11-03T08:40:29.696634228Z TERMINAL CHILD SAYS:   /nix/store/22r4s6lqhl43jkazn51f3c18qwk894g4-gnugrep-3.12
2025-11-03T08:40:29.696680096Z TERMINAL CHILD SAYS:   /nix/store/1xr61bijqaqy8z6c17gypkqmkijz2fq9-gnum4-1.4.20
2025-11-03T08:40:29.696687790Z TERMINAL CHILD SAYS:   /nix/store/43lv2nr7pj7wy09qyicjq57bl209ccis-gnumake-4.4.1
2025-11-03T08:40:29.696690526Z TERMINAL CHILD SAYS:   /nix/store/551zb2428yaxxivsw16kvi6vp7p9xch5-gnupg-2.4.8
2025-11-03T08:40:29.696692790Z TERMINAL CHILD SAYS:   /nix/store/zppkx0lkizglyqa9h26wf495qkllrjgy-gnused-4.9
2025-11-03T08:40:29.696712568Z TERMINAL CHILD SAYS:   /nix/store/3m0zcl1by8ifylmgdcaa317cnhqn8q95-gnutar-1.35
2025-11-03T08:40:29.696753817Z TERMINAL CHILD SAYS:   /nix/store/dax6nypwbylg4cbp18mpgl6dpz7d09vc-gnutls-3.8.10
2025-11-03T08:40:29.696756311Z TERMINAL CHILD SAYS:   /nix/store/dpwppqwbm76q7h1gk8mv0mg4ylf4b551-gobject-introspection-1.84.0
2025-11-03T08:40:29.696757904Z TERMINAL CHILD SAYS:   /nix/store/b5hhxkv1jai93pkhd8az3647daf00g4d-gobject-introspection-1.84.0-dev
2025-11-03T08:40:29.696797620Z TERMINAL CHILD SAYS:   /nix/store/i6asc7b7ws92inj5bqvmdbcs3n77dknz-gobject-introspection-wrapped-1.84.0
2025-11-03T08:40:29.696803712Z TERMINAL CHILD SAYS:   /nix/store/j8zizsssya6qgyf9m2wqcc96h0vmnrqf-gobject-introspection-wrapped-1.84.0-dev
2025-11-03T08:40:29.696937377Z TERMINAL CHILD SAYS:   /nix/store/8gaidj94ya4br0p3kqpklzyfc0yxhqgv-gperftools-2.17.2
2025-11-03T08:40:29.696966854Z TERMINAL CHILD SAYS:   /nix/store/6la1k1yd086x04j31nv9klkq47r9w3rv-gradle-8.14.3
2025-11-03T08:40:29.696972775Z TERMINAL CHILD SAYS:   /nix/store/ygj7qj6ydmk2gqkz4n2ya7yyi9k9c4xv-gradle-setup-hook
2025-11-03T08:40:29.696993605Z TERMINAL CHILD SAYS:   /nix/store/wginc6v2hlms1fljpaxsgr4fjf5lxmky-graphene-1.10.8
2025-11-03T08:40:29.697000117Z TERMINAL CHILD SAYS:   /nix/store/r1mhx9z0ysd2kvlha5jd5h0bg448r53r-graphite2-1.3.14
2025-11-03T08:40:29.697139434Z TERMINAL CHILD SAYS:   /nix/store/xpwg3r0dcmn431h2ms1j0zq66ag3qsb7-graphite2-1.3.14-dev
2025-11-03T08:40:29.697228634Z TERMINAL CHILD SAYS:   /nix/store/03iq7iqv9avzxhxpf791n0asqg11rj3a-gsettings-desktop-schemas-48.0
2025-11-03T08:40:29.697238303Z TERMINAL CHILD SAYS:   /nix/store/ikgd92pswpv7hxhwid6dav73ldycr4lk-gst-plugins-base-1.26.5
2025-11-03T08:40:29.697240898Z TERMINAL CHILD SAYS:   /nix/store/bgl9v7hvhdg2d2r8kn708hnavzhh3qwl-gstreamer-1.26.5
2025-11-03T08:40:29.697243242Z TERMINAL CHILD SAYS:   /nix/store/7a7q00p33dfr35x3j9hqkklmlvnhv5rn-gtk+3-3.24.49
2025-11-03T08:40:29.697250185Z TERMINAL CHILD SAYS:   /nix/store/yymvayky8kkrhd3hback947v1x2fgafx-gtk+3-3.24.49-dev
2025-11-03T08:40:29.697264332Z TERMINAL CHILD SAYS:   /nix/store/vjj9x3dzszbzjpkzwx63z4gpypiqphzf-gzip-1.14
2025-11-03T08:40:29.697324638Z TERMINAL CHILD SAYS:   /nix/store/r8668cags6b1cmbf1x37clwknr0l6c16-harfbuzz-12.1.0
2025-11-03T08:40:29.697328425Z TERMINAL CHILD SAYS:   /nix/store/izaxd55idp7vqyxsw8kci0y4d12zbc7h-harfbuzz-12.1.0-dev
2025-11-03T08:40:29.697331020Z TERMINAL CHILD SAYS:   /nix/store/ym5dscrbxs898v2schgy50gp1jsv4s27-harfbuzz-icu-12.1.0
2025-11-03T08:40:29.697333545Z TERMINAL CHILD SAYS:   /nix/store/xzx16zpm5n66brzzf0r7pfxkv7hms5gj-hfst-ospell-0.5.4
2025-11-03T08:40:29.697357150Z TERMINAL CHILD SAYS:   /nix/store/4jqzvap58i2awkcrq47cb6v8vgc1bqwl-hidapi-0.15.0
2025-11-03T08:40:29.697360005Z TERMINAL CHILD SAYS:   /nix/store/1apbmv359w56xi5sj3b1fpjhi5nhq0x4-hspell-1.4
2025-11-03T08:40:29.697362239Z TERMINAL CHILD SAYS:   /nix/store/nn514v415svjy855qip3b1m7vf241frb-hunspell-1.7.2
2025-11-03T08:40:29.697389642Z TERMINAL CHILD SAYS:   /nix/store/cgyjyrk10ax1k75ihzklxy4livrzibi8-hwdata-0.400
2025-11-03T08:40:29.697395533Z TERMINAL CHILD SAYS:   /nix/store/h9240fq9d5ycqsqrsrssxdpkppm78q69-hyphen-2.8.8
2025-11-03T08:40:29.697414359Z TERMINAL CHILD SAYS:   /nix/store/1k32fplw8wsbc4rv7gs5yb3nlwds07yn-icu4c-76.1
2025-11-03T08:40:29.697436401Z TERMINAL CHILD SAYS:   /nix/store/1ij09ywr3axvf2mi5k92mqq3jk5k8q35-imath-3.2.1
2025-11-03T08:40:29.697439267Z TERMINAL CHILD SAYS:   /nix/store/hxns4m9anvw3gzviknnl3lz9sd7i2xz9-isl-0.20
2025-11-03T08:40:29.697459095Z TERMINAL CHILD SAYS:   /nix/store/9d9ysxg7y4a4gwlafry3j4jfqm5161xh-iso-codes-4.18.0
2025-11-03T08:40:29.697461559Z TERMINAL CHILD SAYS:   /nix/store/9bvz2alr1k7kllrkpf5q9r94phjjanrj-json-c-0.18
2025-11-03T08:40:29.697479313Z TERMINAL CHILD SAYS:   /nix/store/whv0jsm1r8j7g9x09pp64zxinsl3an2v-json-glib-1.10.8
2025-11-03T08:40:29.697484223Z TERMINAL CHILD SAYS:   /nix/store/xid87dp4jrdv1q4lsj4vc58z4jmy3rxc-kbd-2.9.0
2025-11-03T08:40:29.697559707Z TERMINAL CHILD SAYS:   /nix/store/nhvp4p3wbssm9dizdi49jqxjnji0i5nl-kexec-tools-2.0.31
2025-11-03T08:40:29.697564516Z TERMINAL CHILD SAYS:   /nix/store/rdj3lfinsxmfzyjgnmbgnir188jkg32b-keyutils-1.6.3-lib
2025-11-03T08:40:29.697567371Z TERMINAL CHILD SAYS:   /nix/store/1lxz6lha7nyyidk25vvi1wq7lj4zraqp-kmod-31
2025-11-03T08:40:29.697587650Z TERMINAL CHILD SAYS:   /nix/store/szr2kik2x703mls021za2zl1yx63pd5v-kmod-31-lib
2025-11-03T08:40:29.697591818Z TERMINAL CHILD SAYS:   /nix/store/gm9mjpm5y5kqnximvnqspk8x4ljk92kv-krb5-1.22.1-lib
2025-11-03T08:40:29.697626775Z TERMINAL CHILD SAYS:   /nix/store/a91dig9wyc5hngjs98pdlhjd5v3kjjn5-lame-3.100-lib
2025-11-03T08:40:29.697629630Z TERMINAL CHILD SAYS:   /nix/store/n043a92dgc73ynpjwm108qy56qai7qpx-lcms2-2.17
2025-11-03T08:40:29.697713390Z TERMINAL CHILD SAYS:   /nix/store/y2f1j26i71h11cyfq97mjz2wqy7xyvas-lerc-4.0.0
2025-11-03T08:40:29.697720153Z TERMINAL CHILD SAYS:   /nix/store/9l72mv99c6gw187f6ihf0f8g31min921-libaom-3.12.1
2025-11-03T08:40:29.697731956Z TERMINAL CHILD SAYS:   /nix/store/2w8myhc6j5d0jr6ql74rqx7z59myh7vk-libapparmor-4.1.2
2025-11-03T08:40:29.697736104Z TERMINAL CHILD SAYS:   /nix/store/nmp4851gz4791xw2rdc85sz8ja5af8yi-libarchive-3.8.1-lib
2025-11-03T08:40:29.697791720Z TERMINAL CHILD SAYS:   /nix/store/z2kmg77hr9h1bf1f7cd6iq6hqv025kmq-libassuan-3.0.2
2025-11-03T08:40:29.697798163Z TERMINAL CHILD SAYS:   /nix/store/wi6pzfzf5kfxjswqladlp366l4b9z7d3-libavif-1.3.0
2025-11-03T08:40:29.697801629Z TERMINAL CHILD SAYS:   /nix/store/fa8jvvjyqdrhy28y7jirakq1gddi2j67-libbacktrace-0-unstable-2024-03-02
2025-11-03T08:40:29.697804575Z TERMINAL CHILD SAYS:   /nix/store/g2x1p5k0fkkvl2wd0ir39zhc08xljy0v-libbpf-1.6.2
2025-11-03T08:40:29.697807801Z TERMINAL CHILD SAYS:   /nix/store/qh7a0iqg2r1xi2dmrj4gvrhaxnjwh05s-libcap-2.76-lib
2025-11-03T08:40:29.697868367Z TERMINAL CHILD SAYS:   /nix/store/zkkifqz1kg2x22pi8xkmff1xr05cvgfd-libcap-2.76-lib
2025-11-03T08:40:29.697873917Z TERMINAL CHILD SAYS:   /nix/store/qbgkf29pvmhzvss8kwgfbwxrqq1b338k-libcap-ng-0.8.5
2025-11-03T08:40:29.697876663Z TERMINAL CHILD SAYS:   /nix/store/rv15l5mn1bl4dfa5mgx4q0rzvnmpk2l7-libcbor-0.13.0
2025-11-03T08:40:29.697879047Z TERMINAL CHILD SAYS:   /nix/store/13dgpm5hgrmgawc2930zjrb8r3xpbycc-libdaemon-0.14
2025-11-03T08:40:29.697935735Z TERMINAL CHILD SAYS:   /nix/store/zn3mn6wrp3waqyw67c4jm0janv765dg7-libdatrie-2019-12-20-lib
2025-11-03T08:40:29.697940505Z TERMINAL CHILD SAYS:   /nix/store/9b191zr6lmw1si5709b54wjb3420srs6-libdeflate-1.24
2025-11-03T08:40:29.697942659Z TERMINAL CHILD SAYS:   /nix/store/3s2kbq3h0s5ysjacir21jj18q7zsggb5-libdrm-2.4.126
2025-11-03T08:40:29.697985561Z TERMINAL CHILD SAYS:   /nix/store/dv3kfv9yfxjz01prig9vkxminwvafn7x-libdrm-2.4.126-bin
2025-11-03T08:40:29.697987945Z TERMINAL CHILD SAYS:   /nix/store/qy6wc8j2pnsi5hp7h8xrjy85a6fzs47d-libdrm-2.4.126-dev
2025-11-03T08:40:29.697989518Z TERMINAL CHILD SAYS:   /nix/store/9a5cgg8a3b0gmr1gjhb55vcn969p619n-libepoxy-1.5.10
2025-11-03T08:40:29.697991021Z TERMINAL CHILD SAYS:   /nix/store/qbcv2s90l16l2ycp684pd2qvg29imm25-libevdev-1.13.4
2025-11-03T08:40:29.698025216Z TERMINAL CHILD SAYS:   /nix/store/l8p6hw089sni0gq16c3xyh3nzpws9wz3-libevent-2.1.12
2025-11-03T08:40:29.698030627Z TERMINAL CHILD SAYS:   /nix/store/cyw33ds8cfwj1c6740llq1mzk4iinspp-libffi-3.5.2
2025-11-03T08:40:29.698033312Z TERMINAL CHILD SAYS:   /nix/store/z0hijbjl01x3xwqwmabddhj7l9nm7zy5-libffi-3.5.2-dev
2025-11-03T08:40:29.698036268Z TERMINAL CHILD SAYS:   /nix/store/5p439vw4wsw6v8lpcprfkpggf06mih0w-libfido2-1.16.0
2025-11-03T08:40:29.698052769Z TERMINAL CHILD SAYS:   /nix/store/j3i2vh7fmimh4mqv136zpzfb6f03wq99-libgcrypt-1.11.2-lib
2025-11-03T08:40:29.698055344Z TERMINAL CHILD SAYS:   /nix/store/as2rg79vk4z7frb7hy27nmadc3fp1a4j-libglvnd-1.7.0
2025-11-03T08:40:29.698087085Z TERMINAL CHILD SAYS:   /nix/store/zxd9sjrf10s65hfxrb08027bajplg5ks-libglvnd-1.7.0-dev
2025-11-03T08:40:29.698090020Z TERMINAL CHILD SAYS:   /nix/store/hk3mw2y5kwl2p6d92pp2vq4i3ncydqhx-libgpg-error-1.55
2025-11-03T08:40:29.698096843Z TERMINAL CHILD SAYS:   /nix/store/mvnwah4nbds1xkqh5gjnfh2c2zql0w24-libgudev-238
2025-11-03T08:40:29.698099348Z TERMINAL CHILD SAYS:   /nix/store/0j8a2izaid7g5ny14avyfzbmzw4csxrp-libice-1.1.2
2025-11-03T08:40:29.698101923Z TERMINAL CHILD SAYS:   /nix/store/zqma24cl2d96xbgqd97jkphnc9x1w5la-libice-1.1.2-dev
2025-11-03T08:40:29.698231411Z TERMINAL CHILD SAYS:   /nix/store/f04v56v4i3z0mrvl2npgcx5k5a792yjc-libidn2-2.3.8
2025-11-03T08:40:29.698238945Z TERMINAL CHILD SAYS:   /nix/store/gdfk1rph83bvw311jq02br1zy2krcmaf-libjpeg-turbo-3.1.2
2025-11-03T08:40:29.698242071Z TERMINAL CHILD SAYS:   /nix/store/hdy8y6irf4icxc9ijyls9zgz0xw1q70j-libjpeg-turbo-3.1.2-bin
2025-11-03T08:40:29.698244455Z TERMINAL CHILD SAYS:   /nix/store/mfnqd0l258v2vdyxynbw2dq129z7sad3-libjpeg-turbo-3.1.2-dev
2025-11-03T08:40:29.698246339Z TERMINAL CHILD SAYS:   /nix/store/0nmfffpzglwcjlk8jgp4sw4r4w3cgg06-libjxl-0.11.1
2025-11-03T08:40:29.698248523Z TERMINAL CHILD SAYS:   /nix/store/x3s2z9z6ssgpf41lrfndjd7mparrc0ia-libmanette-0.2.13
2025-11-03T08:40:29.698250838Z TERMINAL CHILD SAYS:   /nix/store/jhlkv4bzayivpphsls02fb27dyx7xma6-libmicrohttpd-1.0.2
2025-11-03T08:40:29.698253112Z TERMINAL CHILD SAYS:   /nix/store/s4mdinbgcqci35a9jd2iv30yyvv6dhwv-libmpc-1.3.1
2025-11-03T08:40:29.698255286Z TERMINAL CHILD SAYS:   /nix/store/4289fvlrw98mni47sncsj42cj8qzy2dz-libmpg123-1.33.3
2025-11-03T08:40:29.698257581Z TERMINAL CHILD SAYS:   /nix/store/pjsx5mlmaxg7y54j3wrgb6hm4xmp6asd-libogg-1.3.6
2025-11-03T08:40:29.698259765Z TERMINAL CHILD SAYS:   /nix/store/mbv6dywix2napq4207jw8cbqm6r1a3v6-libopus-1.5.2
2025-11-03T08:40:29.698261999Z TERMINAL CHILD SAYS:   /nix/store/2szv0jprnx4aga89siana56n3skmn02q-libpaper-1.1.29
2025-11-03T08:40:29.698264534Z TERMINAL CHILD SAYS:   /nix/store/389m1khqrac9pnb70bpr27fx47bsarkk-libpciaccess-0.18.1
2025-11-03T08:40:29.698270225Z TERMINAL CHILD SAYS:   /nix/store/x23lssxwyj35r3d3y1x12bs3xgg84jz5-libpng-apng-1.6.50
2025-11-03T08:40:29.698271848Z TERMINAL CHILD SAYS:   /nix/store/1hkdki45cpkpkmszjm3mafac1igj6qyf-libpng-apng-1.6.50-dev
2025-11-03T08:40:29.698274202Z TERMINAL CHILD SAYS:   /nix/store/30s8lvymqlfxvcdcm35nd0qrk6hp2bm9-libpsl-0.21.5
2025-11-03T08:40:29.698276326Z TERMINAL CHILD SAYS:   /nix/store/5i4cbzqwaddij206cbgn8ngfj7ladg11-libpulseaudio-17.0
2025-11-03T08:40:29.698308488Z TERMINAL CHILD SAYS:   /nix/store/r3903rxfhzcmxffbvvddb75wna0xiacj-libpwquality-1.4.5-lib
2025-11-03T08:40:29.698314339Z TERMINAL CHILD SAYS:   /nix/store/xxj0950kyqj5l82prbmrnqq46wq75aq7-librsvg-2.61.1
2025-11-03T08:40:29.698317204Z TERMINAL CHILD SAYS:   /nix/store/klw4y0cc4npl0kxgjgvn9bx9p3fy97nd-librsvg-2.61.1-dev
2025-11-03T08:40:29.698347593Z TERMINAL CHILD SAYS:   /nix/store/p8y71rgzdf9rvwnf1mss0mhgrvnsck6l-libseccomp-2.6.0-lib
2025-11-03T08:40:29.698350358Z TERMINAL CHILD SAYS:   /nix/store/6kr8bmdflzw34j7n388f5z7m3w6ra5yl-libsecret-0.21.7
2025-11-03T08:40:29.698352592Z TERMINAL CHILD SAYS:   /nix/store/q7xpf2mw8n5x8gqmbjbm62b3m0wdv6wm-libselinux-3.8.1
2025-11-03T08:40:29.698354766Z TERMINAL CHILD SAYS:   /nix/store/24hlknxzqjwkq6kcx5f7y0i95j8s77qq-libsigc++-2.12.1
2025-11-03T08:40:29.698406495Z TERMINAL CHILD SAYS:   /nix/store/yilas5a34nk2ljd7wzgd4hq3kw7577y8-libsigc++-2.12.1-dev
2025-11-03T08:40:29.698410162Z TERMINAL CHILD SAYS:   /nix/store/9lzskrzabmn49hldrh55ff1vazb3pn3s-libsm-1.2.6
2025-11-03T08:40:29.698412416Z TERMINAL CHILD SAYS:   /nix/store/vb5a0cp9npq3935fblc25abd5dw4zijv-libsm-1.2.6-dev
2025-11-03T08:40:29.698414771Z TERMINAL CHILD SAYS:   /nix/store/d5mgy3a1v3dx379wz90nwkl9pigw1wla-libsndfile-1.2.2
2025-11-03T08:40:29.698417085Z TERMINAL CHILD SAYS:   /nix/store/h1kim5mbyz1hl6p3vpzppvp8k6qw9zvs-libsoup-3.6.5
2025-11-03T08:40:29.698419270Z TERMINAL CHILD SAYS:   /nix/store/jn5rxrdsw2jy77j55njiscfj20h2j56d-libsoup-3.6.5-dev
2025-11-03T08:40:29.698425582Z TERMINAL CHILD SAYS:   /nix/store/mlkib9x3s71ykinpld8gmyaymy6ml0lq-libssh2-1.11.1
2025-11-03T08:40:29.698428006Z TERMINAL CHILD SAYS:   /nix/store/kkpqx48p7v5w8y32326innjq43b9ccy8-libtasn1-4.20.0
2025-11-03T08:40:29.698446942Z TERMINAL CHILD SAYS:   /nix/store/slb4xicd377d1i8xhjmjy513wy2v123y-libthai-0.1.29
2025-11-03T08:40:29.698452343Z TERMINAL CHILD SAYS:   /nix/store/hp93vykrzvv3v618dfhai1b1cgsvi03l-libtheora-1.2.0
2025-11-03T08:40:29.698470507Z TERMINAL CHILD SAYS:   /nix/store/7hx0a3jr8925qr8xg2fgk0y0z9adlz47-libtiff-4.7.1
2025-11-03T08:40:29.698475046Z TERMINAL CHILD SAYS:   /nix/store/30kk6xd1v1hpz593ipxfgash34451r71-libtiff-4.7.1-bin
2025-11-03T08:40:29.698478242Z TERMINAL CHILD SAYS:   /nix/store/ks8qbv15kvqsixbhs1vwy0nnh17y5fga-libtiff-4.7.1-dev
2025-11-03T08:40:29.698518930Z TERMINAL CHILD SAYS:   /nix/store/rjp24mi9aclcf4cng0bmfilwfbfvmlnm-libtool-2.5.4-lib
2025-11-03T08:40:29.698522968Z TERMINAL CHILD SAYS:   /nix/store/l5rpw5ixdwfj8r1j0r6hgframa11zg9a-libtpms-0.10.1
2025-11-03T08:40:29.698525302Z TERMINAL CHILD SAYS:   /nix/store/v5zyzcc8slz7w73s3wpgysd4z2grz6w0-libunistring-1.4
2025-11-03T08:40:29.698527607Z TERMINAL CHILD SAYS:   /nix/store/pywm946z4l3fwja1jaqcxqn2kf6q2zmj-libunwind-1.8.3
2025-11-03T08:40:29.698568074Z TERMINAL CHILD SAYS:   /nix/store/nfkkf693iqzxx2jdnh55bfsj7snrla6s-libusb-1.0.29
2025-11-03T08:40:29.698573905Z TERMINAL CHILD SAYS:   /nix/store/fllypq9986n7ai5vrwnlyfp8xlg9snrg-libvmaf-3.0.0
2025-11-03T08:40:29.698576600Z TERMINAL CHILD SAYS:   /nix/store/g26ax99p0nn8jpaf89nzrkip8qqws7d1-libvoikko-4.3.3
2025-11-03T08:40:29.698579015Z TERMINAL CHILD SAYS:   /nix/store/q7w8ckvdjrr238nvvb4f4g0ismbj2016-libvorbis-1.3.7
2025-11-03T08:40:29.698581520Z TERMINAL CHILD SAYS:   /nix/store/0vdhbsw15wcllh9q0jvhyzgn8asmavfi-libwebp-1.6.0
2025-11-03T08:40:29.698584054Z TERMINAL CHILD SAYS:   /nix/store/q22jkfp1xflzzjfigp5lmd15ffmhv0vj-libwebp-1.6.0
2025-11-03T08:40:29.698586830Z TERMINAL CHILD SAYS:   /nix/store/0bhv7asksrwac04m9vjiqs2hdrm2jrc4-libx11-1.8.12
2025-11-03T08:40:29.698648648Z TERMINAL CHILD SAYS:   /nix/store/20q72vi8wdb7j6p9sdnpi32477j6nv2z-libx11-1.8.12-dev
2025-11-03T08:40:29.698654970Z TERMINAL CHILD SAYS:   /nix/store/0bzvfigj8g5fsl3vfclfmfqczzchqqgh-libxau-1.0.12
2025-11-03T08:40:29.698662074Z TERMINAL CHILD SAYS:   /nix/store/psd6a1kxjs4xyrqxy623s2948k0y5ash-libxau-1.0.12-dev
2025-11-03T08:40:29.698664418Z TERMINAL CHILD SAYS:   /nix/store/cwlpvpbqfnc6hrjplk32y9alscragn21-libxcb-1.17.0
2025-11-03T08:40:29.698666442Z TERMINAL CHILD SAYS:   /nix/store/27czksni7m3kji791lvfdl40n99f71q8-libxcb-1.17.0-dev
2025-11-03T08:40:29.698668746Z TERMINAL CHILD SAYS:   /nix/store/j7rzi5zr585pfk6mwgqrz48mmkyavsn9-libxcomposite-0.4.6
2025-11-03T08:40:29.698673335Z TERMINAL CHILD SAYS:   /nix/store/swamricxmcsgbc1lpmm5wrn40v206z2k-libxcomposite-0.4.6-dev
2025-11-03T08:40:29.698678675Z TERMINAL CHILD SAYS:   /nix/store/rzcr0x771wci7h5yqbmd2zvb8fkik3da-libxcrypt-4.4.38
2025-11-03T08:40:29.698684697Z TERMINAL CHILD SAYS:   /nix/store/4src5907dyr0wa0yh9lmq3w0mvlkcdlr-libxcursor-1.2.3
2025-11-03T08:40:29.698709895Z TERMINAL CHILD SAYS:   /nix/store/b4pcdy9zqngjk0c6ylj1l488wqcpadba-libxcursor-1.2.3-dev
2025-11-03T08:40:29.698712690Z TERMINAL CHILD SAYS:   /nix/store/pp90c5bnc5m02m1k8zl7kn8fy0dcyvxs-libxdamage-1.1.6
2025-11-03T08:40:29.698746976Z TERMINAL CHILD SAYS:   /nix/store/whqdf3pw9mkrbldxg53jx0ci123v9n03-libxdamage-1.1.6-dev
2025-11-03T08:40:29.698787473Z TERMINAL CHILD SAYS:   /nix/store/f43fvhams46s7adlapld7mwk2x2n2i2w-libxdmcp-1.1.5
2025-11-03T08:40:29.698793024Z TERMINAL CHILD SAYS:   /nix/store/pxamnydq8sd9jkrdwqwbl6viaz8lh3p9-libxext-1.3.6
2025-11-03T08:40:29.698795489Z TERMINAL CHILD SAYS:   /nix/store/c70mx04ih0h6lnyqji8hgh7q1hgwcg59-libxext-1.3.6-dev
2025-11-03T08:40:29.698803093Z TERMINAL CHILD SAYS:   /nix/store/9hx1q5ci61ixmrza4w2r4by2fp20p88v-libxfixes-6.0.2
2025-11-03T08:40:29.698806399Z TERMINAL CHILD SAYS:   /nix/store/mq0lwzxs972sldhnplpdqa35638kdba8-libxfixes-6.0.2-dev
2025-11-03T08:40:29.698820617Z TERMINAL CHILD SAYS:   /nix/store/qx9x0w7qw61lb3b0vl17sid8mzb9xays-libxft-2.3.9
2025-11-03T08:40:29.698825736Z TERMINAL CHILD SAYS:   /nix/store/y2kz6kw58c3hdya6h7xx308v3vj2p023-libxft-2.3.9-dev
2025-11-03T08:40:29.698850203Z TERMINAL CHILD SAYS:   /nix/store/ha8dndbjyc5aq2krlm139hy1fh921bpa-libxi-1.8.2
2025-11-03T08:40:29.698853660Z TERMINAL CHILD SAYS:   /nix/store/x4srm2fvqr2rnh4pc7sy43y4b0lgxc3h-libxi-1.8.2-dev
2025-11-03T08:40:29.698856144Z TERMINAL CHILD SAYS:   /nix/store/87y5kmz5xz3q1an2drl5w3lnnn2x3rn2-libxinerama-1.1.5
2025-11-03T08:40:29.698858609Z TERMINAL CHILD SAYS:   /nix/store/27hzlciba186v64g6c50p0kgdc7rdw84-libxinerama-1.1.5-dev
2025-11-03T08:40:29.698887524Z TERMINAL CHILD SAYS:   /nix/store/drv82296paldrpih02xgs3rhdbfbbm0i-libxkbcommon-1.11.0
2025-11-03T08:40:29.698890911Z TERMINAL CHILD SAYS:   /nix/store/avva5jz4vnkxxzdi8bbai3yq9476l69b-libxml2-2.15.0
2025-11-03T08:40:29.698972206Z TERMINAL CHILD SAYS:   /nix/store/jpl6b65bf384wqcwbjachl84cww1cm71-libxrandr-1.5.4
2025-11-03T08:40:29.699004237Z TERMINAL CHILD SAYS:   /nix/store/5rp02cimdx9nb8ar67i2ykjgx2h3zxaz-libxrandr-1.5.4-dev
2025-11-03T08:40:29.699156008Z TERMINAL CHILD SAYS:   /nix/store/kms5qcvj9zvg5hb49mdydni5y7i7d1fz-libxrender-0.9.12
2025-11-03T08:40:29.699167379Z TERMINAL CHILD SAYS:   /nix/store/xgc6bxmjmsw5qd8yfr22cqc8x215j8cs-libxrender-0.9.12-dev
2025-11-03T08:40:29.699169834Z TERMINAL CHILD SAYS:   /nix/store/8d89g3ldfhigpdn9vhrdnwfv5rnx0dl3-libxslt-1.1.43
2025-11-03T08:40:29.699171988Z TERMINAL CHILD SAYS:   /nix/store/c6ccfpn6zzjmdna716shx99q7wnb0qzz-libxtst-1.2.5
2025-11-03T08:40:29.699173661Z TERMINAL CHILD SAYS:   /nix/store/h9d5jynl2g9kpwbphvlc4w0730lqsqw9-libxv-1.0.13
2025-11-03T08:40:29.699175845Z TERMINAL CHILD SAYS:   /nix/store/7i1g818nbkln9k9qfc4bqjs1c9xzb6lr-libyuv-1908
2025-11-03T08:40:29.699177980Z TERMINAL CHILD SAYS:   /nix/store/ib29qpv4pz7i6mxpdvxv9n82s8psvrk9-linux-headers-6.16.7
2025-11-03T08:40:29.699180214Z TERMINAL CHILD SAYS:   /nix/store/7scf43qqbxn99zsw0mpxhb3b1qx79537-linux-pam-1.7.1
2025-11-03T08:40:29.699182558Z TERMINAL CHILD SAYS:   /nix/store/krcdpgjd3h5qdpiz1iar1krffwx6sn2j-llvm-21.1.2-lib
2025-11-03T08:40:29.699184793Z TERMINAL CHILD SAYS:   /nix/store/bkqmnfjxz8gx26n665akbdac31dp4i92-lndir-1.0.5
2025-11-03T08:40:29.699187087Z TERMINAL CHILD SAYS:   /nix/store/8vhzc1c2abrxlinspgf1f80kj76pwji1-lvm2-2.03.35-lib
2025-11-03T08:40:29.699189371Z TERMINAL CHILD SAYS:   /nix/store/ig6a9qcxa2rxr0xrbgiclk8rsv4bnvhz-lz4-1.10.0-lib
2025-11-03T08:40:29.699191495Z TERMINAL CHILD SAYS:   /nix/store/rqlax78a0m20s2awdj48wpiv4llb1dyj-lzo-2.10
2025-11-03T08:40:29.699193259Z TERMINAL CHILD SAYS:   /nix/store/i5v920g9zxqigjfijjyq1iilg3imsx1w-mailcap-2.1.54
2025-11-03T08:40:29.699194962Z TERMINAL CHILD SAYS:   /nix/store/1i90vxb1qizk37bjarnw8i2747hyzi87-mesa-libgbm-25.1.0
2025-11-03T08:40:29.699196886Z TERMINAL CHILD SAYS:   /nix/store/bjcvlw6lczp0rw52z879s504mavb7m3f-mitm-cache-0.1.2
2025-11-03T08:40:29.699199030Z TERMINAL CHILD SAYS:   /nix/store/sz6wl3f9hdlmkj141mg0p4lzqf8h3b91-mpdecimal-4.0.1
2025-11-03T08:40:29.699201204Z TERMINAL CHILD SAYS:   /nix/store/dg2ylz80v4rkzcdy13qc7a60jqh0k6ps-mpfr-4.2.2
2025-11-03T08:40:29.699203909Z TERMINAL CHILD SAYS:   /nix/store/s58723hvjaaq0qs3h61mn64mwp7044wj-ncurses-6.5
2025-11-03T08:40:29.699212926Z TERMINAL CHILD SAYS:   /nix/store/3viqfz5fgc4igidi119qszghfnhl0gsf-ncurses-abi5-compat-6.5
2025-11-03T08:40:29.699229288Z TERMINAL CHILD SAYS:   /nix/store/md4qx0kasv8rl6lgmhgl08d2l1x5vcli-nettle-3.10.2
2025-11-03T08:40:29.699234638Z TERMINAL CHILD SAYS:   /nix/store/5gn6gxwj5z9liir7vpr78h0rd56dfhri-nghttp2-1.67.1-lib
2025-11-03T08:40:29.699236932Z TERMINAL CHILD SAYS:   /nix/store/jvrplmhg6qfj6m21xrf7adb8cixbfj4q-nghttp3-1.12.0
2025-11-03T08:40:29.699238846Z TERMINAL CHILD SAYS:   /nix/store/lnykqqapknvsnm36ysviyd5hp1fy4add-ngtcp2-1.15.1
2025-11-03T08:40:29.699254005Z TERMINAL CHILD SAYS:   /nix/store/g7p29n9wh3vkqw08x5903a4jldmcd7ng-npth-1.8
2025-11-03T08:40:29.699256590Z TERMINAL CHILD SAYS:   /nix/store/84cci28s2y76hmvkk2dacj5skq8rvzbz-nuspell-5.1.6-lib
2025-11-03T08:40:29.699258814Z TERMINAL CHILD SAYS:   /nix/store/28wpckwf8n72x56alqcgb6ka7sg6vzmf-openexr-3.3.5
2025-11-03T08:40:29.699286958Z TERMINAL CHILD SAYS:   /nix/store/l5z1hqq6l223379w6f25fibniz16g2s9-openjdk-21.0.9+8
2025-11-03T08:40:29.699294612Z TERMINAL CHILD SAYS:   /nix/store/hxq8dx7vf718nahkk5kk8nw540f6l9vd-openjdk-headless-21.0.9+8
2025-11-03T08:40:29.699296296Z TERMINAL CHILD SAYS:   /nix/store/llswcygvgv9x2sa3z6j7i0g5iqqmn5gn-openssl-3.6.0
2025-11-03T08:40:29.699315292Z TERMINAL CHILD SAYS:   /nix/store/wlh6plymkd971amrm339p4jg9mk48w4q-openssl-3.6.0-bin
2025-11-03T08:40:29.699317767Z TERMINAL CHILD SAYS:   /nix/store/4vm27ldxmphlgyj3vf1h7dlgvj5hvj0w-openssl-3.6.0-dev
2025-11-03T08:40:29.699319951Z TERMINAL CHILD SAYS:   /nix/store/h2i1ipwfm9vryc0mmcb47zqx3pgjqrlf-orc-0.4.41
2025-11-03T08:40:29.699331623Z TERMINAL CHILD SAYS:   /nix/store/1xj3zlgsv40gbhc0fxm0fphxsd4b7l7k-p11-kit-0.25.9
2025-11-03T08:40:29.699337254Z TERMINAL CHILD SAYS:   /nix/store/qa1wp9slzzsrx5a0ikw1068bna1zp4kq-pango-1.56.4
2025-11-03T08:40:29.699385246Z TERMINAL CHILD SAYS:   /nix/store/maj66i9hmpwqqhd6ifrqz4vxz3hlxfak-pango-1.56.4-bin
2025-11-03T08:40:29.699388382Z TERMINAL CHILD SAYS:   /nix/store/8xd82yxllimranyhgx3372c16iydxgsa-pango-1.56.4-dev
2025-11-03T08:40:29.699390796Z TERMINAL CHILD SAYS:   /nix/store/miap8jjp87z0gibkrzh68lw2w8kzy4yx-patch-2.8
2025-11-03T08:40:29.699393191Z TERMINAL CHILD SAYS:   /nix/store/85n78yrssyfc65f32yxpqqcpzkgbjv8c-patchelf-0.15.2
2025-11-03T08:40:29.699395515Z TERMINAL CHILD SAYS:   /nix/store/2mxwf1zi8gxzmynnv9j903igzimmm8zj-pcre2-10.46
2025-11-03T08:40:29.699397589Z TERMINAL CHILD SAYS:   /nix/store/pscivv027wifj12zyjrps20j192jvy7y-pcsclite-2.3.0-lib
2025-11-03T08:40:29.699427907Z TERMINAL CHILD SAYS:   /nix/store/kifsc9q6vlw01ic5nyk1gipnvmy1iij2-perl-5.40.0
2025-11-03T08:40:29.699430332Z TERMINAL CHILD SAYS:   /nix/store/zx88hmmi1an1gfyrfbzm4ga77qii30d5-pixman-0.46.4
2025-11-03T08:40:29.699432646Z TERMINAL CHILD SAYS:   /nix/store/800by8bylpwpl0kv4hcrg22534ipcxfq-pkg-config-0.29.2
2025-11-03T08:40:29.699434881Z TERMINAL CHILD SAYS:   /nix/store/0skggkamysbh0ksc3582lb69wzrpabcg-pkg-config-wrapper-0.29.2
2025-11-03T08:40:29.699437075Z TERMINAL CHILD SAYS:   /nix/store/0dqzmxlgkmw057ffz0cpcbszg17yfmrk-publicsuffix-list-0-unstable-2025-08-28
2025-11-03T08:40:29.699439239Z TERMINAL CHILD SAYS:   /nix/store/cfapjd2rvqrpry4grb0kljnp8bvnvfxz-python3-3.13.8
2025-11-03T08:40:29.699447044Z TERMINAL CHILD SAYS:   /nix/store/xvgdp29mjljwp3faig3m4d2gs8slw3rm-python3-3.13.8-env
2025-11-03T08:40:29.699449368Z TERMINAL CHILD SAYS:   /nix/store/ixj6jv5cr3hzbz14bhrb8x84nczvsfxv-python3.13-ephemeral-port-reserve-1.1.4
2025-11-03T08:40:29.699451743Z TERMINAL CHILD SAYS:   /nix/store/9gdljn7dxsakp9bgjgf3c8vvsmxxvwcf-python3.13-mako-1.3.10
2025-11-03T08:40:29.699464167Z TERMINAL CHILD SAYS:   /nix/store/2rkpcqslppzr4c0xls1wzq3xar7a3sxq-python3.13-markdown-3.9.0
2025-11-03T08:40:29.699467964Z TERMINAL CHILD SAYS:   /nix/store/6amgys8pb4zmj2mqs7djfksc7r7b4yy8-python3.13-markupsafe-3.0.3
2025-11-03T08:40:29.699470348Z TERMINAL CHILD SAYS:   /nix/store/jzd6ck8d8sp9jzqkdb85f1s3dh7s92sx-python3.13-packaging-25.0
2025-11-03T08:40:29.699526375Z TERMINAL CHILD SAYS:   /nix/store/a53syg4q2wk1jhw24gqnib37pkgacndy-python3.13-setuptools-80.9.0
2025-11-03T08:40:29.699533309Z TERMINAL CHILD SAYS:   /nix/store/w4bs15c5rg2llpzdvjk1amqjysnj2hpr-qrencode-4.1.1
2025-11-03T08:40:29.699535523Z TERMINAL CHILD SAYS:   /nix/store/wy4jk1cb5l00rlvjb1kgwbsxz5kggm8s-readline-8.3p1
2025-11-03T08:40:29.699537757Z TERMINAL CHILD SAYS:   /nix/store/qhmsc9xwy0f6x7ikf8byfqqdf60sc4sb-rustc-1.89.0
2025-11-03T08:40:29.699545682Z TERMINAL CHILD SAYS:   /nix/store/kgln61a78z8aj4amxgp0lyjj508xxwkr-rustc-wrapper-1.89.0
2025-11-03T08:40:29.699547967Z TERMINAL CHILD SAYS:   /nix/store/yp3v8jsixdsy3flq0j78gv69dj7j2wpn-set-java-classpath-hook
2025-11-03T08:40:29.699550191Z TERMINAL CHILD SAYS:   /nix/store/1fn733c55q1nkn1csx0f054wv2j7hdvg-shared-mime-info-2.4
2025-11-03T08:40:29.699552455Z TERMINAL CHILD SAYS:   /nix/store/gl1xc4asrjdlrh30p3s15y799f0kzhzw-soxr-0.1.3
2025-11-03T08:40:29.699555080Z TERMINAL CHILD SAYS:   /nix/store/89ixa09wikmm5mq4ksgl09167gbwv0vq-speexdsp-1.2.1
2025-11-03T08:40:29.699557385Z TERMINAL CHILD SAYS:   /nix/store/h6xv1avd5a55aa5c2d3cd069j7hlcv2y-sqlite-3.50.4
2025-11-03T08:40:29.699563086Z TERMINAL CHILD SAYS:   /nix/store/5qcd928pj1p0qxpn7lwg9prlfwsd581x-stdenv-linux
2025-11-03T08:40:29.699565400Z TERMINAL CHILD SAYS:   /nix/store/jsj1sql9id9c10sxmg7rvq3pj0f1l19b-stdenv-linux
2025-11-03T08:40:29.699583625Z TERMINAL CHILD SAYS:   /nix/store/f8plklbbq3gwkq1wfq89i3f4wy8rabzn-systemd-258
2025-11-03T08:40:29.699588885Z TERMINAL CHILD SAYS:   /nix/store/g48529av5z0vcsyl4d2wbh9kl58c7p73-systemd-minimal-258
2025-11-03T08:40:29.699604815Z TERMINAL CHILD SAYS:   /nix/store/vpjl3qrh47xmm79wbdl5ixas71wv5x3f-systemd-minimal-libs-258
2025-11-03T08:40:29.699616748Z TERMINAL CHILD SAYS:   /nix/store/m08xg2i3014r4sq4cwz7q81d47rr5zfg-tauri-2.9.1
2025-11-03T08:40:29.699618471Z TERMINAL CHILD SAYS:   /nix/store/s4gm6qhpld4mb22dzip6bng4zrzr2pby-tinysparql-3.9.2
2025-11-03T08:40:29.699814105Z TERMINAL CHILD SAYS:   /nix/store/n0qgwq0xfvvlm5vlv8j97mpb5iyv8plx-tpm2-tss-4.1.3
2025-11-03T08:40:29.699820888Z TERMINAL CHILD SAYS:   /nix/store/q7hwphvxwbiqa8fxhzkmlmbpyd67j1cq-tremor-unstable-2018-03-16
2025-11-03T08:40:29.699823403Z TERMINAL CHILD SAYS:   /nix/store/c6lkjqkkc4cl4pffj4i3l22rv4ihhpb9-tzdata-2025b
2025-11-03T08:40:29.699825738Z TERMINAL CHILD SAYS:   /nix/store/gmz3pzvyg5lq67pkbqz8cg3km7swlp18-unbound-1.24.0-lib
2025-11-03T08:40:29.699827982Z TERMINAL CHILD SAYS:   /nix/store/lbfg38p9kgm2dadwjqa7fgv0sjjh3ban-update-autotools-gnu-config-scripts-hook
2025-11-03T08:40:29.699830266Z TERMINAL CHILD SAYS:   /nix/store/2ygdmv2n5z3xz29j9bb6982adwq2vq5p-util-linux-minimal-2.41.2-lib
2025-11-03T08:40:29.699832470Z TERMINAL CHILD SAYS:   /nix/store/dlkn569krv01mj6ncsz3rx0pks7sga8s-util-linux-minimal-2.41.2-login
2025-11-03T08:40:29.699835035Z TERMINAL CHILD SAYS:   /nix/store/8xn43m18w1kbsji5f0mk8wdgdl3ys20p-util-linux-minimal-2.41.2-mount
2025-11-03T08:40:29.699837300Z TERMINAL CHILD SAYS:   /nix/store/anvkvwr6ilx9wwx46fdlyplz0mb4xhp7-util-linux-minimal-2.41.2-swap
2025-11-03T08:40:29.699843822Z TERMINAL CHILD SAYS:   /nix/store/sk1nyvzlzffrmk2xmy14rswyafhp7bz8-wayland-1.24.0
2025-11-03T08:40:29.699846157Z TERMINAL CHILD SAYS:   /nix/store/465lj8xn3vp4xfand16iqlwx1kqgc4id-wayland-1.24.0-dev
2025-11-03T08:40:29.699848481Z TERMINAL CHILD SAYS:   /nix/store/vwh7p3pd2aimkw1973hafzvrb85wal9v-wayland-protocols-1.45
2025-11-03T08:40:29.699850665Z TERMINAL CHILD SAYS:   /nix/store/9h7fpmgsjvq408bidc9p5716bas8gd7s-webkitgtk-2.50.1+abi=4.1
2025-11-03T08:40:29.699852839Z TERMINAL CHILD SAYS:   /nix/store/afffsfwwwwx2c5pmrbm6a16m4fwzrkxv-webkitgtk-2.50.1+abi=4.1-dev
2025-11-03T08:40:29.699855154Z TERMINAL CHILD SAYS:   /nix/store/wy9i5pj5zbfix1a901igi2kzp15p392i-woff2-1.0.2-lib
2025-11-03T08:40:29.699857408Z TERMINAL CHILD SAYS:   /nix/store/j0x3xjlai0sx0ca3i71i9crar9a2sgms-xdg-dbus-proxy-0.1.6
2025-11-03T08:40:29.699859733Z TERMINAL CHILD SAYS:   /nix/store/0ja5daq2yay3svg6f48spyfby7pgy5bm-xgcc-14.3.0-libgcc
2025-11-03T08:40:29.699862197Z TERMINAL CHILD SAYS:   /nix/store/89a02x09yn561193qf8py76l6z028crp-xkeyboard-config-2.45
2025-11-03T08:40:29.699864402Z TERMINAL CHILD SAYS:   /nix/store/nml7jra2yzxg133ssim80aj39f4668gc-xorgproto-2024.1
2025-11-03T08:40:29.699866756Z TERMINAL CHILD SAYS:   /nix/store/mqi9i9hx29gpsv24jqr11208yn4jfqkk-xz-5.8.1
2025-11-03T08:40:29.699868960Z TERMINAL CHILD SAYS:   /nix/store/vwx988887gsrdvg9lbg5f03sy91wrjjv-xz-5.8.1-bin
2025-11-03T08:40:29.699871184Z TERMINAL CHILD SAYS:   /nix/store/z55x0q74zldi64iwamqf8wgrm2iza5rk-zlib-1.3.1
2025-11-03T08:40:29.699873639Z TERMINAL CHILD SAYS:   /nix/store/hwqbid7b85dfdvyj0ckgi2c6a4ir653q-zlib-1.3.1-dev
2025-11-03T08:40:29.699875914Z TERMINAL CHILD SAYS:   /nix/store/mmfrs9gzbhrfgv12ff68a056yv942s21-zstd-1.5.7
2025-11-03T08:40:29.711048426Z TERMINAL CHILD SAYS: copying path '/nix/store/mnd897flngivhxnw8sxznhrcwwc9vyk3-gcc-14.3.0-libgcc' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.711780996Z TERMINAL CHILD SAYS: copying path '/nix/store/03iq7iqv9avzxhxpf791n0asqg11rj3a-gsettings-desktop-schemas-48.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.715052729Z TERMINAL CHILD SAYS: copying path '/nix/store/yp3v8jsixdsy3flq0j78gv69dj7j2wpn-set-java-classpath-hook' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.715572623Z TERMINAL CHILD SAYS: copying path '/nix/store/vwh7p3pd2aimkw1973hafzvrb85wal9v-wayland-protocols-1.45' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.716642748Z TERMINAL CHILD SAYS: copying path '/nix/store/ambacmwlhkwlx6ngxccsa9z1wdszgwjx-gnu-config-2024-01-01' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.717237806Z TERMINAL CHILD SAYS: copying path '/nix/store/9d9ysxg7y4a4gwlafry3j4jfqm5161xh-iso-codes-4.18.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.719573510Z TERMINAL CHILD SAYS: copying path '/nix/store/i5v920g9zxqigjfijjyq1iilg3imsx1w-mailcap-2.1.54' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.720471887Z TERMINAL CHILD SAYS: copying path '/nix/store/c6lkjqkkc4cl4pffj4i3l22rv4ihhpb9-tzdata-2025b' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.720704682Z TERMINAL CHILD SAYS: copying path '/nix/store/0ja5daq2yay3svg6f48spyfby7pgy5bm-xgcc-14.3.0-libgcc' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.720795265Z TERMINAL CHILD SAYS: copying path '/nix/store/nml7jra2yzxg133ssim80aj39f4668gc-xorgproto-2024.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.721182565Z TERMINAL CHILD SAYS: copying path '/nix/store/j4wxzmlx41rcbgn1hc3nxrc4jyb8lslr-dejavu-fonts-minimal-2.37' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.721185490Z TERMINAL CHILD SAYS: copying path '/nix/store/vhwd3xc29pbg0y020aavzi1pxw0xh9qx-dns-root-data-2025-04-14' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.721873736Z TERMINAL CHILD SAYS: copying path '/nix/store/v5zyzcc8slz7w73s3wpgysd4z2grz6w0-libunistring-1.4' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.721964910Z TERMINAL CHILD SAYS: copying path '/nix/store/ib29qpv4pz7i6mxpdvxv9n82s8psvrk9-linux-headers-6.16.7' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.722473693Z TERMINAL CHILD SAYS: copying path '/nix/store/0dqzmxlgkmw057ffz0cpcbszg17yfmrk-publicsuffix-list-0-unstable-2025-08-28' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.736368428Z TERMINAL CHILD SAYS: copying path '/nix/store/89a02x09yn561193qf8py76l6z028crp-xkeyboard-config-2.45' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.742065617Z TERMINAL CHILD SAYS: copying path '/nix/store/3imzxbk3rc1sd153pc8q671r88w61hhn-alsa-topology-conf-1.2.5.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.751322238Z TERMINAL CHILD SAYS: copying path '/nix/store/cgyjyrk10ax1k75ihzklxy4livrzibi8-hwdata-0.400' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.753794753Z TERMINAL CHILD SAYS: copying path '/nix/store/lbfg38p9kgm2dadwjqa7fgv0sjjh3ban-update-autotools-gnu-config-scripts-hook' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.792543210Z TERMINAL CHILD SAYS: copying path '/nix/store/ymdmkdnl1swmlyd9b9kii5khpys633f1-fontconfig-2.17.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.801124150Z TERMINAL CHILD SAYS: copying path '/nix/store/f04v56v4i3z0mrvl2npgcx5k5a792yjc-libidn2-2.3.8' from 'https://cache.nixos.org'...
2025-11-03T08:40:29.867377373Z TERMINAL CHILD SAYS: copying path '/nix/store/daamdpmaz2vjvna55ccrc30qw3qb8h6d-glibc-2.40-66' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120021747Z TERMINAL CHILD SAYS: copying path '/nix/store/px9868s6266k9bmc9pm66dd7z9vkq26x-attr-2.5.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120050342Z TERMINAL CHILD SAYS: copying path '/nix/store/ciarnmsx8lvsrmdbjddpmx0pqjrm8imb-bash-5.3p3' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120054620Z TERMINAL CHILD SAYS: copying path '/nix/store/jzjyn4d12klv4kp47c86z4dk1bksbg0q-bun-1.3.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120058267Z TERMINAL CHILD SAYS: copying path '/nix/store/9qqi70nhacrdaq6i9063cszipizvgxvy-brotli-1.1.0-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120061753Z TERMINAL CHILD SAYS: copying path '/nix/store/gpwlv1hsykscxws6h8r2cv17lkchpmwq-bzip2-1.0.8' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120072975Z TERMINAL CHILD SAYS: copying path '/nix/store/c4x1xrb923cxpqhycwdhdsfkj7yrax65-cdparanoia-III-10.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120080539Z TERMINAL CHILD SAYS: copying path '/nix/store/7m959dd1yzldvw8cxcz1qc89qy3x9csc-dav1d-1.5.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120092773Z TERMINAL CHILD SAYS: copying path '/nix/store/9xlxcg4yacdqbmihn98ilyqz54653mir-ed-1.22.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120096159Z TERMINAL CHILD SAYS: copying path '/nix/store/zzks84x50a53bsqyan7mqsac192xsjcy-expand-response-params' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120102601Z TERMINAL CHILD SAYS: copying path '/nix/store/86f8ip7shrdrrhwc12gqkspzn9vsd58m-expat-2.7.3' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120414628Z TERMINAL CHILD SAYS: copying path '/nix/store/z7a34j3xnp66rpddayyxrxwsahxccbip-gcc-14.3.0-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120514769Z TERMINAL CHILD SAYS: copying path '/nix/store/7clk3zy7lpria1v0y9in9ximf7wscva5-giflib-5.2.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120572469Z TERMINAL CHILD SAYS: copying path '/nix/store/76zn66xib0r80s5y7p0m1ba3y036sxwh-glibc-2.40-66-bin' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120581747Z TERMINAL CHILD SAYS: copying path '/nix/store/1sp8midcj4228wxi654ljz82bmr91b8b-gdbm-1.26-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120585154Z TERMINAL CHILD SAYS: copying path '/nix/store/8qnl7bdzfj61p1jy477c2wh2jlb2l666-fribidi-1.0.16' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.120591275Z TERMINAL CHILD SAYS: copying path '/nix/store/8c4l9cqqj7pixqlmljx5d495pfpw8pys-gawk-5.3.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.135741881Z TERMINAL CHILD SAYS: copying path '/nix/store/h7s2cwm56yq37xsriswrwj28b1s1hgr8-glibc-2.40-66-getent' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.138140686Z TERMINAL CHILD SAYS: copying path '/nix/store/vzj5iy2png2rs6q2kb3svzp0cnd878f1-bzip2-1.0.8-bin' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.140517899Z TERMINAL CHILD SAYS: copying path '/nix/store/3cja37awy19d63ipvgpjiksd0qcmwcl2-gmp-6.3.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.140733251Z TERMINAL CHILD SAYS: copying path '/nix/store/43lv2nr7pj7wy09qyicjq57bl209ccis-gnumake-4.4.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.142952091Z TERMINAL CHILD SAYS: copying path '/nix/store/1wqcyv7jskdksni72l93455rp903jh9m-acl-2.3.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.148225920Z TERMINAL CHILD SAYS: copying path '/nix/store/l9x5qbzawkmsm1z7k0cd754hni84lynx-fribidi-1.0.16-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.149941239Z TERMINAL CHILD SAYS: copying path '/nix/store/zppkx0lkizglyqa9h26wf495qkllrjgy-gnused-4.9' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.150534062Z TERMINAL CHILD SAYS: copying path '/nix/store/dhbbj5vc315ryrbq8vakb9sr4c8cb7jb-expat-2.7.3-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.156414621Z TERMINAL CHILD SAYS: copying path '/nix/store/h9240fq9d5ycqsqrsrssxdpkppm78q69-hyphen-2.8.8' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.163465316Z TERMINAL CHILD SAYS: copying path '/nix/store/z2rky17d63gma8q9php047za3imr59mc-getent-glibc-2.40-66' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.164404902Z TERMINAL CHILD SAYS: copying path '/nix/store/i20l7xn2a2yxdalwc2c8yp29dia5v2j7-bzip2-1.0.8-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.165009166Z TERMINAL CHILD SAYS: copying path '/nix/store/7c3v4dg0ym1vdlgbr8qhcrcagqjkads6-brotli-1.1.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.166968130Z TERMINAL CHILD SAYS: copying path '/nix/store/1xr61bijqaqy8z6c17gypkqmkijz2fq9-gnum4-1.4.20' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.173282148Z TERMINAL CHILD SAYS: copying path '/nix/store/vjj9x3dzszbzjpkzwx63z4gpypiqphzf-gzip-1.14' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.176405387Z TERMINAL CHILD SAYS: copying path '/nix/store/3m0zcl1by8ifylmgdcaa317cnhqn8q95-gnutar-1.35' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.178072253Z TERMINAL CHILD SAYS: copying path '/nix/store/0vqrw0y515015i3065r9s00jcp1cd4hy-glibc-2.40-66-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.184470421Z TERMINAL CHILD SAYS: copying path '/nix/store/9bvz2alr1k7kllrkpf5q9r94phjjanrj-json-c-0.18' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.188807730Z TERMINAL CHILD SAYS: copying path '/nix/store/rdj3lfinsxmfzyjgnmbgnir188jkg32b-keyutils-1.6.3-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.189665089Z TERMINAL CHILD SAYS: copying path '/nix/store/a91dig9wyc5hngjs98pdlhjd5v3kjjn5-lame-3.100-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.212042817Z TERMINAL CHILD SAYS: copying path '/nix/store/n043a92dgc73ynpjwm108qy56qai7qpx-lcms2-2.17' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.214866844Z TERMINAL CHILD SAYS: copying path '/nix/store/2w8myhc6j5d0jr6ql74rqx7z59myh7vk-libapparmor-4.1.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.217219000Z TERMINAL CHILD SAYS: copying path '/nix/store/qh7a0iqg2r1xi2dmrj4gvrhaxnjwh05s-libcap-2.76-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.217905291Z TERMINAL CHILD SAYS: copying path '/nix/store/zkkifqz1kg2x22pi8xkmff1xr05cvgfd-libcap-2.76-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.218571174Z TERMINAL CHILD SAYS: copying path '/nix/store/hxns4m9anvw3gzviknnl3lz9sd7i2xz9-isl-0.20' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.223411936Z TERMINAL CHILD SAYS: copying path '/nix/store/r5dnrkpnds4xi52cdwakbjvvx049cj3x-brotli-1.1.0-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.227516490Z TERMINAL CHILD SAYS: copying path '/nix/store/215bky9xwd6xz3q6mfl3vf9pgw0nhr48-db-4.8.30' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.228253789Z TERMINAL CHILD SAYS: copying path '/nix/store/fgsb4m0lvs9cydjwy982vd6jsrvwzrfp-fftw-single-3.3.10' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.239355036Z TERMINAL CHILD SAYS: copying path '/nix/store/m5zldis61kjiylqpxf7jaxs0jsmfq6j4-gettext-0.25.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.240822811Z TERMINAL CHILD SAYS: copying path '/nix/store/j9sgc900ww49shgx3nmf7irrwk8ak9sy-gmp-with-cxx-6.3.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.242994341Z TERMINAL CHILD SAYS: copying path '/nix/store/sd9c9h940yv36386mvyq2vqmyv80qnsc-gmp-with-cxx-6.3.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.270684352Z TERMINAL CHILD SAYS: copying path '/nix/store/r1mhx9z0ysd2kvlha5jd5h0bg448r53r-graphite2-1.3.14' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.271976522Z TERMINAL CHILD SAYS: copying path '/nix/store/1k32fplw8wsbc4rv7gs5yb3nlwds07yn-icu4c-76.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.276051420Z TERMINAL CHILD SAYS: copying path '/nix/store/1ij09ywr3axvf2mi5k92mqq3jk5k8q35-imath-3.2.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.279270933Z TERMINAL CHILD SAYS: copying path '/nix/store/y2f1j26i71h11cyfq97mjz2wqy7xyvas-lerc-4.0.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.291904147Z TERMINAL CHILD SAYS: copying path '/nix/store/fa8jvvjyqdrhy28y7jirakq1gddi2j67-libbacktrace-0-unstable-2024-03-02' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.300965946Z TERMINAL CHILD SAYS: copying path '/nix/store/qbgkf29pvmhzvss8kwgfbwxrqq1b338k-libcap-ng-0.8.5' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.307048491Z TERMINAL CHILD SAYS: copying path '/nix/store/rv15l5mn1bl4dfa5mgx4q0rzvnmpk2l7-libcbor-0.13.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.316316805Z TERMINAL CHILD SAYS: copying path '/nix/store/lbf3iacxyxkspzaq63shy7pb7lnqabw0-glibc-iconv-2.40' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.320035792Z TERMINAL CHILD SAYS: copying path '/nix/store/13dgpm5hgrmgawc2930zjrb8r3xpbycc-libdaemon-0.14' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.339667132Z TERMINAL CHILD SAYS: copying path '/nix/store/zn3mn6wrp3waqyw67c4jm0janv765dg7-libdatrie-2019-12-20-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.347404990Z TERMINAL CHILD SAYS: copying path '/nix/store/9b191zr6lmw1si5709b54wjb3420srs6-libdeflate-1.24' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.353518284Z TERMINAL CHILD SAYS: copying path '/nix/store/qbcv2s90l16l2ycp684pd2qvg29imm25-libevdev-1.13.4' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.355643495Z TERMINAL CHILD SAYS: copying path '/nix/store/xs8scz9w9jp4hpqycx3n3bah5y07ymgj-coreutils-9.8' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.356281715Z TERMINAL CHILD SAYS: copying path '/nix/store/jh25mz26l8ihb96l4sivv5nx9jswavk2-audit-4.1.2-unstable-2025-09-06-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.361358147Z TERMINAL CHILD SAYS: copying path '/nix/store/00qkznrigrh3axfkx2zlb9dxbf3p976m-gmp-with-cxx-6.3.0-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.372808551Z TERMINAL CHILD SAYS: copying path '/nix/store/l8p6hw089sni0gq16c3xyh3nzpws9wz3-libevent-2.1.12' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.373581679Z TERMINAL CHILD SAYS: copying path '/nix/store/cyw33ds8cfwj1c6740llq1mzk4iinspp-libffi-3.5.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.374356800Z TERMINAL CHILD SAYS: copying path '/nix/store/xpwg3r0dcmn431h2ms1j0zq66ag3qsb7-graphite2-1.3.14-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.382989008Z TERMINAL CHILD SAYS: copying path '/nix/store/hk3mw2y5kwl2p6d92pp2vq4i3ncydqhx-libgpg-error-1.55' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.387085006Z TERMINAL CHILD SAYS: copying path '/nix/store/0j8a2izaid7g5ny14avyfzbmzw4csxrp-libice-1.1.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.392409072Z TERMINAL CHILD SAYS: copying path '/nix/store/gdfk1rph83bvw311jq02br1zy2krcmaf-libjpeg-turbo-3.1.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.403394206Z TERMINAL CHILD SAYS: copying path '/nix/store/4289fvlrw98mni47sncsj42cj8qzy2dz-libmpg123-1.33.3' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.410715900Z TERMINAL CHILD SAYS: copying path '/nix/store/pjsx5mlmaxg7y54j3wrgb6hm4xmp6asd-libogg-1.3.6' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.416597060Z TERMINAL CHILD SAYS: copying path '/nix/store/mbv6dywix2napq4207jw8cbqm6r1a3v6-libopus-1.5.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.429958666Z TERMINAL CHILD SAYS: copying path '/nix/store/2szv0jprnx4aga89siana56n3skmn02q-libpaper-1.1.29' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.430369201Z TERMINAL CHILD SAYS: copying path '/nix/store/z0hijbjl01x3xwqwmabddhj7l9nm7zy5-libffi-3.5.2-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.439317042Z TERMINAL CHILD SAYS: copying path '/nix/store/30s8lvymqlfxvcdcm35nd0qrk6hp2bm9-libpsl-0.21.5' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.441732979Z TERMINAL CHILD SAYS: copying path '/nix/store/p8y71rgzdf9rvwnf1mss0mhgrvnsck6l-libseccomp-2.6.0-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.448359143Z TERMINAL CHILD SAYS: copying path '/nix/store/zqma24cl2d96xbgqd97jkphnc9x1w5la-libice-1.1.2-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.453523623Z TERMINAL CHILD SAYS: copying path '/nix/store/24hlknxzqjwkq6kcx5f7y0i95j8s77qq-libsigc++-2.12.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.461403243Z TERMINAL CHILD SAYS: copying path '/nix/store/kkpqx48p7v5w8y32326innjq43b9ccy8-libtasn1-4.20.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.465246067Z TERMINAL CHILD SAYS: copying path '/nix/store/slb4xicd377d1i8xhjmjy513wy2v123y-libthai-0.1.29' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.476077388Z TERMINAL CHILD SAYS: copying path '/nix/store/wm4wszk9k1jsk0v1hx08scp9lkar231i-flac-1.5.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.483490937Z TERMINAL CHILD SAYS: copying path '/nix/store/7ql4x9i7w7ihxw23vkanvcvrvqhay23c-diffutils-3.12' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.483745744Z TERMINAL CHILD SAYS: copying path '/nix/store/qqvfnxa9jg71wp4hfg1l63r4m78iwvl9-findutils-4.10.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.485034056Z TERMINAL CHILD SAYS: copying path '/nix/store/hp93vykrzvv3v618dfhai1b1cgsvi03l-libtheora-1.2.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.491381347Z TERMINAL CHILD SAYS: copying path '/nix/store/rjp24mi9aclcf4cng0bmfilwfbfvmlnm-libtool-2.5.4-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.495774924Z TERMINAL CHILD SAYS: copying path '/nix/store/z2kmg77hr9h1bf1f7cd6iq6hqv025kmq-libassuan-3.0.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.497666990Z TERMINAL CHILD SAYS: copying path '/nix/store/j3i2vh7fmimh4mqv136zpzfb6f03wq99-libgcrypt-1.11.2-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.501777426Z TERMINAL CHILD SAYS: copying path '/nix/store/fllypq9986n7ai5vrwnlyfp8xlg9snrg-libvmaf-3.0.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.504278977Z TERMINAL CHILD SAYS: copying path '/nix/store/q7w8ckvdjrr238nvvb4f4g0ismbj2016-libvorbis-1.3.7' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.506487377Z TERMINAL CHILD SAYS: copying path '/nix/store/hdy8y6irf4icxc9ijyls9zgz0xw1q70j-libjpeg-turbo-3.1.2-bin' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.515885579Z TERMINAL CHILD SAYS: copying path '/nix/store/yilas5a34nk2ljd7wzgd4hq3kw7577y8-libsigc++-2.12.1-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.516635392Z TERMINAL CHILD SAYS: copying path '/nix/store/0bzvfigj8g5fsl3vfclfmfqczzchqqgh-libxau-1.0.12' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.525812592Z TERMINAL CHILD SAYS: copying path '/nix/store/rzcr0x771wci7h5yqbmd2zvb8fkik3da-libxcrypt-4.4.38' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.555788882Z TERMINAL CHILD SAYS: copying path '/nix/store/f43fvhams46s7adlapld7mwk2x2n2i2w-libxdmcp-1.1.5' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.567285845Z TERMINAL CHILD SAYS: copying path '/nix/store/avva5jz4vnkxxzdi8bbai3yq9476l69b-libxml2-2.15.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.572562019Z TERMINAL CHILD SAYS: copying path '/nix/store/7i1g818nbkln9k9qfc4bqjs1c9xzb6lr-libyuv-1908' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.572882100Z TERMINAL CHILD SAYS: copying path '/nix/store/psd6a1kxjs4xyrqxy623s2948k0y5ash-libxau-1.0.12-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.579339742Z TERMINAL CHILD SAYS: copying path '/nix/store/bkqmnfjxz8gx26n665akbdac31dp4i92-lndir-1.0.5' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.580387956Z TERMINAL CHILD SAYS: copying path '/nix/store/ig6a9qcxa2rxr0xrbgiclk8rsv4bnvhz-lz4-1.10.0-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.588105145Z TERMINAL CHILD SAYS: copying path '/nix/store/rqlax78a0m20s2awdj48wpiv4llb1dyj-lzo-2.10' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.589386644Z TERMINAL CHILD SAYS: copying path '/nix/store/sz6wl3f9hdlmkj141mg0p4lzqf8h3b91-mpdecimal-4.0.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.597400260Z TERMINAL CHILD SAYS: copying path '/nix/store/dg2ylz80v4rkzcdy13qc7a60jqh0k6ps-mpfr-4.2.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.598783663Z TERMINAL CHILD SAYS: copying path '/nix/store/s58723hvjaaq0qs3h61mn64mwp7044wj-ncurses-6.5' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.609876033Z TERMINAL CHILD SAYS: copying path '/nix/store/3viqfz5fgc4igidi119qszghfnhl0gsf-ncurses-abi5-compat-6.5' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.610568336Z TERMINAL CHILD SAYS: copying path '/nix/store/cwlpvpbqfnc6hrjplk32y9alscragn21-libxcb-1.17.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.611812634Z TERMINAL CHILD SAYS: copying path '/nix/store/mfnqd0l258v2vdyxynbw2dq129z7sad3-libjpeg-turbo-3.1.2-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.612819418Z TERMINAL CHILD SAYS: copying path '/nix/store/9l72mv99c6gw187f6ihf0f8g31min921-libaom-3.12.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.613190738Z TERMINAL CHILD SAYS: copying path '/nix/store/d5mgy3a1v3dx379wz90nwkl9pigw1wla-libsndfile-1.2.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.617246139Z TERMINAL CHILD SAYS: copying path '/nix/store/md4qx0kasv8rl6lgmhgl08d2l1x5vcli-nettle-3.10.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.617676772Z TERMINAL CHILD SAYS: copying path '/nix/store/5gn6gxwj5z9liir7vpr78h0rd56dfhri-nghttp2-1.67.1-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.626595337Z TERMINAL CHILD SAYS: copying path '/nix/store/jvrplmhg6qfj6m21xrf7adb8cixbfj4q-nghttp3-1.12.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.630702496Z TERMINAL CHILD SAYS: copying path '/nix/store/g7p29n9wh3vkqw08x5903a4jldmcd7ng-npth-1.8' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.630983764Z TERMINAL CHILD SAYS: copying path '/nix/store/28wpckwf8n72x56alqcgb6ka7sg6vzmf-openexr-3.3.5' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.631611754Z TERMINAL CHILD SAYS: copying path '/nix/store/llswcygvgv9x2sa3z6j7i0g5iqqmn5gn-openssl-3.6.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.638363107Z TERMINAL CHILD SAYS: copying path '/nix/store/h2i1ipwfm9vryc0mmcb47zqx3pgjqrlf-orc-0.4.41' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.644633421Z TERMINAL CHILD SAYS: copying path '/nix/store/s4mdinbgcqci35a9jd2iv30yyvv6dhwv-libmpc-1.3.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.647156664Z TERMINAL CHILD SAYS: copying path '/nix/store/1xj3zlgsv40gbhc0fxm0fphxsd4b7l7k-p11-kit-0.25.9' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.648253029Z TERMINAL CHILD SAYS: copying path '/nix/store/0bhv7asksrwac04m9vjiqs2hdrm2jrc4-libx11-1.8.12' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.658504121Z TERMINAL CHILD SAYS: copying path '/nix/store/27czksni7m3kji791lvfdl40n99f71q8-libxcb-1.17.0-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.662218490Z TERMINAL CHILD SAYS: copying path '/nix/store/miap8jjp87z0gibkrzh68lw2w8kzy4yx-patch-2.8' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.664110876Z TERMINAL CHILD SAYS: copying path '/nix/store/85n78yrssyfc65f32yxpqqcpzkgbjv8c-patchelf-0.15.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.670841580Z TERMINAL CHILD SAYS: copying path '/nix/store/551zb2428yaxxivsw16kvi6vp7p9xch5-gnupg-2.4.8' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.671557618Z TERMINAL CHILD SAYS: copying path '/nix/store/2mxwf1zi8gxzmynnv9j903igzimmm8zj-pcre2-10.46' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.691528817Z TERMINAL CHILD SAYS: copying path '/nix/store/84cci28s2y76hmvkk2dacj5skq8rvzbz-nuspell-5.1.6-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.695045468Z TERMINAL CHILD SAYS: copying path '/nix/store/pscivv027wifj12zyjrps20j192jvy7y-pcsclite-2.3.0-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.699671810Z TERMINAL CHILD SAYS: copying path '/nix/store/zx88hmmi1an1gfyrfbzm4ga77qii30d5-pixman-0.46.4' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.707353802Z TERMINAL CHILD SAYS: copying path '/nix/store/800by8bylpwpl0kv4hcrg22534ipcxfq-pkg-config-0.29.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.712308772Z TERMINAL CHILD SAYS: copying path '/nix/store/w4bs15c5rg2llpzdvjk1amqjysnj2hpr-qrencode-4.1.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.713592315Z TERMINAL CHILD SAYS: copying path '/nix/store/gl1xc4asrjdlrh30p3s15y799f0kzhzw-soxr-0.1.3' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.716730533Z TERMINAL CHILD SAYS: copying path '/nix/store/8d89g3ldfhigpdn9vhrdnwfv5rnx0dl3-libxslt-1.1.43' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.722143307Z TERMINAL CHILD SAYS: copying path '/nix/store/89ixa09wikmm5mq4ksgl09167gbwv0vq-speexdsp-1.2.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.722923499Z TERMINAL CHILD SAYS: copying path '/nix/store/q7hwphvxwbiqa8fxhzkmlmbpyd67j1cq-tremor-unstable-2018-03-16' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.727180695Z TERMINAL CHILD SAYS: copying path '/nix/store/gmz3pzvyg5lq67pkbqz8cg3km7swlp18-unbound-1.24.0-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.728641647Z TERMINAL CHILD SAYS: copying path '/nix/store/20q72vi8wdb7j6p9sdnpi32477j6nv2z-libx11-1.8.12-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.730429805Z TERMINAL CHILD SAYS: copying path '/nix/store/j7rzi5zr585pfk6mwgqrz48mmkyavsn9-libxcomposite-0.4.6' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.733872204Z TERMINAL CHILD SAYS: copying path '/nix/store/pxamnydq8sd9jkrdwqwbl6viaz8lh3p9-libxext-1.3.6' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.734169963Z TERMINAL CHILD SAYS: copying path '/nix/store/9hx1q5ci61ixmrza4w2r4by2fp20p88v-libxfixes-6.0.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.736089802Z TERMINAL CHILD SAYS: copying path '/nix/store/kms5qcvj9zvg5hb49mdydni5y7i7d1fz-libxrender-0.9.12' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.738572677Z TERMINAL CHILD SAYS: copying path '/nix/store/2ygdmv2n5z3xz29j9bb6982adwq2vq5p-util-linux-minimal-2.41.2-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.739594761Z TERMINAL CHILD SAYS: copying path '/nix/store/dlkn569krv01mj6ncsz3rx0pks7sga8s-util-linux-minimal-2.41.2-login' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.741759959Z TERMINAL CHILD SAYS: copying path '/nix/store/22r4s6lqhl43jkazn51f3c18qwk894g4-gnugrep-3.12' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.742619612Z TERMINAL CHILD SAYS: copying path '/nix/store/q7xpf2mw8n5x8gqmbjbm62b3m0wdv6wm-libselinux-3.8.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.743518099Z TERMINAL CHILD SAYS: copying path '/nix/store/0skggkamysbh0ksc3582lb69wzrpabcg-pkg-config-wrapper-0.29.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.743724032Z TERMINAL CHILD SAYS: copying path '/nix/store/sk1nyvzlzffrmk2xmy14rswyafhp7bz8-wayland-1.24.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.745800010Z TERMINAL CHILD SAYS: copying path '/nix/store/wy9i5pj5zbfix1a901igi2kzp15p392i-woff2-1.0.2-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.746943736Z TERMINAL CHILD SAYS: copying path '/nix/store/mqi9i9hx29gpsv24jqr11208yn4jfqkk-xz-5.8.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.747356365Z TERMINAL CHILD SAYS: copying path '/nix/store/z55x0q74zldi64iwamqf8wgrm2iza5rk-zlib-1.3.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.747668241Z TERMINAL CHILD SAYS: copying path '/nix/store/as2rg79vk4z7frb7hy27nmadc3fp1a4j-libglvnd-1.7.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.749396343Z TERMINAL CHILD SAYS: copying path '/nix/store/pp90c5bnc5m02m1k8zl7kn8fy0dcyvxs-libxdamage-1.1.6' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.754850758Z TERMINAL CHILD SAYS: copying path '/nix/store/4src5907dyr0wa0yh9lmq3w0mvlkcdlr-libxcursor-1.2.3' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.755687106Z TERMINAL CHILD SAYS: copying path '/nix/store/gm9mjpm5y5kqnximvnqspk8x4ljk92kv-krb5-1.22.1-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.758938560Z TERMINAL CHILD SAYS: copying path '/nix/store/l5rpw5ixdwfj8r1j0r6hgframa11zg9a-libtpms-0.10.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.760828412Z TERMINAL CHILD SAYS: copying path '/nix/store/c70mx04ih0h6lnyqji8hgh7q1hgwcg59-libxext-1.3.6-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.761104540Z TERMINAL CHILD SAYS: copying path '/nix/store/mq0lwzxs972sldhnplpdqa35638kdba8-libxfixes-6.0.2-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.762220032Z TERMINAL CHILD SAYS: copying path '/nix/store/ha8dndbjyc5aq2krlm139hy1fh921bpa-libxi-1.8.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.762380509Z TERMINAL CHILD SAYS: copying path '/nix/store/myb8idv24r607ff8zgg5d0n3291mrs3p-binutils-2.44-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.768322525Z TERMINAL CHILD SAYS: copying path '/nix/store/46zn8caldpg6425h98bbc5rvrl5hwc8i-cracklib-2.10.3' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.769808124Z TERMINAL CHILD SAYS: copying path '/nix/store/dja5qb5q8nlyfc6wl49xmm6sg9hq052z-file-5.45' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.770484276Z TERMINAL CHILD SAYS: copying path '/nix/store/n686xm9c2ak4x02pj9izvkm0zx7ilwir-file-5.45' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.771797596Z TERMINAL CHILD SAYS: copying path '/nix/store/5q1fbk4jgwm1zi3fvaa1gx5djd9f3l4s-bubblewrap-0.11.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.773996088Z TERMINAL CHILD SAYS: copying path '/nix/store/ffrg0560kj0066s4k9pznjand907nlnz-gcc-14.3.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.775264252Z TERMINAL CHILD SAYS: copying path '/nix/store/dax6nypwbylg4cbp18mpgl6dpz7d09vc-gnutls-3.8.10' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.775911248Z TERMINAL CHILD SAYS: copying path '/nix/store/nn514v415svjy855qip3b1m7vf241frb-hunspell-1.7.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.776646143Z TERMINAL CHILD SAYS: copying path '/nix/store/4z66ad4phbjkmkb8h0cyr6pls8q9l84a-glib-2.84.4' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.777545853Z TERMINAL CHILD SAYS: copying path '/nix/store/389m1khqrac9pnb70bpr27fx47bsarkk-libpciaccess-0.18.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.783475876Z TERMINAL CHILD SAYS: copying path '/nix/store/x23lssxwyj35r3d3y1x12bs3xgg84jz5-libpng-apng-1.6.50' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.784058910Z TERMINAL CHILD SAYS: copying path '/nix/store/9a5cgg8a3b0gmr1gjhb55vcn969p619n-libepoxy-1.5.10' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.790450075Z TERMINAL CHILD SAYS: copying path '/nix/store/zxd9sjrf10s65hfxrb08027bajplg5ks-libglvnd-1.7.0-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.796046080Z TERMINAL CHILD SAYS: copying path '/nix/store/9lzskrzabmn49hldrh55ff1vazb3pn3s-libsm-1.2.6' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.797725630Z TERMINAL CHILD SAYS: copying path '/nix/store/mlkib9x3s71ykinpld8gmyaymy6ml0lq-libssh2-1.11.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.802065023Z TERMINAL CHILD SAYS: copying path '/nix/store/3s2kbq3h0s5ysjacir21jj18q7zsggb5-libdrm-2.4.126' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.802948502Z TERMINAL CHILD SAYS: copying path '/nix/store/pywm946z4l3fwja1jaqcxqn2kf6q2zmj-libunwind-1.8.3' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.808319868Z TERMINAL CHILD SAYS: copying path '/nix/store/swamricxmcsgbc1lpmm5wrn40v206z2k-libxcomposite-0.4.6-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.815895015Z TERMINAL CHILD SAYS: copying path '/nix/store/416ykpc2bksb90sd1ia8cybxb3p83mrd-binutils-2.44' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.815967444Z TERMINAL CHILD SAYS: copying path '/nix/store/psvw7vs0h8kfggxjxlscsv8hl9189768-freetype-2.13.3' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.817597198Z TERMINAL CHILD SAYS: copying path '/nix/store/vb5a0cp9npq3935fblc25abd5dw4zijv-libsm-1.2.6-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.820217917Z TERMINAL CHILD SAYS: copying path '/nix/store/q22jkfp1xflzzjfigp5lmd15ffmhv0vj-libwebp-1.6.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.824435147Z TERMINAL CHILD SAYS: copying path '/nix/store/b4pcdy9zqngjk0c6ylj1l488wqcpadba-libxcursor-1.2.3-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.828654300Z TERMINAL CHILD SAYS: copying path '/nix/store/whqdf3pw9mkrbldxg53jx0ci123v9n03-libxdamage-1.1.6-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.830475712Z TERMINAL CHILD SAYS: copying path '/nix/store/x4srm2fvqr2rnh4pc7sy43y4b0lgxc3h-libxi-1.8.2-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.831374960Z TERMINAL CHILD SAYS: copying path '/nix/store/8gaidj94ya4br0p3kqpklzyfc0yxhqgv-gperftools-2.17.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.834245336Z TERMINAL CHILD SAYS: copying path '/nix/store/87y5kmz5xz3q1an2drl5w3lnnn2x3rn2-libxinerama-1.1.5' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.842181233Z TERMINAL CHILD SAYS: copying path '/nix/store/drv82296paldrpih02xgs3rhdbfbbm0i-libxkbcommon-1.11.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.851724362Z TERMINAL CHILD SAYS: copying path '/nix/store/jhlkv4bzayivpphsls02fb27dyx7xma6-libmicrohttpd-1.0.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.859147008Z TERMINAL CHILD SAYS: copying path '/nix/store/jpl6b65bf384wqcwbjachl84cww1cm71-libxrandr-1.5.4' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.869654720Z TERMINAL CHILD SAYS: copying path '/nix/store/xgc6bxmjmsw5qd8yfr22cqc8x215j8cs-libxrender-0.9.12-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.870047421Z TERMINAL CHILD SAYS: copying path '/nix/store/c6ccfpn6zzjmdna716shx99q7wnb0qzz-libxtst-1.2.5' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.877877115Z TERMINAL CHILD SAYS: copying path '/nix/store/dv3kfv9yfxjz01prig9vkxminwvafn7x-libdrm-2.4.126-bin' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.881306238Z TERMINAL CHILD SAYS: copying path '/nix/store/h9d5jynl2g9kpwbphvlc4w0730lqsqw9-libxv-1.0.13' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.881802737Z TERMINAL CHILD SAYS: copying path '/nix/store/krcdpgjd3h5qdpiz1iar1krffwx6sn2j-llvm-21.1.2-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.885077837Z TERMINAL CHILD SAYS: copying path '/nix/store/lnykqqapknvsnm36ysviyd5hp1fy4add-ngtcp2-1.15.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.888264257Z TERMINAL CHILD SAYS: copying path '/nix/store/hxq8dx7vf718nahkk5kk8nw540f6l9vd-openjdk-headless-21.0.9+8' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.913631017Z TERMINAL CHILD SAYS: copying path '/nix/store/27hzlciba186v64g6c50p0kgdc7rdw84-libxinerama-1.1.5-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.914328450Z TERMINAL CHILD SAYS: copying path '/nix/store/wlh6plymkd971amrm339p4jg9mk48w4q-openssl-3.6.0-bin' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.915805102Z TERMINAL CHILD SAYS: copying path '/nix/store/37pqcmv5hn278m1anryngfnia3862iqc-fontconfig-2.17.1-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.923710772Z TERMINAL CHILD SAYS: copying path '/nix/store/g3rba3ad94lxlrz8i1ihrz93fx8fn5i8-dconf-0.40.0-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.925823359Z TERMINAL CHILD SAYS: copying path '/nix/store/ji3yqx69njlcrfyc2ai6jr0m2f7l2qcj-glib-2.84.4-bin' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.927302296Z TERMINAL CHILD SAYS: copying path '/nix/store/xq6cf12kyh67d1hhvz0bjlf3p98r5sni-glibmm-2.66.8' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.934173077Z TERMINAL CHILD SAYS: copying path '/nix/store/wginc6v2hlms1fljpaxsgr4fjf5lxmky-graphene-1.10.8' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.950877743Z TERMINAL CHILD SAYS: copying path '/nix/store/r8668cags6b1cmbf1x37clwknr0l6c16-harfbuzz-12.1.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.952360808Z TERMINAL CHILD SAYS: copying path '/nix/store/ym5dscrbxs898v2schgy50gp1jsv4s27-harfbuzz-icu-12.1.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.955232165Z TERMINAL CHILD SAYS: copying path '/nix/store/whv0jsm1r8j7g9x09pp64zxinsl3an2v-json-glib-1.10.8' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.966613617Z TERMINAL CHILD SAYS: copying path '/nix/store/6kr8bmdflzw34j7n388f5z7m3w6ra5yl-libsecret-0.21.7' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.979539942Z TERMINAL CHILD SAYS: copying path '/nix/store/5rp02cimdx9nb8ar67i2ykjgx2h3zxaz-libxrandr-1.5.4-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.979655333Z TERMINAL CHILD SAYS: copying path '/nix/store/kifsc9q6vlw01ic5nyk1gipnvmy1iij2-perl-5.40.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.988732320Z TERMINAL CHILD SAYS: copying path '/nix/store/qy6wc8j2pnsi5hp7h8xrjy85a6fzs47d-libdrm-2.4.126-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:30.991253880Z TERMINAL CHILD SAYS: copying path '/nix/store/wy4jk1cb5l00rlvjb1kgwbsxz5kggm8s-readline-8.3p1' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.024329183Z TERMINAL CHILD SAYS: copying path '/nix/store/1fn733c55q1nkn1csx0f054wv2j7hdvg-shared-mime-info-2.4' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.030045137Z TERMINAL CHILD SAYS: copying path '/nix/store/m0ipz6pk73j3hh5krwpfpkwmgwdz2kjf-cairo-1.18.4' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.032996988Z TERMINAL CHILD SAYS: copying path '/nix/store/4gk5hnw626ibg3jzvh78706hih6niwb5-fontconfig-2.17.1-bin' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.033080708Z TERMINAL CHILD SAYS: copying path '/nix/store/qx9x0w7qw61lb3b0vl17sid8mzb9xays-libxft-2.3.9' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.062185813Z TERMINAL CHILD SAYS: copying path '/nix/store/4vm27ldxmphlgyj3vf1h7dlgvj5hvj0w-openssl-3.6.0-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.068622565Z TERMINAL CHILD SAYS: copying path '/nix/store/h6xv1avd5a55aa5c2d3cd069j7hlcv2y-sqlite-3.50.4' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.070085992Z TERMINAL CHILD SAYS: copying path '/nix/store/918ldr9axgh5kdmpp5fnj2n37pyghwbx-binutils-wrapper-2.44' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.083610350Z TERMINAL CHILD SAYS: copying path '/nix/store/vpjl3qrh47xmm79wbdl5ixas71wv5x3f-systemd-minimal-libs-258' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.086322583Z TERMINAL CHILD SAYS: copying path '/nix/store/8xn43m18w1kbsji5f0mk8wdgdl3ys20p-util-linux-minimal-2.41.2-mount' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.093090949Z TERMINAL CHILD SAYS: copying path '/nix/store/anvkvwr6ilx9wwx46fdlyplz0mb4xhp7-util-linux-minimal-2.41.2-swap' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.093555927Z TERMINAL CHILD SAYS: copying path '/nix/store/465lj8xn3vp4xfand16iqlwx1kqgc4id-wayland-1.24.0-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.098698265Z TERMINAL CHILD SAYS: copying path '/nix/store/j0x3xjlai0sx0ca3i71i9crar9a2sgms-xdg-dbus-proxy-0.1.6' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.099104472Z TERMINAL CHILD SAYS: copying path '/nix/store/1i90vxb1qizk37bjarnw8i2747hyzi87-mesa-libgbm-25.1.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.101009583Z TERMINAL CHILD SAYS: copying path '/nix/store/fdjz8wqw1yfh3pb58vrsswc30qwz42mx-bash-interactive-5.3p3' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.127723458Z TERMINAL CHILD SAYS: copying path '/nix/store/izaxd55idp7vqyxsw8kci0y4d12zbc7h-harfbuzz-12.1.0-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.143140483Z TERMINAL CHILD SAYS: copying path '/nix/store/vwx988887gsrdvg9lbg5f03sy91wrjjv-xz-5.8.1-bin' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.150143336Z TERMINAL CHILD SAYS: copying path '/nix/store/hwqbid7b85dfdvyj0ckgi2c6a4ir653q-zlib-1.3.1-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.151612444Z TERMINAL CHILD SAYS: copying path '/nix/store/mmfrs9gzbhrfgv12ff68a056yv942s21-zstd-1.5.7' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.165036440Z TERMINAL CHILD SAYS: copying path '/nix/store/dpwppqwbm76q7h1gk8mv0mg4ylf4b551-gobject-introspection-1.84.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.165042161Z TERMINAL CHILD SAYS: copying path '/nix/store/qa1wp9slzzsrx5a0ikw1068bna1zp4kq-pango-1.56.4' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.202535357Z TERMINAL CHILD SAYS: copying path '/nix/store/5qcd928pj1p0qxpn7lwg9prlfwsd581x-stdenv-linux' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.208907114Z TERMINAL CHILD SAYS: copying path '/nix/store/1hkdki45cpkpkmszjm3mafac1igj6qyf-libpng-apng-1.6.50-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.213439717Z TERMINAL CHILD SAYS: copying path '/nix/store/h1kim5mbyz1hl6p3vpzppvp8k6qw9zvs-libsoup-3.6.5' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.213489292Z TERMINAL CHILD SAYS: copying path '/nix/store/cfapjd2rvqrpry4grb0kljnp8bvnvfxz-python3-3.13.8' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.237029842Z TERMINAL CHILD SAYS: copying path '/nix/store/5p439vw4wsw6v8lpcprfkpggf06mih0w-libfido2-1.16.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.237041234Z TERMINAL CHILD SAYS: copying path '/nix/store/mvnwah4nbds1xkqh5gjnfh2c2zql0w24-libgudev-238' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.237044360Z TERMINAL CHILD SAYS: copying path '/nix/store/nfkkf693iqzxx2jdnh55bfsj7snrla6s-libusb-1.0.29' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.237651430Z TERMINAL CHILD SAYS: copying path '/nix/store/7scf43qqbxn99zsw0mpxhb3b1qx79537-linux-pam-1.7.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.259344419Z TERMINAL CHILD SAYS: copying path '/nix/store/8vhzc1c2abrxlinspgf1f80kj76pwji1-lvm2-2.03.35-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.274463374Z TERMINAL CHILD SAYS: copying path '/nix/store/8np9zvwqmwsnbkbrwm8x7jq4ygdkjz5g-curl-8.16.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.274470698Z TERMINAL CHILD SAYS: copying path '/nix/store/xid87dp4jrdv1q4lsj4vc58z4jmy3rxc-kbd-2.9.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.279707066Z TERMINAL CHILD SAYS: copying path '/nix/store/nhvp4p3wbssm9dizdi49jqxjnji0i5nl-kexec-tools-2.0.31' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.282935386Z TERMINAL CHILD SAYS: copying path '/nix/store/1lxz6lha7nyyidk25vvi1wq7lj4zraqp-kmod-31' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.289624490Z TERMINAL CHILD SAYS: copying path '/nix/store/i6asc7b7ws92inj5bqvmdbcs3n77dknz-gobject-introspection-wrapped-1.84.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.296315838Z TERMINAL CHILD SAYS: copying path '/nix/store/szr2kik2x703mls021za2zl1yx63pd5v-kmod-31-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.314335357Z TERMINAL CHILD SAYS: copying path '/nix/store/4jqzvap58i2awkcrq47cb6v8vgc1bqwl-hidapi-0.15.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.337417100Z TERMINAL CHILD SAYS: copying path '/nix/store/104x1y8lq59bnmh71vcvym57grcdzc9b-freetype-2.13.3-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.346416149Z TERMINAL CHILD SAYS: copying path '/nix/store/nmp4851gz4791xw2rdc85sz8ja5af8yi-libarchive-3.8.1-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.348455937Z TERMINAL CHILD SAYS: copying path '/nix/store/7hx0a3jr8925qr8xg2fgk0y0z9adlz47-libtiff-4.7.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.351644792Z TERMINAL CHILD SAYS: copying path '/nix/store/maj66i9hmpwqqhd6ifrqz4vxz3hlxfak-pango-1.56.4-bin' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.362713426Z TERMINAL CHILD SAYS: copying path '/nix/store/m08xg2i3014r4sq4cwz7q81d47rr5zfg-tauri-2.9.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.365387156Z TERMINAL CHILD SAYS: copying path '/nix/store/r3903rxfhzcmxffbvvddb75wna0xiacj-libpwquality-1.4.5-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.370669922Z TERMINAL CHILD SAYS: copying path '/nix/store/px7wavb856i9y2n0rn4y9x3j0b2sdr72-cryptsetup-2.8.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.385066246Z TERMINAL CHILD SAYS: copying path '/nix/store/x3s2z9z6ssgpf41lrfndjd7mparrc0ia-libmanette-0.2.13' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.389783171Z TERMINAL CHILD SAYS: copying path '/nix/store/2qnmmnjdh0nxp0i2wahyz7dqlgbyqvj8-alsa-ucm-conf-1.2.14' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.396676145Z TERMINAL CHILD SAYS: copying path '/nix/store/9yyfg7f6d9v53cw7rn090d6dfsg3vld0-elfutils-0.193' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.409198427Z TERMINAL CHILD SAYS: copying path '/nix/store/n0qgwq0xfvvlm5vlv8j97mpb5iyv8plx-tpm2-tss-4.1.3' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.440869917Z TERMINAL CHILD SAYS: copying path '/nix/store/g48529av5z0vcsyl4d2wbh9kl58c7p73-systemd-minimal-258' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.445030469Z TERMINAL CHILD SAYS: copying path '/nix/store/ip8lx91f7w540zinadr4zk32xi1hq5ky-fontconfig-2.17.1-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.460422907Z TERMINAL CHILD SAYS: copying path '/nix/store/0vsgjfc9058ldj62vmbb0k833pv9snfz-gdk-pixbuf-2.42.12' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.460435250Z TERMINAL CHILD SAYS: copying path '/nix/store/30kk6xd1v1hpz593ipxfgash34451r71-libtiff-4.7.1-bin' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.460443506Z TERMINAL CHILD SAYS: copying path '/nix/store/0vdhbsw15wcllh9q0jvhyzgn8asmavfi-libwebp-1.6.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.465560986Z TERMINAL CHILD SAYS: copying path '/nix/store/xzx16zpm5n66brzzf0r7pfxkv7hms5gj-hfst-ospell-0.5.4' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.499308524Z TERMINAL CHILD SAYS: copying path '/nix/store/y2kz6kw58c3hdya6h7xx308v3vj2p023-libxft-2.3.9-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.511919516Z TERMINAL CHILD SAYS: copying path '/nix/store/kkkjy6fyfmw0mclpyvjpcjf7bgq9dj96-alsa-lib-1.2.14' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.532983904Z TERMINAL CHILD SAYS: copying path '/nix/store/g2x1p5k0fkkvl2wd0ir39zhc08xljy0v-libbpf-1.6.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.546226192Z TERMINAL CHILD SAYS: copying path '/nix/store/yzv5bz77pmc0bfjy0day7xv0jwanddqy-aspell-0.60.8.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.546233045Z TERMINAL CHILD SAYS: copying path '/nix/store/1apbmv359w56xi5sj3b1fpjhi5nhq0x4-hspell-1.4' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.572674430Z TERMINAL CHILD SAYS: copying path '/nix/store/g26ax99p0nn8jpaf89nzrkip8qqws7d1-libvoikko-4.3.3' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.573411989Z TERMINAL CHILD SAYS: copying path '/nix/store/ks8qbv15kvqsixbhs1vwy0nnh17y5fga-libtiff-4.7.1-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.596819696Z TERMINAL CHILD SAYS: copying path '/nix/store/wi6pzfzf5kfxjswqladlp366l4b9z7d3-libavif-1.3.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.596830997Z TERMINAL CHILD SAYS: copying path '/nix/store/0nmfffpzglwcjlk8jgp4sw4r4w3cgg06-libjxl-0.11.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.596834434Z TERMINAL CHILD SAYS: copying path '/nix/store/xxj0950kyqj5l82prbmrnqq46wq75aq7-librsvg-2.61.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.665188431Z TERMINAL CHILD SAYS: copying path '/nix/store/f8plklbbq3gwkq1wfq89i3f4wy8rabzn-systemd-258' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.703797530Z TERMINAL CHILD SAYS: copying path '/nix/store/2qv1sz12bjzqa29zwac9dwjiid9j6yq1-enchant-2.6.9' from 'https://cache.nixos.org'...
2025-11-03T08:40:31.965980148Z TERMINAL CHILD SAYS: copying path '/nix/store/1c663ln6chbg168dmri24z9nx6i9g65a-dbus-1.14.10-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:32.090476863Z TERMINAL CHILD SAYS: copying path '/nix/store/2696jz5spwwka28n4jv5285dv3s6m0b7-at-spi2-core-2.56.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:32.090489868Z TERMINAL CHILD SAYS: copying path '/nix/store/gri8vcm0vsd0vsl32417c6lbx2bsabpb-avahi-0.8' from 'https://cache.nixos.org'...
2025-11-03T08:40:32.090492733Z TERMINAL CHILD SAYS: copying path '/nix/store/j8z6fmlwczfl9j00cbrkdjcma7m0ww27-dbus-1.14.10' from 'https://cache.nixos.org'...
2025-11-03T08:40:32.090495308Z TERMINAL CHILD SAYS: copying path '/nix/store/5i4cbzqwaddij206cbgn8ngfj7ladg11-libpulseaudio-17.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:32.214733288Z TERMINAL CHILD SAYS: copying path '/nix/store/n90ph158nyi3m13ckawyall5sxylmmgd-dbus-1.14.10-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:32.233708953Z TERMINAL CHILD SAYS: copying path '/nix/store/d6spmgs7bvam7k32p15yx2wicr7cdf06-cups-2.4.14-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:32.233722219Z TERMINAL CHILD SAYS: copying path '/nix/store/s4gm6qhpld4mb22dzip6bng4zrzr2pby-tinysparql-3.9.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:32.246412722Z TERMINAL CHILD SAYS: copying path '/nix/store/nd8zyvmwqkgdji5scayk8g1lpc7afm34-atkmm-2.28.4' from 'https://cache.nixos.org'...
2025-11-03T08:40:32.271480241Z TERMINAL CHILD SAYS: copying path '/nix/store/4ln36ylpsajlkhd6gssz56flbii7svz8-flite-2.2-lib' from 'https://cache.nixos.org'...
2025-11-03T08:40:32.381667507Z TERMINAL CHILD SAYS: copying path '/nix/store/apw386d39c4imw0ijw18s8k9m1f5nkdx-cups-2.4.14' from 'https://cache.nixos.org'...
2025-11-03T08:40:32.427642764Z TERMINAL CHILD SAYS: copying path '/nix/store/7a7q00p33dfr35x3j9hqkklmlvnhv5rn-gtk+3-3.24.49' from 'https://cache.nixos.org'...
2025-11-03T08:40:32.802134110Z TERMINAL CHILD SAYS: copying path '/nix/store/rlmk68cdnpi4z13wf4q5y05xq66j502f-cups-2.4.14-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.114342992Z TERMINAL CHILD SAYS: copying path '/nix/store/l5z1hqq6l223379w6f25fibniz16g2s9-openjdk-21.0.9+8' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.549159966Z TERMINAL CHILD SAYS: copying path '/nix/store/x8mydcgbry214s802nzvy7fdljx404ym-gcc-wrapper-14.3.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.607580757Z TERMINAL CHILD SAYS: copying path '/nix/store/jsj1sql9id9c10sxmg7rvq3pj0f1l19b-stdenv-linux' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.684398498Z TERMINAL CHILD SAYS: copying path '/nix/store/bgl9v7hvhdg2d2r8kn708hnavzhh3qwl-gstreamer-1.26.5' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.684412725Z TERMINAL CHILD SAYS: copying path '/nix/store/ixj6jv5cr3hzbz14bhrb8x84nczvsfxv-python3.13-ephemeral-port-reserve-1.1.4' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.684417224Z TERMINAL CHILD SAYS: copying path '/nix/store/2rkpcqslppzr4c0xls1wzq3xar7a3sxq-python3.13-markdown-3.9.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.684421001Z TERMINAL CHILD SAYS: copying path '/nix/store/6amgys8pb4zmj2mqs7djfksc7r7b4yy8-python3.13-markupsafe-3.0.3' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.684433886Z TERMINAL CHILD SAYS: copying path '/nix/store/jzd6ck8d8sp9jzqkdb85f1s3dh7s92sx-python3.13-packaging-25.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.684437573Z TERMINAL CHILD SAYS: copying path '/nix/store/a53syg4q2wk1jhw24gqnib37pkgacndy-python3.13-setuptools-80.9.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.741072360Z TERMINAL CHILD SAYS: copying path '/nix/store/bjcvlw6lczp0rw52z879s504mavb7m3f-mitm-cache-0.1.2' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.742576375Z TERMINAL CHILD SAYS: copying path '/nix/store/9gdljn7dxsakp9bgjgf3c8vvsmxxvwcf-python3.13-mako-1.3.10' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.791278863Z TERMINAL CHILD SAYS: copying path '/nix/store/ly2cp9lbsbds7qkn04098svwc5m64yvv-glib-2.84.4-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.865751512Z TERMINAL CHILD SAYS: copying path '/nix/store/ikgd92pswpv7hxhwid6dav73ldycr4lk-gst-plugins-base-1.26.5' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.897989864Z TERMINAL CHILD SAYS: copying path '/nix/store/xvgdp29mjljwp3faig3m4d2gs8slw3rm-python3-3.13.8-env' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.958255020Z TERMINAL CHILD SAYS: copying path '/nix/store/fxkq0ghfhxh81d2r6hy5mn7r8ng3rgw1-at-spi2-core-2.56.2-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.958270741Z TERMINAL CHILD SAYS: copying path '/nix/store/qzl1rm9n79k7019r0mm5cxvgy5h28lfi-cairo-1.18.4-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.958274197Z TERMINAL CHILD SAYS: copying path '/nix/store/1czky7inzmyir9421d8aybahp51lf2ds-gdk-pixbuf-2.42.12-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.958382284Z TERMINAL CHILD SAYS: copying path '/nix/store/xiqflbgf5nqyif024dsgh1b2nd1fqj5s-glibmm-2.66.8-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.958388656Z TERMINAL CHILD SAYS: copying path '/nix/store/jn5rxrdsw2jy77j55njiscfj20h2j56d-libsoup-3.6.5-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:33.967643654Z TERMINAL CHILD SAYS: copying path '/nix/store/b5hhxkv1jai93pkhd8az3647daf00g4d-gobject-introspection-1.84.0-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:34.019090988Z TERMINAL CHILD SAYS: copying path '/nix/store/8xd82yxllimranyhgx3372c16iydxgsa-pango-1.56.4-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:34.019611092Z TERMINAL CHILD SAYS: copying path '/nix/store/klw4y0cc4npl0kxgjgvn9bx9p3fy97nd-librsvg-2.61.1-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:34.061877990Z TERMINAL CHILD SAYS: copying path '/nix/store/9h7fpmgsjvq408bidc9p5716bas8gd7s-webkitgtk-2.50.1+abi=4.1' from 'https://cache.nixos.org'...
2025-11-03T08:40:34.083148911Z TERMINAL CHILD SAYS: copying path '/nix/store/j8zizsssya6qgyf9m2wqcc96h0vmnrqf-gobject-introspection-wrapped-1.84.0-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:34.089388145Z TERMINAL CHILD SAYS: copying path '/nix/store/f3mwb7silslcyml20v93a7jiprfgvxm8-atkmm-2.28.4-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:34.128060434Z TERMINAL CHILD SAYS: copying path '/nix/store/yymvayky8kkrhd3hback947v1x2fgafx-gtk+3-3.24.49-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:35.206410143Z TERMINAL CHILD SAYS: copying path '/nix/store/qhmsc9xwy0f6x7ikf8byfqqdf60sc4sb-rustc-1.89.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:35.367236444Z TERMINAL CHILD SAYS: copying path '/nix/store/afffsfwwwwx2c5pmrbm6a16m4fwzrkxv-webkitgtk-2.50.1+abi=4.1-dev' from 'https://cache.nixos.org'...
2025-11-03T08:40:42.839068093Z TERMINAL CHILD SAYS: copying path '/nix/store/6la1k1yd086x04j31nv9klkq47r9w3rv-gradle-8.14.3' from 'https://cache.nixos.org'...
2025-11-03T08:40:42.839087721Z TERMINAL CHILD SAYS: copying path '/nix/store/ygj7qj6ydmk2gqkz4n2ya7yyi9k9c4xv-gradle-setup-hook' from 'https://cache.nixos.org'...
2025-11-03T08:40:45.102645823Z TERMINAL CHILD SAYS: building '/nix/store/qkc7r813yh9jdwdy219484f7m2gl8b6l-gradle-8.14.3.drv'...
2025-11-03T08:40:45.146901386Z TERMINAL CHILD SAYS: /nix/store/bjcvlw6lczp0rw52z879s504mavb7m3f-mitm-cache-0.1.2/nix-support:
2025-11-03T08:40:45.146912057Z TERMINAL CHILD SAYS: setup-hook: Keeping existing link to /nix/store/ygj7qj6ydmk2gqkz4n2ya7yyi9k9c4xv-gradle-setup-hook/nix-support/setup-hook
2025-11-03T08:40:47.265654977Z TERMINAL CHILD SAYS: copying path '/nix/store/kgln61a78z8aj4amxgp0lyjj508xxwkr-rustc-wrapper-1.89.0' from 'https://cache.nixos.org'...
2025-11-03T08:40:47.278580718Z TERMINAL CHILD SAYS: copying path '/nix/store/ynhfvh8h1da3l2hnm15ab2fh3h8a6lf4-cargo-1.89.0' from 'https://cache.nixos.org'...
2025-11-03T08:41:04.292023984Z SESSION ESTABLISHED
2025-11-03T08:41:04.294261429Z incoming frame with text: {"t":"attach","client_id":3,"sat":69}
2025-11-03T08:41:04.299706414Z processing request AttachRequest(client_id=3, sat=69)
2025-11-03T08:41:04.299716423Z ATTACH REQUEST
2025-11-03T08:41:04.300302372Z authorised client 3
2025-11-03T08:41:11.736372547Z SESSION ESTABLISHED
2025-11-03T08:41:17.128875411Z incoming frame with text: {"t":"execute.command","seq":3,"command":"ls"}
2025-11-03T08:41:17.129330541Z processing request ExecuteCommandRequest(seq=3, command=ls)
2025-11-03T08:41:17.129340991Z EXECUTING COMMAND REQUEST
2025-11-03T08:41:17.129372801Z going to write to child writer ls
2025-11-03T08:41:17.130832020Z TERMINAL CHILD SAYS: shell.nix
2025-11-03T08:41:39.107927900Z incoming frame with text: {"t":"execute.command","seq":3,"command":"git clone https://github.com/andtsa/aperture"}
2025-11-03T08:41:39.108157589Z processing request ExecuteCommandRequest(seq=3, command=git clone https://github.com/andtsa/aperture)
2025-11-03T08:41:39.108167779Z EXECUTING COMMAND REQUEST
2025-11-03T08:41:39.108171085Z going to write to child writer git clone https://github.com/andtsa/aperture
2025-11-03T08:41:39.109869920Z TERMINAL CHILD SAYS: Cloning into 'aperture'...
2025-11-03T08:42:12.650509359Z incoming frame with text: {"t":"execute.command","seq":3,"command":"ls"}
2025-11-03T08:42:12.650704542Z processing request ExecuteCommandRequest(seq=3, command=ls)
2025-11-03T08:42:12.650718518Z EXECUTING COMMAND REQUEST
2025-11-03T08:42:12.650723758Z going to write to child writer ls
2025-11-03T08:42:12.651968055Z TERMINAL CHILD SAYS: aperture
2025-11-03T08:42:12.652026938Z TERMINAL CHILD SAYS: shell.nix
2025-11-03T08:42:37.993357695Z incoming frame with text: {"t":"execute.command","seq":3,"command":"cd aperture"}
2025-11-03T08:42:37.993554661Z processing request ExecuteCommandRequest(seq=3, command=cd aperture)
2025-11-03T08:42:37.993561654Z EXECUTING COMMAND REQUEST
2025-11-03T08:42:37.993564089Z going to write to child writer cd aperture
2025-11-03T08:42:43.093554667Z incoming frame with text: {"t":"execute.command","seq":3,"command":"cargo build"}
2025-11-03T08:42:43.093776571Z processing request ExecuteCommandRequest(seq=3, command=cargo build)
2025-11-03T08:42:43.093783854Z EXECUTING COMMAND REQUEST
2025-11-03T08:42:43.093786229Z going to write to child writer cargo build
2025-11-03T08:42:43.168952400Z TERMINAL CHILD SAYS:     Updating crates.io index
2025-11-03T08:42:44.278876756Z TERMINAL CHILD SAYS:  Downloading crates ...
2025-11-03T08:42:44.377531789Z TERMINAL CHILD SAYS:   Downloaded arrayvec v0.7.6
2025-11-03T08:42:44.379959966Z TERMINAL CHILD SAYS:   Downloaded ahash v0.7.8
2025-11-03T08:42:44.384989502Z TERMINAL CHILD SAYS:   Downloaded async-broadcast v0.7.2
2025-11-03T08:42:44.387489707Z TERMINAL CHILD SAYS:   Downloaded async-channel v2.5.0
2025-11-03T08:42:44.389090896Z TERMINAL CHILD SAYS:   Downloaded anyhow v1.0.100
2025-11-03T08:42:44.393233948Z TERMINAL CHILD SAYS:   Downloaded async-executor v1.13.3
2025-11-03T08:42:44.395268995Z TERMINAL CHILD SAYS:   Downloaded adler2 v2.0.1
2025-11-03T08:42:44.396911743Z TERMINAL CHILD SAYS:   Downloaded cssparser v0.29.6
2025-11-03T08:42:44.399596560Z TERMINAL CHILD SAYS:   Downloaded ashpd v0.11.0
2025-11-03T08:42:44.406340871Z TERMINAL CHILD SAYS:   Downloaded aho-corasick v1.1.3
2025-11-03T08:42:44.412193159Z TERMINAL CHILD SAYS:   Downloaded async-trait v0.1.89
2025-11-03T08:42:44.416034866Z TERMINAL CHILD SAYS:   Downloaded fxhash v0.2.1
2025-11-03T08:42:44.416982877Z TERMINAL CHILD SAYS:   Downloaded futures-sink v0.3.31
2025-11-03T08:42:44.418150457Z TERMINAL CHILD SAYS:   Downloaded futures-macro v0.3.31
2025-11-03T08:42:44.419480737Z TERMINAL CHILD SAYS:   Downloaded atk-sys v0.18.2
2025-11-03T08:42:44.421400123Z TERMINAL CHILD SAYS:   Downloaded bitflags v2.9.4
2025-11-03T08:42:44.426103707Z TERMINAL CHILD SAYS:   Downloaded futures-task v0.3.31
2025-11-03T08:42:44.427805868Z TERMINAL CHILD SAYS:   Downloaded fdeflate v0.3.7
2025-11-03T08:42:44.430590977Z TERMINAL CHILD SAYS:   Downloaded futures-executor v0.3.31
2025-11-03T08:42:44.432883556Z TERMINAL CHILD SAYS:   Downloaded futures v0.3.31
2025-11-03T08:42:44.438610233Z TERMINAL CHILD SAYS:   Downloaded futf v0.1.5
2025-11-03T08:42:44.439955192Z TERMINAL CHILD SAYS:   Downloaded gdkx11-sys v0.18.2
2025-11-03T08:42:44.441663805Z TERMINAL CHILD SAYS:   Downloaded event-listener-strategy v0.5.4
2025-11-03T08:42:44.443166265Z TERMINAL CHILD SAYS:   Downloaded dunce v1.0.5
2025-11-03T08:42:44.444533676Z TERMINAL CHILD SAYS:   Downloaded equivalent v1.0.2
2025-11-03T08:42:44.446048600Z TERMINAL CHILD SAYS:   Downloaded fnv v1.0.7
2025-11-03T08:42:44.447448153Z TERMINAL CHILD SAYS:   Downloaded cargo_toml v0.22.3
2025-11-03T08:42:44.449546280Z TERMINAL CHILD SAYS:   Downloaded getrandom v0.3.4
2025-11-03T08:42:44.453770728Z TERMINAL CHILD SAYS:   Downloaded percent-encoding v2.3.2
2025-11-03T08:42:44.455242800Z TERMINAL CHILD SAYS:   Downloaded parking_lot_core v0.9.12
2025-11-03T08:42:44.457375924Z TERMINAL CHILD SAYS:   Downloaded erased-serde v0.4.8
2025-11-03T08:42:44.459872572Z TERMINAL CHILD SAYS:   Downloaded enumflags2 v0.7.12
2025-11-03T08:42:44.461526722Z TERMINAL CHILD SAYS:   Downloaded data-encoding v2.9.0
2025-11-03T08:42:44.462840531Z TERMINAL CHILD SAYS:   Downloaded darling v0.21.3
2025-11-03T08:42:44.470336457Z TERMINAL CHILD SAYS:   Downloaded parking_lot v0.12.5
2025-11-03T08:42:44.474789102Z TERMINAL CHILD SAYS:   Downloaded rfd v0.15.4
2025-11-03T08:42:44.481404246Z TERMINAL CHILD SAYS:   Downloaded rend v0.4.2
2025-11-03T08:42:44.483727764Z TERMINAL CHILD SAYS:   Downloaded rand_chacha v0.2.2
2025-11-03T08:42:44.485163756Z TERMINAL CHILD SAYS:   Downloaded rustc_version v0.4.1
2025-11-03T08:42:44.487095456Z TERMINAL CHILD SAYS:   Downloaded rkyv_derive v0.7.45
2025-11-03T08:42:44.489120564Z TERMINAL CHILD SAYS:   Downloaded scoped-tls v1.0.1
2025-11-03T08:42:44.490828856Z TERMINAL CHILD SAYS:   Downloaded num-conv v0.1.0
2025-11-03T08:42:44.492269518Z TERMINAL CHILD SAYS:   Downloaded new_debug_unreachable v1.0.6
2025-11-03T08:42:44.493808427Z TERMINAL CHILD SAYS:   Downloaded shlex v1.3.0
2025-11-03T08:42:44.495478086Z TERMINAL CHILD SAYS:   Downloaded rand v0.7.3
2025-11-03T08:42:44.501633622Z TERMINAL CHILD SAYS:   Downloaded stable_deref_trait v1.2.1
2025-11-03T08:42:44.503275298Z TERMINAL CHILD SAYS:   Downloaded string_cache v0.8.9
2025-11-03T08:42:44.505605769Z TERMINAL CHILD SAYS:   Downloaded sharded-slab v0.1.7
2025-11-03T08:42:44.509353897Z TERMINAL CHILD SAYS:   Downloaded smallvec v1.15.1
2025-11-03T08:42:44.511972268Z TERMINAL CHILD SAYS:   Downloaded soup3 v0.5.0
2025-11-03T08:42:44.516892666Z TERMINAL CHILD SAYS:   Downloaded rust_decimal v1.39.0
2025-11-03T08:42:44.524187138Z TERMINAL CHILD SAYS:   Downloaded writeable v0.6.1
2025-11-03T08:42:44.526514372Z TERMINAL CHILD SAYS:   Downloaded tinystr v0.8.1
2025-11-03T08:42:44.529171327Z TERMINAL CHILD SAYS:   Downloaded time-macros v0.2.24
2025-11-03T08:42:44.532037060Z TERMINAL CHILD SAYS:   Downloaded tinyvec_macros v0.1.1
2025-11-03T08:42:44.533153432Z TERMINAL CHILD SAYS:   Downloaded tauri-codegen v2.4.0
2025-11-03T08:42:44.535194381Z TERMINAL CHILD SAYS:   Downloaded thread_local v1.1.9
2025-11-03T08:42:44.537165255Z TERMINAL CHILD SAYS:   Downloaded tauri-plugin-log v2.7.0
2025-11-03T08:42:44.540537746Z TERMINAL CHILD SAYS:   Downloaded toml_writer v1.0.4
2025-11-03T08:42:44.542088728Z TERMINAL CHILD SAYS:   Downloaded syn v2.0.106
2025-11-03T08:42:44.552921708Z TERMINAL CHILD SAYS:   Downloaded try-lock v0.2.5
2025-11-03T08:42:44.554129585Z TERMINAL CHILD SAYS:   Downloaded unic-char-property v0.9.0
2025-11-03T08:42:44.555924964Z TERMINAL CHILD SAYS:   Downloaded time v0.3.44
2025-11-03T08:42:44.564266816Z TERMINAL CHILD SAYS:   Downloaded zerofrom v0.1.6
2025-11-03T08:42:44.565372518Z TERMINAL CHILD SAYS:   Downloaded yoke-derive v0.8.0
2025-11-03T08:42:44.566483580Z TERMINAL CHILD SAYS:   Downloaded zvariant_derive v5.8.0
2025-11-03T08:42:44.567907189Z TERMINAL CHILD SAYS:   Downloaded zerovec-derive v0.11.1
2025-11-03T08:42:44.569818219Z TERMINAL CHILD SAYS:   Downloaded zbus_macros v5.12.0
2025-11-03T08:42:44.571437592Z TERMINAL CHILD SAYS:   Downloaded wayland-scanner v0.31.7
2025-11-03T08:42:44.573757593Z TERMINAL CHILD SAYS:   Downloaded hashbrown v0.12.3
2025-11-03T08:42:44.577607195Z TERMINAL CHILD SAYS:   Downloaded zerotrie v0.2.2
2025-11-03T08:42:44.581278788Z TERMINAL CHILD SAYS:   Downloaded wayland-client v0.31.11
2025-11-03T08:42:44.583309386Z TERMINAL CHILD SAYS:   Downloaded zvariant v5.8.0
2025-11-03T08:42:44.590178035Z TERMINAL CHILD SAYS:   Downloaded zvariant_utils v3.2.1
2025-11-03T08:42:44.591608306Z TERMINAL CHILD SAYS:   Downloaded zerovec v0.11.4
2025-11-03T08:42:44.596678760Z TERMINAL CHILD SAYS:   Downloaded zbus v5.12.0
2025-11-03T08:42:44.604876537Z TERMINAL CHILD SAYS:   Downloaded utf8_iter v1.0.4
2025-11-03T08:42:44.605926493Z TERMINAL CHILD SAYS:   Downloaded zerocopy v0.8.27
2025-11-03T08:42:44.629605758Z TERMINAL CHILD SAYS:   Downloaded urlpattern v0.3.0
2025-11-03T08:42:44.631211405Z TERMINAL CHILD SAYS:   Downloaded idna v1.1.0
2025-11-03T08:42:44.634167530Z TERMINAL CHILD SAYS:   Downloaded tracing-attributes v0.1.30
2025-11-03T08:42:44.636442886Z TERMINAL CHILD SAYS:   Downloaded toml v0.8.2
2025-11-03T08:42:44.639182809Z TERMINAL CHILD SAYS:   Downloaded gio-sys v0.18.1
2025-11-03T08:42:44.641301386Z TERMINAL CHILD SAYS:   Downloaded gtk-sys v0.18.2
2025-11-03T08:42:44.644091555Z TERMINAL CHILD SAYS:   Downloaded gdk-sys v0.18.2
2025-11-03T08:42:44.645762115Z TERMINAL CHILD SAYS:   Downloaded toml v0.9.8
2025-11-03T08:42:44.649228816Z TERMINAL CHILD SAYS:   Downloaded hyper v1.7.0
2025-11-03T08:42:44.654813022Z TERMINAL CHILD SAYS:   Downloaded x11 v2.21.0
2025-11-03T08:42:44.657430581Z TERMINAL CHILD SAYS:   Downloaded x11-dl v2.21.0
2025-11-03T08:42:44.660120338Z TERMINAL CHILD SAYS:   Downloaded url v2.5.7
2025-11-03T08:42:44.662216151Z TERMINAL CHILD SAYS:   Downloaded tower v0.5.2
2025-11-03T08:42:44.670714993Z TERMINAL CHILD SAYS:   Downloaded icu_properties_data v2.0.1
2025-11-03T08:42:44.678608439Z TERMINAL CHILD SAYS:   Downloaded tokio-util v0.7.16
2025-11-03T08:42:44.684546801Z TERMINAL CHILD SAYS:   Downloaded gio v0.18.4
2025-11-03T08:42:44.698459964Z TERMINAL CHILD SAYS:   Downloaded uuid v1.18.1
2025-11-03T08:42:44.700799201Z TERMINAL CHILD SAYS:   Downloaded glib v0.18.5
2025-11-03T08:42:44.709716312Z TERMINAL CHILD SAYS:   Downloaded tracing v0.1.41
2025-11-03T08:42:44.712903159Z TERMINAL CHILD SAYS:   Downloaded memchr v2.7.6
2025-11-03T08:42:44.717322700Z TERMINAL CHILD SAYS:   Downloaded hashbrown v0.16.0
2025-11-03T08:42:44.721179706Z TERMINAL CHILD SAYS:   Downloaded tokio-tungstenite v0.28.0
2025-11-03T08:42:44.722861188Z TERMINAL CHILD SAYS:   Downloaded tao v0.34.4
2025-11-03T08:42:44.731350993Z TERMINAL CHILD SAYS:   Downloaded nix v0.30.1
2025-11-03T08:42:44.740446885Z TERMINAL CHILD SAYS:   Downloaded system-deps v6.2.2
2025-11-03T08:42:44.742231804Z TERMINAL CHILD SAYS:   Downloaded muda v0.17.1
2025-11-03T08:42:44.746261070Z TERMINAL CHILD SAYS:   Downloaded gtk v0.18.2
2025-11-03T08:42:44.766837298Z TERMINAL CHILD SAYS:   Downloaded wry v0.53.4
2025-11-03T08:42:44.773023964Z TERMINAL CHILD SAYS:   Downloaded winnow v0.7.13
2025-11-03T08:42:44.781669667Z TERMINAL CHILD SAYS:   Downloaded raw-window-handle v0.6.2
2025-11-03T08:42:44.783129034Z TERMINAL CHILD SAYS:   Downloaded indexmap v1.9.3
2025-11-03T08:42:44.785754819Z TERMINAL CHILD SAYS:   Downloaded utf-8 v0.7.6
2025-11-03T08:42:44.786748367Z TERMINAL CHILD SAYS:   Downloaded unic-ucd-ident v0.9.0
2025-11-03T08:42:44.788030977Z TERMINAL CHILD SAYS:   Downloaded simdutf8 v0.1.5
2025-11-03T08:42:44.789869348Z TERMINAL CHILD SAYS:   Downloaded simd-adler32 v0.3.7
2025-11-03T08:42:44.791371717Z TERMINAL CHILD SAYS:   Downloaded rand_core v0.9.3
2025-11-03T08:42:44.792419318Z TERMINAL CHILD SAYS:   Downloaded mio v1.0.4
2025-11-03T08:42:44.797185431Z TERMINAL CHILD SAYS:   Downloaded indexmap v2.11.4
2025-11-03T08:42:44.800640990Z TERMINAL CHILD SAYS:   Downloaded winnow v0.5.40
2025-11-03T08:42:44.807400430Z TERMINAL CHILD SAYS:   Downloaded wayland-protocols v0.32.9
2025-11-03T08:42:44.814155642Z TERMINAL CHILD SAYS:   Downloaded tokio-macros v2.6.0
2025-11-03T08:42:44.814985688Z TERMINAL CHILD SAYS:   Downloaded ref-cast v1.0.25
2025-11-03T08:42:44.817426609Z TERMINAL CHILD SAYS:   Downloaded glib-macros v0.18.5
2025-11-03T08:42:44.819456266Z TERMINAL CHILD SAYS:   Downloaded utf8-width v0.1.7
2025-11-03T08:42:44.820108051Z TERMINAL CHILD SAYS:   Downloaded unic-char-range v0.9.0
2025-11-03T08:42:44.821212220Z TERMINAL CHILD SAYS:   Downloaded tower-service v0.3.3
2025-11-03T08:42:44.821865407Z TERMINAL CHILD SAYS:   Downloaded libc v0.2.177
2025-11-03T08:42:44.842853793Z TERMINAL CHILD SAYS:   Downloaded synstructure v0.13.2
2025-11-03T08:42:44.843611060Z TERMINAL CHILD SAYS:   Downloaded serde_spanned v1.0.3
2025-11-03T08:42:44.844524484Z TERMINAL CHILD SAYS:   Downloaded pin-utils v0.1.0
2025-11-03T08:42:44.845469168Z TERMINAL CHILD SAYS:   Downloaded phf_codegen v0.11.3
2025-11-03T08:42:44.846137104Z TERMINAL CHILD SAYS:   Downloaded matchit v0.8.4
2025-11-03T08:42:44.847820088Z TERMINAL CHILD SAYS:   Downloaded webkit2gtk v2.0.1
2025-11-03T08:42:44.853949185Z TERMINAL CHILD SAYS:   Downloaded unic-common v0.9.0
2025-11-03T08:42:44.854581091Z TERMINAL CHILD SAYS:   Downloaded tower-layer v0.3.3
2025-11-03T08:42:44.855355981Z TERMINAL CHILD SAYS:   Downloaded wayland-backend v0.3.11
2025-11-03T08:42:44.858326485Z TERMINAL CHILD SAYS:   Downloaded unicode-segmentation v1.12.0
2025-11-03T08:42:44.860466101Z TERMINAL CHILD SAYS:   Downloaded typenum v1.19.0
2025-11-03T08:42:44.862620155Z TERMINAL CHILD SAYS:   Downloaded tungstenite v0.28.0
2025-11-03T08:42:44.865303090Z TERMINAL CHILD SAYS:   Downloaded tracing-subscriber v0.3.20
2025-11-03T08:42:44.871914076Z TERMINAL CHILD SAYS:   Downloaded toml_edit v0.20.2
2025-11-03T08:42:44.889665690Z TERMINAL CHILD SAYS:   Downloaded nu-ansi-term v0.50.3
2025-11-03T08:42:44.891516074Z TERMINAL CHILD SAYS:   Downloaded markup5ever v0.14.1
2025-11-03T08:42:44.892766803Z TERMINAL CHILD SAYS:   Downloaded libloading v0.8.9
2025-11-03T08:42:44.894636844Z TERMINAL CHILD SAYS:   Downloaded kuchikiki v0.8.8-speedreader
2025-11-03T08:42:44.896432193Z TERMINAL CHILD SAYS:   Downloaded getrandom v0.1.16
2025-11-03T08:42:44.898357821Z TERMINAL CHILD SAYS:   Downloaded tray-icon v0.21.1
2025-11-03T08:42:44.901030285Z TERMINAL CHILD SAYS:   Downloaded toml_edit v0.23.7
2025-11-03T08:42:44.904109637Z TERMINAL CHILD SAYS:   Downloaded toml_edit v0.19.15
2025-11-03T08:42:44.921467449Z TERMINAL CHILD SAYS:   Downloaded tauri-utils v2.7.0
2025-11-03T08:42:44.924762963Z TERMINAL CHILD SAYS:   Downloaded piper v0.2.4
2025-11-03T08:42:44.926017479Z TERMINAL CHILD SAYS:   Downloaded yoke v0.8.0
2025-11-03T08:42:44.927331228Z TERMINAL CHILD SAYS:   Downloaded open v5.3.2
2025-11-03T08:42:44.928628676Z TERMINAL CHILD SAYS:   Downloaded once_cell v1.21.3
2025-11-03T08:42:44.930829559Z TERMINAL CHILD SAYS:   Downloaded litemap v0.8.0
2025-11-03T08:42:44.932675795Z TERMINAL CHILD SAYS:   Downloaded walkdir v2.5.0
2025-11-03T08:42:44.934189777Z TERMINAL CHILD SAYS:   Downloaded zerofrom-derive v0.1.6
2025-11-03T08:42:44.934945631Z TERMINAL CHILD SAYS:   Downloaded zbus_names v4.2.0
2025-11-03T08:42:44.936168576Z TERMINAL CHILD SAYS:   Downloaded wayland-sys v0.31.7
2025-11-03T08:42:44.937127217Z TERMINAL CHILD SAYS:   Downloaded sync_wrapper v1.0.2
2025-11-03T08:42:44.937867201Z TERMINAL CHILD SAYS:   Downloaded phf_generator v0.10.0
2025-11-03T08:42:44.938719438Z TERMINAL CHILD SAYS:   Downloaded webkit2gtk-sys v2.0.1
2025-11-03T08:42:44.940189005Z TERMINAL CHILD SAYS:   Downloaded value-bag v1.11.1
2025-11-03T08:42:44.942488387Z TERMINAL CHILD SAYS:   Downloaded tauri-runtime-wry v2.8.1
2025-11-03T08:42:44.944455604Z TERMINAL CHILD SAYS:   Downloaded wyz v0.5.1
2025-11-03T08:42:44.945624466Z TERMINAL CHILD SAYS:   Downloaded want v0.3.1
2025-11-03T08:42:44.946117939Z TERMINAL CHILD SAYS:   Downloaded version_check v0.9.5
2025-11-03T08:42:44.947070368Z TERMINAL CHILD SAYS:   Downloaded version-compare v0.2.0
2025-11-03T08:42:44.948070708Z TERMINAL CHILD SAYS:   Downloaded unicode-ident v1.0.19
2025-11-03T08:42:44.950258497Z TERMINAL CHILD SAYS:   Downloaded unic-ucd-version v0.9.0
2025-11-03T08:42:44.950981518Z TERMINAL CHILD SAYS:   Downloaded tokio v1.48.0
2025-11-03T08:42:44.985624002Z TERMINAL CHILD SAYS:   Downloaded tauri-plugin-dialog v2.4.0
2025-11-03T08:42:44.989362222Z TERMINAL CHILD SAYS:   Downloaded rand_pcg v0.2.1
2025-11-03T08:42:44.990352693Z TERMINAL CHILD SAYS:   Downloaded proc-macro-hack v0.5.20+deprecated
2025-11-03T08:42:44.991953671Z TERMINAL CHILD SAYS:   Downloaded memoffset v0.9.1
2025-11-03T08:42:44.992898325Z TERMINAL CHILD SAYS:   Downloaded hyper-util v0.1.17
2025-11-03T08:42:44.997351110Z TERMINAL CHILD SAYS:   Downloaded http v1.3.1
2025-11-03T08:42:45.000042901Z TERMINAL CHILD SAYS:   Downloaded typeid v1.0.3
2025-11-03T08:42:45.001046628Z TERMINAL CHILD SAYS:   Downloaded tracing-log v0.2.0
2025-11-03T08:42:45.002064512Z TERMINAL CHILD SAYS:   Downloaded tracing-core v0.1.34
2025-11-03T08:42:45.004095251Z TERMINAL CHILD SAYS:   Downloaded toml_datetime v0.7.3
2025-11-03T08:42:45.005055454Z TERMINAL CHILD SAYS:   Downloaded toml_datetime v0.6.3
2025-11-03T08:42:45.005769117Z TERMINAL CHILD SAYS:   Downloaded tauri-plugin-fs v2.4.2
2025-11-03T08:42:45.011875139Z TERMINAL CHILD SAYS:   Downloaded json-patch v3.0.1
2025-11-03T08:42:45.013644699Z TERMINAL CHILD SAYS:   Downloaded tauri v2.8.5
2025-11-03T08:42:45.025097172Z TERMINAL CHILD SAYS:   Downloaded ref-cast-impl v1.0.25
2025-11-03T08:42:45.025749027Z TERMINAL CHILD SAYS:   Downloaded miniz_oxide v0.8.9
2025-11-03T08:42:45.027606565Z TERMINAL CHILD SAYS:   Downloaded ico v0.4.0
2025-11-03T08:42:45.029876691Z TERMINAL CHILD SAYS:   Downloaded gobject-sys v0.18.0
2025-11-03T08:42:45.030958707Z TERMINAL CHILD SAYS:   Downloaded glob v0.3.3
2025-11-03T08:42:45.032137238Z TERMINAL CHILD SAYS:   Downloaded syn v1.0.109
2025-11-03T08:42:45.039475624Z TERMINAL CHILD SAYS:   Downloaded num_threads v0.1.7
2025-11-03T08:42:45.040290550Z TERMINAL CHILD SAYS:   Downloaded mime v0.3.17
2025-11-03T08:42:45.041269199Z TERMINAL CHILD SAYS:   Downloaded jsonptr v0.6.3
2025-11-03T08:42:45.043209916Z TERMINAL CHILD SAYS:   Downloaded gdkwayland-sys v0.18.2
2025-11-03T08:42:45.043762892Z TERMINAL CHILD SAYS:   Downloaded toml_parser v1.0.4
2025-11-03T08:42:45.045510951Z TERMINAL CHILD SAYS:   Downloaded matches v0.1.10
2025-11-03T08:42:45.046128670Z TERMINAL CHILD SAYS:   Downloaded log v0.4.28
2025-11-03T08:42:45.048040251Z TERMINAL CHILD SAYS:   Downloaded tauri-build v2.4.1
2025-11-03T08:42:45.049289167Z TERMINAL CHILD SAYS:   Downloaded tinyvec v1.10.0
2025-11-03T08:42:45.051235424Z TERMINAL CHILD SAYS:   Downloaded time-core v0.1.6
2025-11-03T08:42:45.052043467Z TERMINAL CHILD SAYS:   Downloaded thiserror-impl v2.0.17
2025-11-03T08:42:45.053155661Z TERMINAL CHILD SAYS:   Downloaded thiserror-impl v1.0.69
2025-11-03T08:42:45.054191971Z TERMINAL CHILD SAYS:   Downloaded is-wsl v0.4.0
2025-11-03T08:42:45.055035732Z TERMINAL CHILD SAYS:   Downloaded thiserror v2.0.17
2025-11-03T08:42:45.061102920Z TERMINAL CHILD SAYS:   Downloaded tauri-plugin v2.4.0
2025-11-03T08:42:45.061983151Z TERMINAL CHILD SAYS:   Downloaded phf_codegen v0.8.0
2025-11-03T08:42:45.062525286Z TERMINAL CHILD SAYS:   Downloaded match_token v0.1.0
2025-11-03T08:42:45.063004722Z TERMINAL CHILD SAYS:   Downloaded html5ever v0.29.1
2025-11-03T08:42:45.065626800Z TERMINAL CHILD SAYS:   Downloaded tendril v0.4.3
2025-11-03T08:42:45.067126925Z TERMINAL CHILD SAYS:   Downloaded tauri-winres v0.3.3
2025-11-03T08:42:45.068406890Z TERMINAL CHILD SAYS:   Downloaded tauri-runtime v2.8.0
2025-11-03T08:42:45.069613154Z TERMINAL CHILD SAYS:   Downloaded tauri-plugin-opener v2.5.0
2025-11-03T08:42:45.072534994Z TERMINAL CHILD SAYS:   Downloaded tauri-macros v2.4.0
2025-11-03T08:42:45.073732922Z TERMINAL CHILD SAYS:   Downloaded target-lexicon v0.12.16
2025-11-03T08:42:45.075382472Z TERMINAL CHILD SAYS:   Downloaded tap v1.0.1
2025-11-03T08:42:45.076092038Z TERMINAL CHILD SAYS:   Downloaded strsim v0.11.1
2025-11-03T08:42:45.077061569Z TERMINAL CHILD SAYS:   Downloaded string_cache_codegen v0.5.4
2025-11-03T08:42:45.077632219Z TERMINAL CHILD SAYS:   Downloaded serde_with v3.15.0
2025-11-03T08:42:45.087721980Z TERMINAL CHILD SAYS:   Downloaded option-ext v0.2.0
2025-11-03T08:42:45.088422027Z TERMINAL CHILD SAYS:   Downloaded num-traits v0.2.19
2025-11-03T08:42:45.090655472Z TERMINAL CHILD SAYS:   Downloaded libappindicator v0.9.0
2025-11-03T08:42:45.092822080Z TERMINAL CHILD SAYS:   Downloaded thiserror v1.0.69
2025-11-03T08:42:45.098261539Z TERMINAL CHILD SAYS:   Downloaded siphasher v0.3.11
2025-11-03T08:42:45.099414932Z TERMINAL CHILD SAYS:   Downloaded serde_json v1.0.145
2025-11-03T08:42:45.105750703Z TERMINAL CHILD SAYS:   Downloaded serde v1.0.228
2025-11-03T08:42:45.108607249Z TERMINAL CHILD SAYS:   Downloaded schemars v1.0.4
2025-11-03T08:42:45.123228855Z TERMINAL CHILD SAYS:   Downloaded rustix v1.1.2
2025-11-03T08:42:45.145566167Z TERMINAL CHILD SAYS:   Downloaded regex-syntax v0.8.8
2025-11-03T08:42:45.151135544Z TERMINAL CHILD SAYS:   Downloaded keyboard-types v0.7.0
2025-11-03T08:42:45.153027357Z TERMINAL CHILD SAYS:   Downloaded ipnet v2.11.0
2025-11-03T08:42:45.154630218Z TERMINAL CHILD SAYS:   Downloaded icu_normalizer_data v2.0.0
2025-11-03T08:42:45.156337890Z TERMINAL CHILD SAYS:   Downloaded linux-raw-sys v0.11.0
2025-11-03T08:42:45.199838482Z TERMINAL CHILD SAYS:   Downloaded icu_locale_core v2.0.0
2025-11-03T08:42:45.205463024Z TERMINAL CHILD SAYS:   Downloaded lock_api v0.4.14
2025-11-03T08:42:45.206485527Z TERMINAL CHILD SAYS:   Downloaded libloading v0.7.4
2025-11-03T08:42:45.208186355Z TERMINAL CHILD SAYS:   Downloaded javascriptcore-rs-sys v1.1.1
2025-11-03T08:42:45.209128004Z TERMINAL CHILD SAYS:   Downloaded socket2 v0.6.1
2025-11-03T08:42:45.210569527Z TERMINAL CHILD SAYS:   Downloaded signal-hook-registry v1.4.6
2025-11-03T08:42:45.211419200Z TERMINAL CHILD SAYS:   Downloaded regex v1.12.2
2025-11-03T08:42:45.216377470Z TERMINAL CHILD SAYS:   Downloaded nodrop v0.1.14
2025-11-03T08:42:45.216992124Z TERMINAL CHILD SAYS:   Downloaded sha2 v0.10.9
2025-11-03T08:42:45.218957818Z TERMINAL CHILD SAYS:   Downloaded serde_derive v1.0.228
2025-11-03T08:42:45.221423477Z TERMINAL CHILD SAYS:   Downloaded schemars v0.9.0
2025-11-03T08:42:45.233856142Z TERMINAL CHILD SAYS:   Downloaded rkyv v0.7.45
2025-11-03T08:42:45.241032198Z TERMINAL CHILD SAYS:   Downloaded regex-automata v0.4.13
2025-11-03T08:42:45.252585975Z TERMINAL CHILD SAYS:   Downloaded quick-xml v0.37.5
2025-11-03T08:42:45.256598688Z TERMINAL CHILD SAYS:   Downloaded javascriptcore-rs v1.1.2
2025-11-03T08:42:45.258682308Z TERMINAL CHILD SAYS:   Downloaded generic-array v0.14.9
2025-11-03T08:42:45.259764515Z TERMINAL CHILD SAYS:   Downloaded servo_arc v0.2.0
2025-11-03T08:42:45.260410509Z TERMINAL CHILD SAYS:   Downloaded serde_urlencoded v0.7.1
2025-11-03T08:42:45.261759766Z TERMINAL CHILD SAYS:   Downloaded itoa v1.0.15
2025-11-03T08:42:45.262867331Z TERMINAL CHILD SAYS:   Downloaded idna_adapter v1.2.1
2025-11-03T08:42:45.263543562Z TERMINAL CHILD SAYS:   Downloaded static_assertions v1.1.0
2025-11-03T08:42:45.264650988Z TERMINAL CHILD SAYS:   Downloaded serde_with_macros v3.15.0
2025-11-03T08:42:45.266088313Z TERMINAL CHILD SAYS:   Downloaded serde_derive_internals v0.29.1
2025-11-03T08:42:45.267234943Z TERMINAL CHILD SAYS:   Downloaded serde_core v1.0.228
2025-11-03T08:42:45.269304145Z TERMINAL CHILD SAYS:   Downloaded serde-untagged v0.1.9
2025-11-03T08:42:45.270562107Z TERMINAL CHILD SAYS:   Downloaded selectors v0.24.0
2025-11-03T08:42:45.271844206Z TERMINAL CHILD SAYS:   Downloaded seahash v4.1.0
2025-11-03T08:42:45.273022025Z TERMINAL CHILD SAYS:   Downloaded ryu v1.0.20
2025-11-03T08:42:45.275510408Z TERMINAL CHILD SAYS:   Downloaded rand v0.8.5
2025-11-03T08:42:45.278148376Z TERMINAL CHILD SAYS:   Downloaded soup3-sys v0.5.0
2025-11-03T08:42:45.279190797Z TERMINAL CHILD SAYS:   Downloaded slab v0.4.11
2025-11-03T08:42:45.280108951Z TERMINAL CHILD SAYS:   Downloaded siphasher v1.0.1
2025-11-03T08:42:45.281004181Z TERMINAL CHILD SAYS:   Downloaded sha1 v0.10.6
2025-11-03T08:42:45.282247836Z TERMINAL CHILD SAYS:   Downloaded serialize-to-javascript v0.1.2
2025-11-03T08:42:45.283059837Z TERMINAL CHILD SAYS:   Downloaded serde_spanned v0.6.9
2025-11-03T08:42:45.283892086Z TERMINAL CHILD SAYS:   Downloaded serde_repr v0.1.20
2025-11-03T08:42:45.285533381Z TERMINAL CHILD SAYS:   Downloaded semver v1.0.27
2025-11-03T08:42:45.287288323Z TERMINAL CHILD SAYS:   Downloaded scopeguard v1.2.0
2025-11-03T08:42:45.288157703Z TERMINAL CHILD SAYS:   Downloaded schemars v0.8.22
2025-11-03T08:42:45.299134387Z TERMINAL CHILD SAYS:   Downloaded same-file v1.0.6
2025-11-03T08:42:45.300231483Z TERMINAL CHILD SAYS:   Downloaded libappindicator-sys v0.9.0
2025-11-03T08:42:45.300767176Z TERMINAL CHILD SAYS:   Downloaded is-docker v0.2.0
2025-11-03T08:42:45.301577063Z TERMINAL CHILD SAYS:   Downloaded serialize-to-javascript-impl v0.1.2
2025-11-03T08:42:45.302128386Z TERMINAL CHILD SAYS:   Downloaded schemars_derive v0.8.22
2025-11-03T08:42:45.303372823Z TERMINAL CHILD SAYS:   Downloaded rand v0.9.2
2025-11-03T08:42:45.306416486Z TERMINAL CHILD SAYS:   Downloaded matchers v0.2.0
2025-11-03T08:42:45.307209831Z TERMINAL CHILD SAYS:   Downloaded mac v0.1.1
2025-11-03T08:42:45.307992135Z TERMINAL CHILD SAYS:   Downloaded lazy_static v1.5.0
2025-11-03T08:42:45.309440662Z TERMINAL CHILD SAYS:   Downloaded infer v0.19.0
2025-11-03T08:42:45.311046338Z TERMINAL CHILD SAYS:   Downloaded radium v0.7.0
2025-11-03T08:42:45.311790650Z TERMINAL CHILD SAYS:   Downloaded proc-macro-error-attr v1.0.4
2025-11-03T08:42:45.312536224Z TERMINAL CHILD SAYS:   Downloaded proc-macro-error v1.0.4
2025-11-03T08:42:45.315380296Z TERMINAL CHILD SAYS:   Downloaded proc-macro-crate v2.0.2
2025-11-03T08:42:45.316319930Z TERMINAL CHILD SAYS:   Downloaded proc-macro-crate v1.3.1
2025-11-03T08:42:45.317119678Z TERMINAL CHILD SAYS:   Downloaded ppv-lite86 v0.2.21
2025-11-03T08:42:45.318118095Z TERMINAL CHILD SAYS:   Downloaded png v0.17.16
2025-11-03T08:42:45.321000039Z TERMINAL CHILD SAYS:   Downloaded phf_shared v0.11.3
2025-11-03T08:42:45.321682753Z TERMINAL CHILD SAYS:   Downloaded hyperlocal v0.9.1
2025-11-03T08:42:45.322960263Z TERMINAL CHILD SAYS:   Downloaded hex v0.4.3
2025-11-03T08:42:45.324153091Z TERMINAL CHILD SAYS:   Downloaded heck v0.4.1
2025-11-03T08:42:45.325182778Z TERMINAL CHILD SAYS:   Downloaded rand_core v0.6.4
2025-11-03T08:42:45.326269904Z TERMINAL CHILD SAYS:   Downloaded rand_core v0.5.1
2025-11-03T08:42:45.327259153Z TERMINAL CHILD SAYS:   Downloaded proc-macro2 v1.0.101
2025-11-03T08:42:45.329414550Z TERMINAL CHILD SAYS:   Downloaded phf_shared v0.10.0
2025-11-03T08:42:45.329897262Z TERMINAL CHILD SAYS:   Downloaded phf_macros v0.11.3
2025-11-03T08:42:45.330611797Z TERMINAL CHILD SAYS:   Downloaded phf_generator v0.11.3
2025-11-03T08:42:45.331510152Z TERMINAL CHILD SAYS:   Downloaded icu_properties v2.0.1
2025-11-03T08:42:45.333124365Z TERMINAL CHILD SAYS:   Downloaded icu_normalizer v2.0.0
2025-11-03T08:42:45.335741744Z TERMINAL CHILD SAYS:   Downloaded icu_collections v2.0.0
2025-11-03T08:42:45.340869909Z TERMINAL CHILD SAYS:   Downloaded http-body-util v0.1.3
2025-11-03T08:42:45.342303657Z TERMINAL CHILD SAYS:   Downloaded gdkx11 v0.18.2
2025-11-03T08:42:45.343854759Z TERMINAL CHILD SAYS:   Downloaded rand_chacha v0.9.0
2025-11-03T08:42:45.344811617Z TERMINAL CHILD SAYS:   Downloaded rand_chacha v0.3.1
2025-11-03T08:42:45.345692128Z TERMINAL CHILD SAYS:   Downloaded quote v1.0.41
2025-11-03T08:42:45.347795015Z TERMINAL CHILD SAYS:   Downloaded ptr_meta_derive v0.1.4
2025-11-03T08:42:45.348298266Z TERMINAL CHILD SAYS:   Downloaded ptr_meta v0.1.4
2025-11-03T08:42:45.348916667Z TERMINAL CHILD SAYS:   Downloaded proc-macro-crate v3.4.0
2025-11-03T08:42:45.349931515Z TERMINAL CHILD SAYS:   Downloaded precomputed-hash v0.1.1
2025-11-03T08:42:45.350430959Z TERMINAL CHILD SAYS:   Downloaded powerfmt v0.2.0
2025-11-03T08:42:45.351276955Z TERMINAL CHILD SAYS:   Downloaded potential_utf v0.1.3
2025-11-03T08:42:45.352094386Z TERMINAL CHILD SAYS:   Downloaded polling v3.11.0
2025-11-03T08:42:45.354518246Z TERMINAL CHILD SAYS:   Downloaded pkg-config v0.3.32
2025-11-03T08:42:45.355749297Z TERMINAL CHILD SAYS:   Downloaded pin-project-lite v0.2.16
2025-11-03T08:42:45.360494860Z TERMINAL CHILD SAYS:   Downloaded phf_shared v0.8.0
2025-11-03T08:42:45.360942305Z TERMINAL CHILD SAYS:   Downloaded phf_macros v0.10.0
2025-11-03T08:42:45.361497606Z TERMINAL CHILD SAYS:   Downloaded phf_generator v0.8.0
2025-11-03T08:42:45.362216168Z TERMINAL CHILD SAYS:   Downloaded phf v0.11.3
2025-11-03T08:42:45.363177764Z TERMINAL CHILD SAYS:   Downloaded phf v0.10.1
2025-11-03T08:42:45.363840510Z TERMINAL CHILD SAYS:   Downloaded phf v0.8.0
2025-11-03T08:42:45.364427121Z TERMINAL CHILD SAYS:   Downloaded pathdiff v0.2.3
2025-11-03T08:42:45.365149160Z TERMINAL CHILD SAYS:   Downloaded parking v2.2.1
2025-11-03T08:42:45.365968555Z TERMINAL CHILD SAYS:   Downloaded pango v0.18.3
2025-11-03T08:42:45.369785885Z TERMINAL CHILD SAYS:   Downloaded icu_provider v2.0.0
2025-11-03T08:42:45.372112158Z TERMINAL CHILD SAYS:   Downloaded iana-time-zone v0.1.64
2025-11-03T08:42:45.374481223Z TERMINAL CHILD SAYS:   Downloaded heck v0.5.0
2025-11-03T08:42:45.375570523Z TERMINAL CHILD SAYS:   Downloaded glib-sys v0.18.1
2025-11-03T08:42:45.377286741Z TERMINAL CHILD SAYS:   Downloaded gdk-pixbuf-sys v0.18.0
2025-11-03T08:42:45.378248007Z TERMINAL CHILD SAYS:   Downloaded fern v0.7.1
2025-11-03T08:42:45.381681174Z TERMINAL CHILD SAYS:   Downloaded darling_core v0.21.3
2025-11-03T08:42:45.386315555Z TERMINAL CHILD SAYS:   Downloaded chrono v0.4.42
2025-11-03T08:42:45.391575852Z TERMINAL CHILD SAYS:   Downloaded bytes v1.10.1
2025-11-03T08:42:45.395116013Z TERMINAL CHILD SAYS:   Downloaded bitvec v1.0.1
2025-11-03T08:42:45.408760082Z TERMINAL CHILD SAYS:   Downloaded axum v0.8.6
2025-11-03T08:42:45.415314631Z TERMINAL CHILD SAYS:   Downloaded ident_case v1.0.1
2025-11-03T08:42:45.415997756Z TERMINAL CHILD SAYS:   Downloaded httpdate v1.0.3
2025-11-03T08:42:45.416955605Z TERMINAL CHILD SAYS:   Downloaded http-body v1.0.1
2025-11-03T08:42:45.417731537Z TERMINAL CHILD SAYS:   Downloaded getrandom v0.2.16
2025-11-03T08:42:45.420145728Z TERMINAL CHILD SAYS:   Downloaded flate2 v1.1.4
2025-11-03T08:42:45.423970934Z TERMINAL CHILD SAYS:   Downloaded crossbeam-channel v0.5.15
2025-11-03T08:42:45.427141990Z TERMINAL CHILD SAYS:   Downloaded bollard v0.19.3
2025-11-03T08:42:45.433248543Z TERMINAL CHILD SAYS:   Downloaded crossbeam-utils v0.8.21
2025-11-03T08:42:45.435386276Z TERMINAL CHILD SAYS:   Downloaded camino v1.2.1
2025-11-03T08:42:45.436813051Z TERMINAL CHILD SAYS:   Downloaded cairo-rs v0.18.5
2025-11-03T08:42:45.439434087Z TERMINAL CHILD SAYS:   Downloaded async-process v2.5.0
2025-11-03T08:42:45.440842607Z TERMINAL CHILD SAYS:   Downloaded async-io v2.6.0
2025-11-03T08:42:45.443117842Z TERMINAL CHILD SAYS:   Downloaded pango-sys v0.18.0
2025-11-03T08:42:45.444257499Z TERMINAL CHILD SAYS:   Downloaded ordered-stream v0.2.0
2025-11-03T08:42:45.445138502Z TERMINAL CHILD SAYS:   Downloaded httparse v1.10.1
2025-11-03T08:42:45.447136718Z TERMINAL CHILD SAYS:   Downloaded gtk3-macros v0.18.2
2025-11-03T08:42:45.447824432Z TERMINAL CHILD SAYS:   Downloaded futures-core v0.3.31
2025-11-03T08:42:45.448864608Z TERMINAL CHILD SAYS:   Downloaded fastrand v2.3.0
2025-11-03T08:42:45.449829692Z TERMINAL CHILD SAYS:   Downloaded event-listener v5.4.1
2025-11-03T08:42:45.451467670Z TERMINAL CHILD SAYS:   Downloaded dlopen2 v0.8.0
2025-11-03T08:42:45.454203144Z TERMINAL CHILD SAYS:   Downloaded digest v0.10.7
2025-11-03T08:42:45.455642794Z TERMINAL CHILD SAYS:   Downloaded derive_more v0.99.20
2025-11-03T08:42:45.459545498Z TERMINAL CHILD SAYS:   Downloaded cpufeatures v0.2.17
2025-11-03T08:42:45.460598659Z TERMINAL CHILD SAYS:   Downloaded cc v1.2.41
2025-11-03T08:42:45.462772100Z TERMINAL CHILD SAYS:   Downloaded find-msvc-tools v0.1.4
2025-11-03T08:42:45.463997140Z TERMINAL CHILD SAYS:   Downloaded dtoa-short v0.3.5
2025-11-03T08:42:45.464563181Z TERMINAL CHILD SAYS:   Downloaded dirs v6.0.0
2025-11-03T08:42:45.465568701Z TERMINAL CHILD SAYS:   Downloaded ctor v0.2.9
2025-11-03T08:42:45.466324485Z TERMINAL CHILD SAYS:   Downloaded cssparser-macros v0.6.1
2025-11-03T08:42:45.466848345Z TERMINAL CHILD SAYS:   Downloaded crypto-common v0.1.6
2025-11-03T08:42:45.467530528Z TERMINAL CHILD SAYS:   Downloaded convert_case v0.4.0
2025-11-03T08:42:45.468187694Z TERMINAL CHILD SAYS:   Downloaded byte-unit v5.1.6
2025-11-03T08:42:45.470411872Z TERMINAL CHILD SAYS:   Downloaded cargo_metadata v0.19.2
2025-11-03T08:42:45.471857593Z TERMINAL CHILD SAYS:   Downloaded borsh v1.5.7
2025-11-03T08:42:45.477698488Z TERMINAL CHILD SAYS:   Downloaded async-lock v3.4.1
2025-11-03T08:42:45.479345033Z TERMINAL CHILD SAYS:   Downloaded field-offset v0.3.6
2025-11-03T08:42:45.480180188Z TERMINAL CHILD SAYS:   Downloaded enumflags2_derive v0.7.12
2025-11-03T08:42:45.480779863Z TERMINAL CHILD SAYS:   Downloaded dpi v0.1.2
2025-11-03T08:42:45.481559783Z TERMINAL CHILD SAYS:   Downloaded downcast-rs v1.2.1
2025-11-03T08:42:45.482596814Z TERMINAL CHILD SAYS:   Downloaded concurrent-queue v2.5.0
2025-11-03T08:42:45.483879133Z TERMINAL CHILD SAYS:   Downloaded cfg-if v1.0.4
2025-11-03T08:42:45.484859836Z TERMINAL CHILD SAYS:   Downloaded byteorder v1.5.0
2025-11-03T08:42:45.486119872Z TERMINAL CHILD SAYS:   Downloaded endi v1.1.0
2025-11-03T08:42:45.487019290Z TERMINAL CHILD SAYS:   Downloaded darling_macro v0.21.3
2025-11-03T08:42:45.487673249Z TERMINAL CHILD SAYS:   Downloaded base64 v0.22.1
2025-11-03T08:42:45.491468077Z TERMINAL CHILD SAYS:   Downloaded deranged v0.5.4
2025-11-03T08:42:45.492512021Z TERMINAL CHILD SAYS:   Downloaded cargo-platform v0.1.9
2025-11-03T08:42:45.493449371Z TERMINAL CHILD SAYS:   Downloaded blocking v1.6.2
2025-11-03T08:42:45.494379006Z TERMINAL CHILD SAYS:   Downloaded gdk-pixbuf v0.18.5
2025-11-03T08:42:45.496212057Z TERMINAL CHILD SAYS:   Downloaded gdk v0.18.2
2025-11-03T08:42:45.501160679Z TERMINAL CHILD SAYS:   Downloaded futures-util v0.3.31
2025-11-03T08:42:45.512367944Z TERMINAL CHILD SAYS:   Downloaded futures-lite v2.6.1
2025-11-03T08:42:45.513820929Z TERMINAL CHILD SAYS:   Downloaded embed-resource v3.0.6
2025-11-03T08:42:45.515337716Z TERMINAL CHILD SAYS:   Downloaded dlib v0.5.2
2025-11-03T08:42:45.516070906Z TERMINAL CHILD SAYS:   Downloaded cookie v0.18.1
2025-11-03T08:42:45.518171147Z TERMINAL CHILD SAYS:   Downloaded cairo-sys-rs v0.18.2
2025-11-03T08:42:45.518997636Z TERMINAL CHILD SAYS:   Downloaded form_urlencoded v1.2.2
2025-11-03T08:42:45.519650723Z TERMINAL CHILD SAYS:   Downloaded dyn-clone v1.0.20
2025-11-03T08:42:45.521184523Z TERMINAL CHILD SAYS:   Downloaded dtoa v1.0.10
2025-11-03T08:42:45.522620345Z TERMINAL CHILD SAYS:   Downloaded dlopen2_derive v0.4.1
2025-11-03T08:42:45.523387931Z TERMINAL CHILD SAYS:   Downloaded displaydoc v0.2.5
2025-11-03T08:42:45.525906982Z TERMINAL CHILD SAYS:   Downloaded crc32fast v1.5.0
2025-11-03T08:42:45.527430151Z TERMINAL CHILD SAYS:   Downloaded bytecheck v0.6.12
2025-11-03T08:42:45.528188890Z TERMINAL CHILD SAYS:   Downloaded bollard-stubs v1.49.1-rc.28.4.0
2025-11-03T08:42:45.530374414Z TERMINAL CHILD SAYS:   Downloaded futures-channel v0.3.31
2025-11-03T08:42:45.531781261Z TERMINAL CHILD SAYS:   Downloaded funty v2.0.0
2025-11-03T08:42:45.532352162Z TERMINAL CHILD SAYS:   Downloaded errno v0.3.14
2025-11-03T08:42:45.533517257Z TERMINAL CHILD SAYS:   Downloaded cfg-expr v0.15.8
2025-11-03T08:42:45.536105320Z TERMINAL CHILD SAYS:   Downloaded cfb v0.7.3
2025-11-03T08:42:45.539145136Z TERMINAL CHILD SAYS:   Downloaded bytecheck_derive v0.6.12
2025-11-03T08:42:45.539726225Z TERMINAL CHILD SAYS:   Downloaded block-buffer v0.10.4
2025-11-03T08:42:45.540496386Z TERMINAL CHILD SAYS:   Downloaded cfg_aliases v0.2.1
2025-11-03T08:42:45.541196544Z TERMINAL CHILD SAYS:   Downloaded bitflags v1.3.2
2025-11-03T08:42:45.543887132Z TERMINAL CHILD SAYS:   Downloaded autocfg v1.5.0
2025-11-03T08:42:45.545358673Z TERMINAL CHILD SAYS:   Downloaded async-task v4.7.1
2025-11-03T08:42:45.547383640Z TERMINAL CHILD SAYS:   Downloaded futures-io v0.3.31
2025-11-03T08:42:45.548008614Z TERMINAL CHILD SAYS:   Downloaded dirs-sys v0.5.0
2025-11-03T08:42:45.548887122Z TERMINAL CHILD SAYS:   Downloaded borsh-derive v1.5.7
2025-11-03T08:42:45.551348944Z TERMINAL CHILD SAYS:   Downloaded axum-core v0.5.5
2025-11-03T08:42:45.553048339Z TERMINAL CHILD SAYS:   Downloaded atomic-waker v1.1.2
2025-11-03T08:42:45.553988745Z TERMINAL CHILD SAYS:   Downloaded async-signal v0.2.13
2025-11-03T08:42:45.555103284Z TERMINAL CHILD SAYS:   Downloaded atk v0.18.2
2025-11-03T08:42:45.662747084Z TERMINAL CHILD SAYS:    Compiling unicode-ident v1.0.19
2025-11-03T08:42:45.662770308Z TERMINAL CHILD SAYS:    Compiling quote v1.0.41
2025-11-03T08:42:45.662783583Z TERMINAL CHILD SAYS:    Compiling proc-macro2 v1.0.101
2025-11-03T08:42:45.662791168Z TERMINAL CHILD SAYS:    Compiling serde_core v1.0.228
2025-11-03T08:42:45.662816847Z TERMINAL CHILD SAYS:    Compiling serde v1.0.228
2025-11-03T08:42:45.663427173Z TERMINAL CHILD SAYS:    Compiling hashbrown v0.16.0
2025-11-03T08:42:45.663453433Z TERMINAL CHILD SAYS:    Compiling equivalent v1.0.2
2025-11-03T08:42:45.667725612Z TERMINAL CHILD SAYS:    Compiling smallvec v1.15.1
2025-11-03T08:42:45.673760037Z TERMINAL CHILD SAYS:    Compiling cfg-if v1.0.4
2025-11-03T08:42:45.679451207Z TERMINAL CHILD SAYS:    Compiling heck v0.5.0
2025-11-03T08:42:45.684916655Z TERMINAL CHILD SAYS:    Compiling pkg-config v0.3.32
2025-11-03T08:42:45.684995957Z TERMINAL CHILD SAYS:    Compiling winnow v0.5.40
2025-11-03T08:42:45.691984655Z TERMINAL CHILD SAYS:    Compiling libc v0.2.177
2025-11-03T08:42:45.696016676Z TERMINAL CHILD SAYS:    Compiling target-lexicon v0.12.16
2025-11-03T08:42:45.707254509Z TERMINAL CHILD SAYS:    Compiling version-compare v0.2.0
2025-11-03T08:42:45.707979263Z TERMINAL CHILD SAYS:    Compiling memchr v2.7.6
2025-11-03T08:42:45.747939944Z TERMINAL CHILD SAYS:    Compiling zerocopy v0.8.27
2025-11-03T08:42:45.847882685Z TERMINAL CHILD SAYS:    Compiling itoa v1.0.15
2025-11-03T08:42:45.916606722Z TERMINAL CHILD SAYS:    Compiling pin-project-lite v0.2.16
2025-11-03T08:42:45.943059033Z TERMINAL CHILD SAYS:    Compiling fnv v1.0.7
2025-11-03T08:42:45.965011711Z TERMINAL CHILD SAYS:    Compiling syn v1.0.109
2025-11-03T08:42:45.979176915Z TERMINAL CHILD SAYS:    Compiling autocfg v1.5.0
2025-11-03T08:42:46.001032567Z TERMINAL CHILD SAYS:    Compiling futures-core v0.3.31
2025-11-03T08:42:46.017448009Z TERMINAL CHILD SAYS:    Compiling version_check v0.9.5
2025-11-03T08:42:46.102071351Z TERMINAL CHILD SAYS:    Compiling writeable v0.6.1
2025-11-03T08:42:46.196623817Z TERMINAL CHILD SAYS:    Compiling indexmap v2.11.4
2025-11-03T08:42:46.207681456Z TERMINAL CHILD SAYS:    Compiling litemap v0.8.0
2025-11-03T08:42:46.284176063Z TERMINAL CHILD SAYS:    Compiling winnow v0.7.13
2025-11-03T08:42:46.284651591Z TERMINAL CHILD SAYS:    Compiling thiserror v1.0.69
2025-11-03T08:42:46.309065669Z TERMINAL CHILD SAYS:    Compiling bytes v1.10.1
2025-11-03T08:42:46.358379273Z TERMINAL CHILD SAYS:    Compiling icu_normalizer_data v2.0.0
2025-11-03T08:42:46.394816485Z TERMINAL CHILD SAYS:    Compiling icu_properties_data v2.0.1
2025-11-03T08:42:46.401707806Z TERMINAL CHILD SAYS:    Compiling once_cell v1.21.3
2025-11-03T08:42:46.521416358Z TERMINAL CHILD SAYS:    Compiling cfg-expr v0.15.8
2025-11-03T08:42:46.567323315Z TERMINAL CHILD SAYS:    Compiling stable_deref_trait v1.2.1
2025-11-03T08:42:46.582592658Z TERMINAL CHILD SAYS:    Compiling ryu v1.0.20
2025-11-03T08:42:46.667478532Z TERMINAL CHILD SAYS:    Compiling slab v0.4.11
2025-11-03T08:42:46.752219068Z TERMINAL CHILD SAYS:    Compiling siphasher v1.0.1
2025-11-03T08:42:46.761516875Z TERMINAL CHILD SAYS:    Compiling utf8_iter v1.0.4
2025-11-03T08:42:46.797492375Z TERMINAL CHILD SAYS:    Compiling thiserror v2.0.17
2025-11-03T08:42:46.860437023Z TERMINAL CHILD SAYS:    Compiling syn v2.0.106
2025-11-03T08:42:46.892341918Z TERMINAL CHILD SAYS:    Compiling http v1.3.1
2025-11-03T08:42:46.937624794Z TERMINAL CHILD SAYS:    Compiling phf_shared v0.11.3
2025-11-03T08:42:46.955652735Z TERMINAL CHILD SAYS:    Compiling futures-sink v0.3.31
2025-11-03T08:42:46.998610320Z TERMINAL CHILD SAYS:    Compiling aho-corasick v1.1.3
2025-11-03T08:42:47.010137145Z TERMINAL CHILD SAYS:    Compiling regex-syntax v0.8.8
2025-11-03T08:42:47.038260898Z TERMINAL CHILD SAYS:    Compiling strsim v0.11.1
2025-11-03T08:42:47.092460985Z TERMINAL CHILD SAYS:    Compiling ident_case v1.0.1
2025-11-03T08:42:47.122413100Z TERMINAL CHILD SAYS:    Compiling pin-utils v0.1.0
2025-11-03T08:42:47.172468801Z TERMINAL CHILD SAYS:    Compiling siphasher v0.3.11
2025-11-03T08:42:47.185116827Z TERMINAL CHILD SAYS:    Compiling getrandom v0.1.16
2025-11-03T08:42:47.225785380Z TERMINAL CHILD SAYS:    Compiling futures-task v0.3.31
2025-11-03T08:42:47.334802551Z TERMINAL CHILD SAYS:    Compiling parking_lot_core v0.9.12
2025-11-03T08:42:47.358073516Z TERMINAL CHILD SAYS:    Compiling byteorder v1.5.0
2025-11-03T08:42:47.380690452Z TERMINAL CHILD SAYS:    Compiling toml_writer v1.0.4
2025-11-03T08:42:47.469430085Z TERMINAL CHILD SAYS:    Compiling getrandom v0.2.16
2025-11-03T08:42:47.505251229Z TERMINAL CHILD SAYS:    Compiling bitflags v1.3.2
2025-11-03T08:42:47.553076190Z TERMINAL CHILD SAYS:    Compiling futures-channel v0.3.31
2025-11-03T08:42:47.580366552Z TERMINAL CHILD SAYS:    Compiling typeid v1.0.3
2025-11-03T08:42:47.597186806Z TERMINAL CHILD SAYS:    Compiling rand_core v0.6.4
2025-11-03T08:42:47.607317815Z TERMINAL CHILD SAYS:    Compiling utf-8 v0.7.6
2025-11-03T08:42:47.630647633Z TERMINAL CHILD SAYS:    Compiling rand_core v0.5.1
2025-11-03T08:42:47.699052108Z TERMINAL CHILD SAYS:    Compiling scopeguard v1.2.0
2025-11-03T08:42:47.752470251Z TERMINAL CHILD SAYS:    Compiling erased-serde v0.4.8
2025-11-03T08:42:47.763535144Z TERMINAL CHILD SAYS:    Compiling lock_api v0.4.14
2025-11-03T08:42:47.768564639Z TERMINAL CHILD SAYS:    Compiling anyhow v1.0.100
2025-11-03T08:42:47.776693094Z TERMINAL CHILD SAYS:    Compiling phf_shared v0.8.0
2025-11-03T08:42:47.822471305Z TERMINAL CHILD SAYS:    Compiling rand_pcg v0.2.1
2025-11-03T08:42:47.892441050Z TERMINAL CHILD SAYS:    Compiling unic-char-range v0.9.0
2025-11-03T08:42:47.921445605Z TERMINAL CHILD SAYS:    Compiling unic-common v0.9.0
2025-11-03T08:42:47.968145467Z TERMINAL CHILD SAYS:    Compiling futures-io v0.3.31
2025-11-03T08:42:47.981386997Z TERMINAL CHILD SAYS:    Compiling proc-macro-hack v0.5.20+deprecated
2025-11-03T08:42:47.986079058Z TERMINAL CHILD SAYS:    Compiling unic-ucd-version v0.9.0
2025-11-03T08:42:47.986273620Z TERMINAL CHILD SAYS:    Compiling unic-char-property v0.9.0
2025-11-03T08:42:48.043979161Z TERMINAL CHILD SAYS:    Compiling ppv-lite86 v0.2.21
2025-11-03T08:42:48.071890769Z TERMINAL CHILD SAYS:    Compiling toml_parser v1.0.4
2025-11-03T08:42:48.112664743Z TERMINAL CHILD SAYS:    Compiling phf_shared v0.10.0
2025-11-03T08:42:48.123083361Z TERMINAL CHILD SAYS:    Compiling new_debug_unreachable v1.0.6
2025-11-03T08:42:48.124932944Z TERMINAL CHILD SAYS:    Compiling getrandom v0.3.4
2025-11-03T08:42:48.140532357Z TERMINAL CHILD SAYS:    Compiling serde_json v1.0.145
2025-11-03T08:42:48.165651110Z TERMINAL CHILD SAYS:    Compiling unic-ucd-ident v0.9.0
2025-11-03T08:42:48.220298100Z TERMINAL CHILD SAYS:    Compiling proc-macro-error-attr v1.0.4
2025-11-03T08:42:48.285172773Z TERMINAL CHILD SAYS:    Compiling precomputed-hash v0.1.1
2025-11-03T08:42:48.380038616Z TERMINAL CHILD SAYS:    Compiling mac v0.1.1
2025-11-03T08:42:48.405480096Z TERMINAL CHILD SAYS:    Compiling parking_lot v0.12.5
2025-11-03T08:42:48.417549187Z TERMINAL CHILD SAYS:    Compiling rand_chacha v0.3.1
2025-11-03T08:42:48.431296923Z TERMINAL CHILD SAYS:    Compiling semver v1.0.27
2025-11-03T08:42:48.447516952Z TERMINAL CHILD SAYS:    Compiling toml_datetime v0.7.3
2025-11-03T08:42:48.458921203Z TERMINAL CHILD SAYS:    Compiling rand_chacha v0.2.2
2025-11-03T08:42:48.515485654Z TERMINAL CHILD SAYS:    Compiling futf v0.1.5
2025-11-03T08:42:48.573419972Z TERMINAL CHILD SAYS:    Compiling serde_spanned v1.0.3
2025-11-03T08:42:48.624255722Z TERMINAL CHILD SAYS:    Compiling rand v0.8.5
2025-11-03T08:42:48.638402261Z TERMINAL CHILD SAYS:    Compiling rand v0.7.3
2025-11-03T08:42:48.680201372Z TERMINAL CHILD SAYS:    Compiling rustc_version v0.4.1
2025-11-03T08:42:48.694534126Z TERMINAL CHILD SAYS:    Compiling proc-macro-error v1.0.4
2025-11-03T08:42:48.707370602Z TERMINAL CHILD SAYS:    Compiling percent-encoding v2.3.2
2025-11-03T08:42:48.742256580Z TERMINAL CHILD SAYS:    Compiling log v0.4.28
2025-11-03T08:42:48.749500776Z TERMINAL CHILD SAYS:    Compiling dtoa v1.0.10
2025-11-03T08:42:48.848905377Z TERMINAL CHILD SAYS:    Compiling same-file v1.0.6
2025-11-03T08:42:48.861410511Z TERMINAL CHILD SAYS:    Compiling dtoa-short v0.3.5
2025-11-03T08:42:48.862289840Z TERMINAL CHILD SAYS:    Compiling form_urlencoded v1.2.2
2025-11-03T08:42:48.874932897Z TERMINAL CHILD SAYS:    Compiling toml v0.9.8
2025-11-03T08:42:48.884325065Z TERMINAL CHILD SAYS:    Compiling tendril v0.4.3
2025-11-03T08:42:48.939908212Z TERMINAL CHILD SAYS:    Compiling walkdir v2.5.0
2025-11-03T08:42:48.978984614Z TERMINAL CHILD SAYS:    Compiling indexmap v1.9.3
2025-11-03T08:42:48.987841790Z TERMINAL CHILD SAYS:    Compiling value-bag v1.11.1
2025-11-03T08:42:49.013010419Z TERMINAL CHILD SAYS:    Compiling camino v1.2.1
2025-11-03T08:42:49.036258780Z TERMINAL CHILD SAYS:    Compiling dunce v1.0.5
2025-11-03T08:42:49.097037961Z TERMINAL CHILD SAYS:    Compiling nodrop v0.1.14
2025-11-03T08:42:49.114455987Z TERMINAL CHILD SAYS:    Compiling glob v0.3.3
2025-11-03T08:42:49.118401853Z TERMINAL CHILD SAYS:    Compiling convert_case v0.4.0
2025-11-03T08:42:49.167964131Z TERMINAL CHILD SAYS:    Compiling matches v0.1.10
2025-11-03T08:42:49.224979684Z TERMINAL CHILD SAYS:    Compiling servo_arc v0.2.0
2025-11-03T08:42:49.302094644Z TERMINAL CHILD SAYS:    Compiling phf_generator v0.11.3
2025-11-03T08:42:49.306543160Z TERMINAL CHILD SAYS:    Compiling phf_generator v0.10.0
2025-11-03T08:42:49.331774649Z TERMINAL CHILD SAYS:    Compiling regex-automata v0.4.13
2025-11-03T08:42:49.357401393Z TERMINAL CHILD SAYS:    Compiling phf v0.8.0
2025-11-03T08:42:49.391009671Z TERMINAL CHILD SAYS:    Compiling phf_generator v0.8.0
2025-11-03T08:42:49.391204072Z TERMINAL CHILD SAYS:    Compiling fxhash v0.2.1
2025-11-03T08:42:49.403618963Z TERMINAL CHILD SAYS:    Compiling schemars v0.8.22
2025-11-03T08:42:49.458597215Z TERMINAL CHILD SAYS:    Compiling string_cache_codegen v0.5.4
2025-11-03T08:42:49.468425085Z TERMINAL CHILD SAYS:    Compiling phf_codegen v0.11.3
2025-11-03T08:42:49.468469690Z TERMINAL CHILD SAYS:    Compiling phf_codegen v0.8.0
2025-11-03T08:42:49.474477845Z TERMINAL CHILD SAYS:    Compiling hashbrown v0.12.3
2025-11-03T08:42:49.538418955Z TERMINAL CHILD SAYS:    Compiling selectors v0.24.0
2025-11-03T08:42:49.560311346Z TERMINAL CHILD SAYS:    Compiling dyn-clone v1.0.20
2025-11-03T08:42:49.573292389Z TERMINAL CHILD SAYS:    Compiling crossbeam-utils v0.8.21
2025-11-03T08:42:49.624512052Z TERMINAL CHILD SAYS:    Compiling heck v0.4.1
2025-11-03T08:42:49.650566793Z TERMINAL CHILD SAYS:    Compiling signal-hook-registry v1.4.6
2025-11-03T08:42:49.658092877Z TERMINAL CHILD SAYS:    Compiling typenum v1.19.0
2025-11-03T08:42:49.703645567Z TERMINAL CHILD SAYS:    Compiling option-ext v0.2.0
2025-11-03T08:42:49.711291931Z TERMINAL CHILD SAYS:    Compiling generic-array v0.14.9
2025-11-03T08:42:49.792243488Z TERMINAL CHILD SAYS:    Compiling gio v0.18.4
2025-11-03T08:42:49.838144283Z TERMINAL CHILD SAYS:    Compiling markup5ever v0.14.1
2025-11-03T08:42:49.922357550Z TERMINAL CHILD SAYS:    Compiling socket2 v0.6.1
2025-11-03T08:42:49.995197566Z TERMINAL CHILD SAYS:    Compiling serde-untagged v0.1.9
2025-11-03T08:42:50.009648485Z TERMINAL CHILD SAYS:    Compiling mio v1.0.4
2025-11-03T08:42:50.022100467Z TERMINAL CHILD SAYS:    Compiling memoffset v0.9.1
2025-11-03T08:42:50.040760134Z TERMINAL CHILD SAYS:    Compiling find-msvc-tools v0.1.4
2025-11-03T08:42:50.046182861Z TERMINAL CHILD SAYS:    Compiling shlex v1.3.0
2025-11-03T08:42:50.234798092Z TERMINAL CHILD SAYS:    Compiling cc v1.2.41
2025-11-03T08:42:50.242731854Z TERMINAL CHILD SAYS:    Compiling dirs-sys v0.5.0
2025-11-03T08:42:50.523652897Z TERMINAL CHILD SAYS:    Compiling dirs v6.0.0
2025-11-03T08:42:50.542447002Z TERMINAL CHILD SAYS:    Compiling field-offset v0.3.6
2025-11-03T08:42:50.571157595Z TERMINAL CHILD SAYS:    Compiling cpufeatures v0.2.17
2025-11-03T08:42:50.585749935Z TERMINAL CHILD SAYS:    Compiling gtk v0.18.2
2025-11-03T08:42:50.616425861Z TERMINAL CHILD SAYS:    Compiling parking v2.2.1
2025-11-03T08:42:50.626895838Z TERMINAL CHILD SAYS:    Compiling concurrent-queue v2.5.0
2025-11-03T08:42:50.757333216Z TERMINAL CHILD SAYS:    Compiling tracing-core v0.1.34
2025-11-03T08:42:50.768194540Z TERMINAL CHILD SAYS:    Compiling x11 v2.21.0
2025-11-03T08:42:50.773498209Z TERMINAL CHILD SAYS:    Compiling base64 v0.22.1
2025-11-03T08:42:50.802258588Z TERMINAL CHILD SAYS:    Compiling atomic-waker v1.1.2
2025-11-03T08:42:50.817173834Z TERMINAL CHILD SAYS:    Compiling httparse v1.10.1
2025-11-03T08:42:50.868877080Z TERMINAL CHILD SAYS:    Compiling simd-adler32 v0.3.7
2025-11-03T08:42:50.893708465Z TERMINAL CHILD SAYS:    Compiling crc32fast v1.5.0
2025-11-03T08:42:50.925833229Z TERMINAL CHILD SAYS:    Compiling adler2 v2.0.1
2025-11-03T08:42:50.965081709Z TERMINAL CHILD SAYS:    Compiling powerfmt v0.2.0
2025-11-03T08:42:51.041520176Z TERMINAL CHILD SAYS:    Compiling synstructure v0.13.2
2025-11-03T08:42:51.054676352Z TERMINAL CHILD SAYS:    Compiling darling_core v0.21.3
2025-11-03T08:42:51.081090259Z TERMINAL CHILD SAYS:    Compiling serde_derive_internals v0.29.1
2025-11-03T08:42:51.119041692Z TERMINAL CHILD SAYS:    Compiling embed-resource v3.0.6
2025-11-03T08:42:51.188561795Z TERMINAL CHILD SAYS:    Compiling num-conv v0.1.0
2025-11-03T08:42:51.199837470Z TERMINAL CHILD SAYS:    Compiling time-core v0.1.6
2025-11-03T08:42:51.330204013Z TERMINAL CHILD SAYS:    Compiling tauri-winres v0.3.3
2025-11-03T08:42:51.347418731Z TERMINAL CHILD SAYS:    Compiling lazy_static v1.5.0
2025-11-03T08:42:51.371887042Z TERMINAL CHILD SAYS:    Compiling time-macros v0.2.24
2025-11-03T08:42:51.428574056Z TERMINAL CHILD SAYS:    Compiling crypto-common v0.1.6
2025-11-03T08:42:51.467627042Z TERMINAL CHILD SAYS:    Compiling block-buffer v0.10.4
2025-11-03T08:42:51.587855612Z TERMINAL CHILD SAYS:    Compiling regex v1.12.2
2025-11-03T08:42:51.617250091Z TERMINAL CHILD SAYS:    Compiling digest v0.10.7
2025-11-03T08:42:51.668760189Z TERMINAL CHILD SAYS:    Compiling deranged v0.5.4
2025-11-03T08:42:51.692463829Z TERMINAL CHILD SAYS:    Compiling miniz_oxide v0.8.9
2025-11-03T08:42:51.715410464Z TERMINAL CHILD SAYS:    Compiling http-body v1.0.1
2025-11-03T08:42:51.801336732Z TERMINAL CHILD SAYS:    Compiling cookie v0.18.1
2025-11-03T08:42:51.810604843Z TERMINAL CHILD SAYS:    Compiling x11-dl v2.21.0
2025-11-03T08:42:51.824446498Z TERMINAL CHILD SAYS:    Compiling raw-window-handle v0.6.2
2025-11-03T08:42:51.872425702Z TERMINAL CHILD SAYS:    Compiling num_threads v0.1.7
2025-11-03T08:42:52.020805557Z TERMINAL CHILD SAYS:    Compiling fdeflate v0.3.7
2025-11-03T08:42:52.035487327Z TERMINAL CHILD SAYS:    Compiling toml_edit v0.23.7
2025-11-03T08:42:52.143766184Z TERMINAL CHILD SAYS:    Compiling flate2 v1.1.4
2025-11-03T08:42:52.266458439Z TERMINAL CHILD SAYS:    Compiling try-lock v0.2.5
2025-11-03T08:42:52.329981008Z TERMINAL CHILD SAYS:    Compiling mime v0.3.17
2025-11-03T08:42:52.359068902Z TERMINAL CHILD SAYS:    Compiling tower-service v0.3.3
2025-11-03T08:42:52.390401883Z TERMINAL CHILD SAYS:    Compiling cssparser v0.29.6
2025-11-03T08:42:52.424607421Z TERMINAL CHILD SAYS:    Compiling phf_macros v0.10.0
2025-11-03T08:42:52.440976433Z TERMINAL CHILD SAYS:    Compiling fastrand v2.3.0
2025-11-03T08:42:52.580426302Z TERMINAL CHILD SAYS:    Compiling png v0.17.16
2025-11-03T08:42:52.590279070Z TERMINAL CHILD SAYS:    Compiling want v0.3.1
2025-11-03T08:42:52.634836428Z TERMINAL CHILD SAYS:    Compiling proc-macro-crate v3.4.0
2025-11-03T08:42:52.687117547Z TERMINAL CHILD SAYS:    Compiling event-listener v5.4.1
2025-11-03T08:42:52.718519060Z TERMINAL CHILD SAYS:    Compiling crossbeam-channel v0.5.15
2025-11-03T08:42:52.971678989Z TERMINAL CHILD SAYS:    Compiling rustix v1.1.2
2025-11-03T08:42:52.981320162Z TERMINAL CHILD SAYS:    Compiling tauri-runtime v2.8.0
2025-11-03T08:42:53.006383439Z TERMINAL CHILD SAYS:    Compiling httpdate v1.0.3
2025-11-03T08:42:53.111378364Z TERMINAL CHILD SAYS:    Compiling serde_derive v1.0.228
2025-11-03T08:42:53.127082055Z TERMINAL CHILD SAYS:    Compiling zerofrom-derive v0.1.6
2025-11-03T08:42:53.134433766Z TERMINAL CHILD SAYS:    Compiling yoke-derive v0.8.0
2025-11-03T08:42:53.151475894Z TERMINAL CHILD SAYS:    Compiling zerovec-derive v0.11.1
2025-11-03T08:42:53.173874682Z TERMINAL CHILD SAYS:    Compiling displaydoc v0.2.5
2025-11-03T08:42:53.183350389Z TERMINAL CHILD SAYS:    Compiling thiserror-impl v1.0.69
2025-11-03T08:42:53.207007461Z TERMINAL CHILD SAYS:    Compiling thiserror-impl v2.0.17
2025-11-03T08:42:53.230411599Z TERMINAL CHILD SAYS:    Compiling futures-macro v0.3.31
2025-11-03T08:42:53.238446374Z TERMINAL CHILD SAYS:    Compiling phf_macros v0.11.3
2025-11-03T08:42:53.365283965Z TERMINAL CHILD SAYS:    Compiling cssparser-macros v0.6.1
2025-11-03T08:42:53.461074460Z TERMINAL CHILD SAYS:    Compiling phf v0.10.1
2025-11-03T08:42:53.591198438Z TERMINAL CHILD SAYS:    Compiling ctor v0.2.9
2025-11-03T08:42:53.679341928Z TERMINAL CHILD SAYS:    Compiling derive_more v0.99.20
2025-11-03T08:42:54.041410224Z TERMINAL CHILD SAYS:    Compiling match_token v0.1.0
2025-11-03T08:42:54.102403602Z TERMINAL CHILD SAYS:    Compiling schemars_derive v0.8.22
2025-11-03T08:42:54.201408025Z TERMINAL CHILD SAYS:    Compiling darling_macro v0.21.3
2025-11-03T08:42:54.211607804Z TERMINAL CHILD SAYS:    Compiling futures-util v0.3.31
2025-11-03T08:42:54.223377302Z TERMINAL CHILD SAYS:    Compiling phf v0.11.3
2025-11-03T08:42:54.275610429Z TERMINAL CHILD SAYS:    Compiling tokio-macros v2.6.0
2025-11-03T08:42:54.536564631Z TERMINAL CHILD SAYS:    Compiling tracing-attributes v0.1.30
2025-11-03T08:42:54.573800115Z TERMINAL CHILD SAYS:    Compiling serde_repr v0.1.20
2025-11-03T08:42:54.729917394Z TERMINAL CHILD SAYS:    Compiling enumflags2_derive v0.7.12
2025-11-03T08:42:54.789422890Z TERMINAL CHILD SAYS:    Compiling time v0.3.44
2025-11-03T08:42:54.856489236Z TERMINAL CHILD SAYS:    Compiling dlopen2_derive v0.4.1
2025-11-03T08:42:54.890422854Z TERMINAL CHILD SAYS:    Compiling zerofrom v0.1.6
2025-11-03T08:42:54.904483227Z TERMINAL CHILD SAYS:    Compiling darling v0.21.3
2025-11-03T08:42:54.925543279Z TERMINAL CHILD SAYS:    Compiling wry v0.53.4
2025-11-03T08:42:54.954415761Z TERMINAL CHILD SAYS:    Compiling serde_with_macros v3.15.0
2025-11-03T08:42:54.991943282Z TERMINAL CHILD SAYS:    Compiling yoke v0.8.0
2025-11-03T08:42:55.160896224Z TERMINAL CHILD SAYS:    Compiling zerovec v0.11.4
2025-11-03T08:42:55.179969130Z TERMINAL CHILD SAYS:    Compiling zerotrie v0.2.2
2025-11-03T08:42:55.241958490Z TERMINAL CHILD SAYS:    Compiling tokio v1.48.0
2025-11-03T08:42:55.657105502Z TERMINAL CHILD SAYS:    Compiling ico v0.4.0
2025-11-03T08:42:55.714716941Z TERMINAL CHILD SAYS:    Compiling dlopen2 v0.8.0
2025-11-03T08:42:55.788944403Z TERMINAL CHILD SAYS:    Compiling event-listener-strategy v0.5.4
2025-11-03T08:42:55.903301967Z TERMINAL CHILD SAYS:    Compiling futures-lite v2.6.1
2025-11-03T08:42:55.961260037Z TERMINAL CHILD SAYS:    Compiling http-body-util v0.1.3
2025-11-03T08:42:56.128286439Z TERMINAL CHILD SAYS:    Compiling sha2 v0.10.9
2025-11-03T08:42:56.194397059Z TERMINAL CHILD SAYS:    Compiling tinystr v0.8.1
2025-11-03T08:42:56.212707690Z TERMINAL CHILD SAYS:    Compiling potential_utf v0.1.3
2025-11-03T08:42:56.232007729Z TERMINAL CHILD SAYS:    Compiling rand_core v0.9.3
2025-11-03T08:42:56.310869872Z TERMINAL CHILD SAYS:    Compiling tracing v0.1.41
2025-11-03T08:42:56.354589580Z TERMINAL CHILD SAYS:    Compiling icu_collections v2.0.0
2025-11-03T08:42:56.386476568Z TERMINAL CHILD SAYS:    Compiling icu_locale_core v2.0.0
2025-11-03T08:42:56.392082795Z TERMINAL CHILD SAYS:    Compiling serde_with v3.15.0
2025-11-03T08:42:56.671404401Z TERMINAL CHILD SAYS:    Compiling futures-executor v0.3.31
2025-11-03T08:42:56.688538385Z TERMINAL CHILD SAYS:    Compiling linux-raw-sys v0.11.0
2025-11-03T08:42:56.707232567Z TERMINAL CHILD SAYS:    Compiling endi v1.1.0
2025-11-03T08:42:56.825130813Z TERMINAL CHILD SAYS:    Compiling tauri-runtime-wry v2.8.1
2025-11-03T08:42:56.827873000Z TERMINAL CHILD SAYS:    Compiling unicode-segmentation v1.12.0
2025-11-03T08:42:56.843852718Z TERMINAL CHILD SAYS:    Compiling hex v0.4.3
2025-11-03T08:42:56.905265326Z TERMINAL CHILD SAYS:    Compiling rand_chacha v0.9.0
2025-11-03T08:42:56.971233524Z TERMINAL CHILD SAYS:    Compiling icu_provider v2.0.0
2025-11-03T08:42:57.083019776Z TERMINAL CHILD SAYS:    Compiling serialize-to-javascript-impl v0.1.2
2025-11-03T08:42:57.151415028Z TERMINAL CHILD SAYS:    Compiling async-io v2.6.0
2025-11-03T08:42:57.276685964Z TERMINAL CHILD SAYS:    Compiling icu_properties v2.0.1
2025-11-03T08:42:57.325984595Z TERMINAL CHILD SAYS:    Compiling toml_datetime v0.6.3
2025-11-03T08:42:57.368103735Z TERMINAL CHILD SAYS:    Compiling serde_spanned v0.6.9
2025-11-03T08:42:57.382261013Z TERMINAL CHILD SAYS:    Compiling bitflags v2.9.4
2025-11-03T08:42:57.391626940Z TERMINAL CHILD SAYS:    Compiling icu_normalizer v2.0.0
2025-11-03T08:42:57.403688666Z TERMINAL CHILD SAYS:    Compiling string_cache v0.8.9
2025-11-03T08:42:57.476360937Z TERMINAL CHILD SAYS:    Compiling toml_edit v0.20.2
2025-11-03T08:42:57.484901608Z TERMINAL CHILD SAYS:    Compiling uuid v1.18.1
2025-11-03T08:42:57.485104666Z TERMINAL CHILD SAYS:    Compiling cargo-platform v0.1.9
2025-11-03T08:42:57.505459871Z TERMINAL CHILD SAYS:    Compiling jsonptr v0.6.3
2025-11-03T08:42:57.681454840Z TERMINAL CHILD SAYS:    Compiling cargo_metadata v0.19.2
2025-11-03T08:42:57.700125778Z TERMINAL CHILD SAYS:    Compiling toml_edit v0.19.15
2025-11-03T08:42:57.700307966Z TERMINAL CHILD SAYS:    Compiling cargo_toml v0.22.3
2025-11-03T08:42:57.894108400Z TERMINAL CHILD SAYS:    Compiling cfb v0.7.3
2025-11-03T08:42:57.929682861Z TERMINAL CHILD SAYS:    Compiling json-patch v3.0.1
2025-11-03T08:42:58.148422193Z TERMINAL CHILD SAYS:    Compiling dpi v0.1.2
2025-11-03T08:42:58.451430212Z TERMINAL CHILD SAYS:    Compiling idna_adapter v1.2.1
2025-11-03T08:42:58.585287264Z TERMINAL CHILD SAYS:    Compiling idna v1.1.0
2025-11-03T08:42:58.585828738Z TERMINAL CHILD SAYS:    Compiling html5ever v0.29.1
2025-11-03T08:42:58.602695921Z TERMINAL CHILD SAYS:    Compiling infer v0.19.0
2025-11-03T08:42:58.635794183Z TERMINAL CHILD SAYS:    Compiling zvariant_utils v3.2.1
2025-11-03T08:42:58.871081338Z TERMINAL CHILD SAYS:    Compiling keyboard-types v0.7.0
2025-11-03T08:42:59.006101301Z TERMINAL CHILD SAYS:    Compiling url v2.5.7
2025-11-03T08:42:59.097446783Z TERMINAL CHILD SAYS:    Compiling serialize-to-javascript v0.1.2
2025-11-03T08:42:59.216944611Z TERMINAL CHILD SAYS:    Compiling proc-macro-crate v1.3.1
2025-11-03T08:42:59.255142151Z TERMINAL CHILD SAYS:    Compiling zvariant_derive v5.8.0
2025-11-03T08:42:59.420564596Z TERMINAL CHILD SAYS:    Compiling toml v0.8.2
2025-11-03T08:42:59.431909392Z TERMINAL CHILD SAYS:    Compiling proc-macro-crate v2.0.2
2025-11-03T08:42:59.434427642Z TERMINAL CHILD SAYS:    Compiling kuchikiki v0.8.8-speedreader
2025-11-03T08:42:59.506677305Z TERMINAL CHILD SAYS:    Compiling urlpattern v0.3.0
2025-11-03T08:42:59.740742945Z TERMINAL CHILD SAYS:    Compiling hyper v1.7.0
2025-11-03T08:42:59.867418922Z TERMINAL CHILD SAYS:    Compiling system-deps v6.2.2
2025-11-03T08:42:59.967795622Z TERMINAL CHILD SAYS:    Compiling enumflags2 v0.7.12
2025-11-03T08:43:00.002767712Z TERMINAL CHILD SAYS:    Compiling rand v0.9.2
2025-11-03T08:43:00.146938379Z TERMINAL CHILD SAYS:    Compiling sha1 v0.10.6
2025-11-03T08:43:00.188623610Z TERMINAL CHILD SAYS:    Compiling num-traits v0.2.19
2025-11-03T08:43:00.204450827Z TERMINAL CHILD SAYS:    Compiling cfg_aliases v0.2.1
2025-11-03T08:43:00.258493618Z TERMINAL CHILD SAYS:    Compiling data-encoding v2.9.0
2025-11-03T08:43:00.351416391Z TERMINAL CHILD SAYS:    Compiling tauri-utils v2.7.0
2025-11-03T08:43:00.425463226Z TERMINAL CHILD SAYS:    Compiling static_assertions v1.1.0
2025-11-03T08:43:00.479874291Z TERMINAL CHILD SAYS:    Compiling async-task v4.7.1
2025-11-03T08:43:00.600554496Z TERMINAL CHILD SAYS:    Compiling gtk3-macros v0.18.2
2025-11-03T08:43:00.623651326Z TERMINAL CHILD SAYS:    Compiling hyper-util v0.1.17
2025-11-03T08:43:00.646460948Z TERMINAL CHILD SAYS:    Compiling glib-sys v0.18.1
2025-11-03T08:43:00.657361055Z TERMINAL CHILD SAYS:    Compiling gobject-sys v0.18.0
2025-11-03T08:43:00.681531195Z TERMINAL CHILD SAYS:    Compiling gio-sys v0.18.1
2025-11-03T08:43:00.766247126Z TERMINAL CHILD SAYS:    Compiling gdk-sys v0.18.2
2025-11-03T08:43:00.961804782Z TERMINAL CHILD SAYS:    Compiling pango-sys v0.18.0
2025-11-03T08:43:01.088259014Z TERMINAL CHILD SAYS:    Compiling atk-sys v0.18.2
2025-11-03T08:43:01.096592068Z TERMINAL CHILD SAYS:    Compiling gdk-pixbuf-sys v0.18.0
2025-11-03T08:43:01.136907542Z TERMINAL CHILD SAYS:    Compiling cairo-sys-rs v0.18.2
2025-11-03T08:43:01.174803496Z TERMINAL CHILD SAYS:    Compiling glib-macros v0.18.5
2025-11-03T08:43:01.260749315Z TERMINAL CHILD SAYS:    Compiling gtk-sys v0.18.2
2025-11-03T08:43:01.274646024Z TERMINAL CHILD SAYS:    Compiling javascriptcore-rs-sys v1.1.1
2025-11-03T08:43:01.385552242Z TERMINAL CHILD SAYS:    Compiling soup3-sys v0.5.0
2025-11-03T08:43:01.450828817Z TERMINAL CHILD SAYS:    Compiling webkit2gtk-sys v2.0.1
2025-11-03T08:43:01.574264244Z TERMINAL CHILD SAYS:    Compiling gdkx11-sys v0.18.2
2025-11-03T08:43:01.581805626Z TERMINAL CHILD SAYS:    Compiling zvariant v5.8.0
2025-11-03T08:43:01.905243646Z TERMINAL CHILD SAYS:    Compiling tungstenite v0.28.0
2025-11-03T08:43:02.042402020Z TERMINAL CHILD SAYS:    Compiling hyperlocal v0.9.1
2025-11-03T08:43:02.086405978Z TERMINAL CHILD SAYS:    Compiling nix v0.30.1
2025-11-03T08:43:02.126590612Z TERMINAL CHILD SAYS:    Compiling tokio-util v0.7.16
2025-11-03T08:43:02.143874030Z TERMINAL CHILD SAYS:    Compiling bollard-stubs v1.49.1-rc.28.4.0
2025-11-03T08:43:02.301941695Z TERMINAL CHILD SAYS:    Compiling serde_urlencoded v0.7.1
2025-11-03T08:43:02.430589726Z TERMINAL CHILD SAYS:    Compiling async-channel v2.5.0
2025-11-03T08:43:02.482078689Z TERMINAL CHILD SAYS:    Compiling rust_decimal v1.39.0
2025-11-03T08:43:02.502288505Z TERMINAL CHILD SAYS:    Compiling tokio-tungstenite v0.28.0
2025-11-03T08:43:02.597404897Z TERMINAL CHILD SAYS:    Compiling async-lock v3.4.1
2025-11-03T08:43:02.609376260Z TERMINAL CHILD SAYS:    Compiling matchers v0.2.0
2025-11-03T08:43:02.699433049Z TERMINAL CHILD SAYS:    Compiling piper v0.2.4
2025-11-03T08:43:02.713719243Z TERMINAL CHILD SAYS:    Compiling sharded-slab v0.1.7
2025-11-03T08:43:02.743177221Z TERMINAL CHILD SAYS:    Compiling tracing-log v0.2.0
2025-11-03T08:43:02.899285846Z TERMINAL CHILD SAYS:    Compiling polling v3.11.0
2025-11-03T08:43:02.966105026Z TERMINAL CHILD SAYS:    Compiling is-docker v0.2.0
2025-11-03T08:43:03.121304203Z TERMINAL CHILD SAYS:    Compiling thread_local v1.1.9
2025-11-03T08:43:03.153905083Z TERMINAL CHILD SAYS:    Compiling nu-ansi-term v0.50.3
2025-11-03T08:43:03.183389472Z TERMINAL CHILD SAYS:    Compiling arrayvec v0.7.6
2025-11-03T08:43:03.329428634Z TERMINAL CHILD SAYS:    Compiling rfd v0.15.4
2025-11-03T08:43:03.336780064Z TERMINAL CHILD SAYS:    Compiling is-wsl v0.4.0
2025-11-03T08:43:03.414407435Z TERMINAL CHILD SAYS:    Compiling tracing-subscriber v0.3.20
2025-11-03T08:43:03.435544553Z TERMINAL CHILD SAYS:    Compiling async-signal v0.2.13
2025-11-03T08:43:03.473398255Z TERMINAL CHILD SAYS:    Compiling blocking v1.6.2
2025-11-03T08:43:03.756512070Z TERMINAL CHILD SAYS:    Compiling gdkwayland-sys v0.18.2
2025-11-03T08:43:03.808166569Z TERMINAL CHILD SAYS:    Compiling zbus_names v4.2.0
2025-11-03T08:43:03.867553866Z TERMINAL CHILD SAYS:    Compiling async-process v2.5.0
2025-11-03T08:43:03.948422858Z TERMINAL CHILD SAYS:    Compiling async-executor v1.13.3
2025-11-03T08:43:04.235668151Z TERMINAL CHILD SAYS:    Compiling futures v0.3.31
2025-11-03T08:43:04.247342196Z TERMINAL CHILD SAYS:    Compiling async-broadcast v0.7.2
2025-11-03T08:43:04.292408032Z TERMINAL CHILD SAYS:    Compiling async-trait v0.1.89
2025-11-03T08:43:04.331477656Z TERMINAL CHILD SAYS:    Compiling ordered-stream v0.2.0
2025-11-03T08:43:04.467222768Z TERMINAL CHILD SAYS:    Compiling sync_wrapper v1.0.2
2025-11-03T08:43:04.539341138Z TERMINAL CHILD SAYS:    Compiling utf8-width v0.1.7
2025-11-03T08:43:04.558303712Z TERMINAL CHILD SAYS:    Compiling pathdiff v0.2.3
2025-11-03T08:43:04.563376831Z TERMINAL CHILD SAYS:    Compiling zbus_macros v5.12.0
2025-11-03T08:43:04.605502722Z TERMINAL CHILD SAYS:    Compiling tower-layer v0.3.3
2025-11-03T08:43:04.611257462Z TERMINAL CHILD SAYS:    Compiling open v5.3.2
2025-11-03T08:43:04.649042132Z TERMINAL CHILD SAYS:    Compiling byte-unit v5.1.6
2025-11-03T08:43:04.663875861Z TERMINAL CHILD SAYS:    Compiling fern v0.7.1
2025-11-03T08:43:04.748467622Z TERMINAL CHILD SAYS:    Compiling tower v0.5.2
2025-11-03T08:43:04.756412816Z TERMINAL CHILD SAYS:    Compiling axum-core v0.5.5
2025-11-03T08:43:04.775366393Z TERMINAL CHILD SAYS:    Compiling matchit v0.8.4
2025-11-03T08:43:04.987425047Z TERMINAL CHILD SAYS:    Compiling glib v0.18.5
2025-11-03T08:43:06.042904286Z TERMINAL CHILD SAYS:    Compiling axum v0.8.6
2025-11-03T08:43:06.989920470Z TERMINAL CHILD SAYS:    Compiling zbus v5.12.0
2025-11-03T08:43:07.293628688Z TERMINAL CHILD SAYS:    Compiling tauri-build v2.4.1
2025-11-03T08:43:07.293792070Z TERMINAL CHILD SAYS:    Compiling tauri-plugin v2.4.0
2025-11-03T08:43:07.293799635Z TERMINAL CHILD SAYS:    Compiling tauri-codegen v2.4.0
2025-11-03T08:43:08.750748473Z TERMINAL CHILD SAYS:    Compiling tauri v2.8.5
2025-11-03T08:43:08.750777308Z TERMINAL CHILD SAYS:    Compiling tauri-plugin-fs v2.4.2
2025-11-03T08:43:08.750780414Z TERMINAL CHILD SAYS:    Compiling tauri-macros v2.4.0
2025-11-03T08:43:08.750895674Z TERMINAL CHILD SAYS:    Compiling tauri-plugin-dialog v2.4.0
2025-11-03T08:43:08.750907787Z TERMINAL CHILD SAYS:    Compiling tauri-plugin-opener v2.5.0
2025-11-03T08:43:08.750910823Z TERMINAL CHILD SAYS:    Compiling tauri-plugin-log v2.7.0
2025-11-03T08:43:08.750913458Z TERMINAL CHILD SAYS:    Compiling aperture_client v0.0.1 (/home/runner/workspace/aperture/aperture/backend)
2025-11-03T08:43:10.385655861Z TERMINAL CHILD SAYS:    Compiling cairo-rs v0.18.5
2025-11-03T08:43:10.385833520Z TERMINAL CHILD SAYS:    Compiling atk v0.18.2
2025-11-03T08:43:10.385841125Z TERMINAL CHILD SAYS:    Compiling javascriptcore-rs v1.1.2
2025-11-03T08:43:10.623269279Z TERMINAL CHILD SAYS:    Compiling bollard v0.19.3
2025-11-03T08:43:11.866861924Z TERMINAL CHILD SAYS:    Compiling aperture_lib v0.0.1 (/home/runner/workspace/aperture/aperture_lib)
2025-11-03T08:43:12.806584423Z TERMINAL CHILD SAYS:    Compiling aperture_server v0.0.1 (/home/runner/workspace/aperture/server)
2025-11-03T08:43:18.771729167Z TERMINAL CHILD SAYS:    Compiling gdk-pixbuf v0.18.5
2025-11-03T08:43:18.771755297Z TERMINAL CHILD SAYS:    Compiling pango v0.18.3
2025-11-03T08:43:18.771763603Z TERMINAL CHILD SAYS:    Compiling soup3 v0.5.0
2025-11-03T08:43:20.034579434Z TERMINAL CHILD SAYS:    Compiling gdk v0.18.2
2025-11-03T08:43:22.142336977Z TERMINAL CHILD SAYS:    Compiling gdkx11 v0.18.2
2025-11-03T08:43:35.886399771Z TERMINAL CHILD SAYS:    Compiling webkit2gtk v2.0.1
2025-11-03T08:43:35.886433596Z TERMINAL CHILD SAYS:    Compiling tao v0.34.4
2025-11-03T08:43:35.886446470Z TERMINAL CHILD SAYS:    Compiling muda v0.17.1
2025-11-03T08:43:53.626844112Z incoming frame with text: {"t":"execute.command","seq":3,"command":"cd aperture"}
2025-11-03T08:43:53.627011030Z processing request ExecuteCommandRequest(seq=3, command=cd aperture)
2025-11-03T08:43:53.627022352Z EXECUTING COMMAND REQUEST
2025-11-03T08:43:53.627025969Z going to write to child writer cd aperture
2025-11-03T08:43:58.823006642Z incoming frame with text: {"t":"execute.command","seq":3,"command":"bun i"}
2025-11-03T08:43:58.823186856Z processing request ExecuteCommandRequest(seq=3, command=bun i)
2025-11-03T08:43:58.823192036Z EXECUTING COMMAND REQUEST
2025-11-03T08:43:58.823195413Z going to write to child writer bun i
2025-11-03T08:44:02.507824382Z TERMINAL CHILD SAYS:     Finished `dev` profile [unoptimized + debuginfo] target(s) in 1m 19s
2025-11-03T08:44:02.605301047Z TERMINAL CHILD SAYS: bun install v1.3.1 (89fa0f34)
2025-11-03T08:44:06.567806701Z TERMINAL CHILD SAYS: 
2025-11-03T08:44:06.567845905Z TERMINAL CHILD SAYS: + @eslint/js@9.36.0
2025-11-03T08:44:06.567851256Z TERMINAL CHILD SAYS: + @tauri-apps/cli@2.8.4
2025-11-03T08:44:06.567875462Z TERMINAL CHILD SAYS: + @testing-library/jest-dom@6.9.1
2025-11-03T08:44:06.567886844Z TERMINAL CHILD SAYS: + @testing-library/react@16.3.0
2025-11-03T08:44:06.567968049Z TERMINAL CHILD SAYS: + @testing-library/user-event@14.6.1
2025-11-03T08:44:06.567973820Z TERMINAL CHILD SAYS: + @types/prismjs@1.26.5
2025-11-03T08:44:06.567983689Z TERMINAL CHILD SAYS: + @types/react@18.3.24
2025-11-03T08:44:06.567986213Z TERMINAL CHILD SAYS: + @types/react-dom@18.3.7
2025-11-03T08:44:06.568297698Z TERMINAL CHILD SAYS: + @typescript-eslint/eslint-plugin@8.44.0
2025-11-03T08:44:06.568308419Z TERMINAL CHILD SAYS: + @typescript-eslint/parser@8.44.0
2025-11-03T08:44:06.568347423Z TERMINAL CHILD SAYS: + @vitejs/plugin-react@4.7.0
2025-11-03T08:44:06.568354386Z TERMINAL CHILD SAYS: + eslint@9.36.0
2025-11-03T08:44:06.568357633Z TERMINAL CHILD SAYS: + eslint-config-prettier@10.1.8
2025-11-03T08:44:06.568360668Z TERMINAL CHILD SAYS: + eslint-plugin-prettier@5.5.4
2025-11-03T08:44:06.568392720Z TERMINAL CHILD SAYS: + eslint-plugin-react@7.37.5
2025-11-03T08:44:06.568398991Z TERMINAL CHILD SAYS: + eslint-plugin-react-hooks@5.2.0
2025-11-03T08:44:06.568401647Z TERMINAL CHILD SAYS: + eslint-plugin-react-refresh@0.4.20
2025-11-03T08:44:06.568464196Z TERMINAL CHILD SAYS: + eslint-plugin-simple-import-sort@12.1.1
2025-11-03T08:44:06.568507769Z TERMINAL CHILD SAYS: + globals@16.4.0
2025-11-03T08:44:06.568629782Z TERMINAL CHILD SAYS: + jsdom@27.0.0
2025-11-03T08:44:06.568639801Z TERMINAL CHILD SAYS: + prettier@3.6.2
2025-11-03T08:44:06.568643228Z TERMINAL CHILD SAYS: + typescript@5.9.2
2025-11-03T08:44:06.568876383Z TERMINAL CHILD SAYS: + typescript-eslint@8.44.0
2025-11-03T08:44:06.568884859Z TERMINAL CHILD SAYS: + vite@6.3.6
2025-11-03T08:44:06.568914806Z TERMINAL CHILD SAYS: + vitest@3.2.4
2025-11-03T08:44:06.568921900Z TERMINAL CHILD SAYS: + @codemirror/lang-javascript@6.2.4
2025-11-03T08:44:06.568925437Z TERMINAL CHILD SAYS: + @codemirror/view@6.38.6
2025-11-03T08:44:06.569014036Z TERMINAL CHILD SAYS: + @emotion/react@11.14.0
2025-11-03T08:44:06.569020558Z TERMINAL CHILD SAYS: + @emotion/styled@11.14.1
2025-11-03T08:44:06.569023674Z TERMINAL CHILD SAYS: + @mui/icons-material@7.3.2
2025-11-03T08:44:06.569026520Z TERMINAL CHILD SAYS: + @mui/material@7.3.2
2025-11-03T08:44:06.569039665Z TERMINAL CHILD SAYS: + @mui/x-tree-view@8.11.3
2025-11-03T08:44:06.569071656Z TERMINAL CHILD SAYS: + @tauri-apps/api@2.8.0
2025-11-03T08:44:06.569074451Z TERMINAL CHILD SAYS: + @tauri-apps/plugin-dialog@2.4.0
2025-11-03T08:44:06.569111402Z TERMINAL CHILD SAYS: + @tauri-apps/plugin-fs@2.4.2
2025-11-03T08:44:06.569118636Z TERMINAL CHILD SAYS: + @tauri-apps/plugin-log@2.7.0
2025-11-03T08:44:06.569121180Z TERMINAL CHILD SAYS: + @tauri-apps/plugin-opener@2.5.0
2025-11-03T08:44:06.569123956Z TERMINAL CHILD SAYS: + @tsparticles/react@3.0.0
2025-11-03T08:44:06.569126190Z TERMINAL CHILD SAYS: + @tsparticles/slim@3.9.1
2025-11-03T08:44:06.569324018Z TERMINAL CHILD SAYS: + @uiw/codemirror-theme-dracula@4.25.2
2025-11-03T08:44:06.569335720Z TERMINAL CHILD SAYS: + @uiw/react-codemirror@4.25.2
2025-11-03T08:44:06.569366018Z TERMINAL CHILD SAYS: + @xterm/xterm@5.5.0
2025-11-03T08:44:06.569371739Z TERMINAL CHILD SAYS: + framer-motion@12.23.22
2025-11-03T08:44:06.569396105Z TERMINAL CHILD SAYS: + jiti@2.6.0
2025-11-03T08:44:06.569398650Z TERMINAL CHILD SAYS: + notistack@3.0.2
2025-11-03T08:44:06.569418097Z TERMINAL CHILD SAYS: + npm@11.6.0
2025-11-03T08:44:06.569434148Z TERMINAL CHILD SAYS: + prismjs@1.30.0
2025-11-03T08:44:06.569447363Z TERMINAL CHILD SAYS: + react@18.3.1
2025-11-03T08:44:06.569473263Z TERMINAL CHILD SAYS: + react-dom@18.3.1
2025-11-03T08:44:06.569479384Z TERMINAL CHILD SAYS: + react-is@18.3.1
2025-11-03T08:44:06.569550640Z TERMINAL CHILD SAYS: + react-resizable-panels@3.0.6
2025-11-03T08:44:06.569556191Z TERMINAL CHILD SAYS: + react-router@7.9.1
2025-11-03T08:44:06.569558876Z TERMINAL CHILD SAYS: + react-simple-code-editor@0.14.1
2025-11-03T08:44:06.569561100Z TERMINAL CHILD SAYS: + react-xtermjs@1.0.10
2025-11-03T08:44:06.569621536Z TERMINAL CHILD SAYS: 
2025-11-03T08:44:06.569628810Z TERMINAL CHILD SAYS: 540 packages installed [3.96s]
2025-11-03T08:44:14.111625377Z incoming frame with text: {"t":"execute.command","seq":3,"command":"bun run build"}
2025-11-03T08:44:14.111871276Z processing request ExecuteCommandRequest(seq=3, command=bun run build)
2025-11-03T08:44:14.111879111Z EXECUTING COMMAND REQUEST
2025-11-03T08:44:14.111881526Z going to write to child writer bun run build
2025-11-03T08:44:14.114096124Z TERMINAL CHILD SAYS: $ tsc && vite build
2025-11-03T08:44:16.330363493Z TERMINAL CHILD SAYS: vite v6.3.6 building for production...
2025-11-03T08:44:16.362790819Z TERMINAL CHILD SAYS: transforming...
2025-11-03T08:44:16.557639333Z TERMINAL CHILD SAYS: 
2025-11-03T08:44:16.557668238Z TERMINAL CHILD SAYS: ../assets/fonts/JetBrainsMono-VariableFont_wght.ttf referenced in ../assets/fonts/JetBrainsMono-VariableFont_wght.ttf didn't resolve at build time, it will remain unchanged to be resolved at runtime
2025-11-03T08:44:18.900751545Z TERMINAL CHILD SAYS: ? 1847 modules transformed.
2025-11-03T08:44:19.315542722Z TERMINAL CHILD SAYS: rendering chunks...
2025-11-03T08:44:19.330758654Z TERMINAL CHILD SAYS: computing gzip size...
2025-11-03T08:44:19.367676132Z TERMINAL CHILD SAYS: dist/index.html                     0.97 kB ? gzip:   0.49 kB
2025-11-03T08:44:19.367687304Z TERMINAL CHILD SAYS: dist/assets/index-2Ua8iRFL.css      2.47 kB ? gzip:   0.98 kB
2025-11-03T08:44:19.367738040Z TERMINAL CHILD SAYS: dist/assets/index-cRlm3p4a.js   1,768.71 kB ? gzip: 545.93 kB
2025-11-03T08:44:19.367741808Z TERMINAL CHILD SAYS: 
2025-11-03T08:44:19.367774430Z TERMINAL CHILD SAYS: (!) Some chunks are larger than 500 kB after minification. Consider:
2025-11-03T08:44:19.367785521Z TERMINAL CHILD SAYS: - Using dynamic import() to code-split the application
2025-11-03T08:44:19.367835086Z TERMINAL CHILD SAYS: - Use build.rollupOptions.output.manualChunks to improve chunking: https://rollupjs.org/configuration-options/#output-manualchunks
2025-11-03T08:44:19.367882206Z TERMINAL CHILD SAYS: - Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
2025-11-03T08:44:19.367959964Z TERMINAL CHILD SAYS: ? built in 3.02s
2025-11-03T08:44:26.507755078Z incoming frame with text: {"t":"execute.command","seq":3,"command":"cd ../session"}
2025-11-03T08:44:26.507895907Z processing request ExecuteCommandRequest(seq=3, command=cd ../session)
2025-11-03T08:44:26.507905976Z EXECUTING COMMAND REQUEST
2025-11-03T08:44:26.507909723Z going to write to child writer cd ../session
2025-11-03T08:45:33.460691971Z incoming frame with text: {"t":"execute.command","seq":3,"command":"gradle fatJar"}
2025-11-03T08:45:33.460798724Z processing request ExecuteCommandRequest(seq=3, command=gradle fatJar)
2025-11-03T08:45:33.460808964Z EXECUTING COMMAND REQUEST
2025-11-03T08:45:33.460812220Z going to write to child writer gradle fatJar
2025-11-03T08:45:33.816630172Z TERMINAL CHILD SAYS: 
2025-11-03T08:45:33.816671591Z TERMINAL CHILD SAYS: Welcome to Gradle 8.14.3!
2025-11-03T08:45:33.816722659Z TERMINAL CHILD SAYS: 
2025-11-03T08:45:33.816775109Z TERMINAL CHILD SAYS: Here are the highlights of this release:
2025-11-03T08:45:33.816785899Z TERMINAL CHILD SAYS:  - Java 24 support
2025-11-03T08:45:33.816958799Z TERMINAL CHILD SAYS:  - GraalVM Native Image toolchain selection
2025-11-03T08:45:33.816982976Z TERMINAL CHILD SAYS:  - Enhancements to test reporting
2025-11-03T08:45:33.817021309Z TERMINAL CHILD SAYS:  - Build Authoring improvements
2025-11-03T08:45:33.817053420Z TERMINAL CHILD SAYS: 
2025-11-03T08:45:33.817513388Z TERMINAL CHILD SAYS: For more details see https://docs.gradle.org/8.14.3/release-notes.html
2025-11-03T08:45:33.817527856Z TERMINAL CHILD SAYS: 
2025-11-03T08:45:33.916412097Z TERMINAL CHILD SAYS: Starting a Gradle Daemon (subsequent builds will be faster)
2025-11-03T08:45:54.817246664Z TERMINAL CHILD SAYS: > Task :checkKotlinGradlePluginConfigurationErrors SKIPPED
2025-11-03T08:45:57.916442763Z TERMINAL CHILD SAYS: > Task :processResources NO-SOURCE
2025-11-03T08:46:01.716429780Z TERMINAL CHILD SAYS: > Task :compileKotlin
2025-11-03T08:46:01.716469676Z TERMINAL CHILD SAYS: > Task :compileJava NO-SOURCE
2025-11-03T08:46:01.716486268Z TERMINAL CHILD SAYS: > Task :classes UP-TO-DATE
2025-11-03T08:46:02.780393134Z TERMINAL CHILD SAYS: > Task :fatJar
2025-11-03T08:46:02.780415597Z TERMINAL CHILD SAYS: 
2025-11-03T08:46:02.780436878Z TERMINAL CHILD SAYS: BUILD SUCCESSFUL in 29s
2025-11-03T08:46:02.780454101Z TERMINAL CHILD SAYS: 2 actionable tasks: 2 executed
```
