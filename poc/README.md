# Aperture IDE

Aperture is an open-source self-hostable remote development IDE with specialised software engineers, 
quality assurance professionals, project managers etc.

## Installation and development

Before contributing to or testing Aperture you must make sure you have all the dependencies necessary for starting the
project. To enable easier development, we have made a `flake.nix` file with the nix package manager that contains all required configurations. To open a shell that has all dependencies installed and configured for the PATH of the shell, run:

```shell
# run inside the team-100/poc
nix develop
```
## Runnig the Demo

After setting up our environment, you simply need to run the demo. This can be done in the following way:

1. Navigate to the `/team-100/poc/aperture/` folder.
2. Run the command `bun run tauri dev`.
3. Play around with the demo. Enjoy!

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
