# Functional Requirements
## Must

### General
- User must be able to select which server to connect to.
- User must be able to register.
- User must be able to login (authenticate).
- User must be able to see a list of projects.
- User must be able to create a new project.
- User must be able to select a project and then a session for that project.
- User must be able to create a new session for a project.
- User must be able to destroy a session.

### Server
- The filesystem of a session must persist after the user disconnects.

### Dev view
- All tools and libraries must be automatically installed.
- Code edits should sync between client and server.
- In-editor filetree should allow creation, reorganization and deletion.
- Multiple users should be able to interact with filesystem / system.
- Users must be able to use a terminal into the server (separate for each user on a session).
- User must be able to execute the code.
- User must be able to write or edit a nix config for a session. (Should this be in the Dev view? Or are we going to have a dedicated UI for this?)

### PM view (Copy GitLab for PoC)
- User must be able to change the name of a project.
- User must be able to leave a project.
- User must be able to delete a project. (maybe only 'owner'?, could be anyone for PoC)
- User must be able to add another user to a project.
- User must be able to remove another user from a project.
- User must be able to see a list of open issues.
- User must be able to see a list of closed issues.
- User must be able to see a list of all issues.
- User must be able to create issues.
- User must be able to change the status of an issue ('OPEN', or 'CLOSED').
- User must be able to change the title of an issue.
- User must be able to change the description of an issue.
- User must be able to change the assignee of an issue.
- User must be able to change the weight of an issue.
- User must be able to delete issues.

### QA view
- Bugs must be reproducible for different OS, different versions of tools, different hardware (arch + qty)).
- User must be able to run projects in different software environments to ensure environment-agnostic correctness.
- User must be able to write and run various types of tests (unit, integration, end-to-end).
- User must be able to view metrics on code quality to identify troublesome components.

### DevOps view (Copy GitLab for PoC)
- Environments must be reproducible - if code works locally, it should work on CI/CD.
- User must be able to write a .yaml file to configure a pipeline.
- User must be able run the pipeline manually.
- The pipeline should run in a session defined by the nix config for the project.

## Should

### General

### Server
- The server should enforce a maximum number of sessions per user.

### Dev view
- The IDE should offer intellisense.
- The IDE should show compilation errors.
- User Should be able to copy a nix config from earlier session on this project.

### DevOps view
- User should be able to make pipelines run on X (couldd be commits to main / master, but version control tool is required.)
- User should be able to see the execution steps of the pipeline, and how they are linked.
- The execution step should show a pending, running, succeeded, or failed state.
- The execution step should show the running time.

## Could

### General

### Server
- Server could allocate hardware resources for user / limit resource usage per user.

### Dev view
- The IDE could offer features like code inspections and language server clients.
- The server seesion could be extensible, allowing external developers to create extensions that interact with a stable API.
- There could be multiple tabs for different files in the project.
- There could be local settings for the editor like tab width, text size, font etc.

### PM view
- User could be able to view metrics on developer productivity.

## Won't

### Server
- Enforce file system states for sessions. 