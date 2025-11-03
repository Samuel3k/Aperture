# System of Choice {#system-of-choice}

This section describes the solutions provided to the problems described above. Each choice presented with argumentation together with comparison to an alternative (inferior) choice. We will begin with a [description of the system](#project-description). Then, we will cover the [properties of the orchestrating server](#server-the-single-source-of-truth). Consequently, we will discuss how sessions will incorporate [reproducible environments](#reproducible-environments) and [how the client will accommodate our various stakeholders](#different-clients-on-different-views). Lastly, we will go over the [communication between the client and the server](#transportation-layer) and our vision for an extensible [plugin system](#plugin-system).

<!--
```
(Maybe extend tool usage?) - For creating the system we have opted to use very modern open source software some
of which is still not widely standardised in the industry (e.g. Tauri).
```
-->

[//]: # (Quality attributes were already described in their entirety in previous chapter)

## Architecture
To turn this idea into code, we must first choose how to distribute functionality. 
For this, we begin by discussing some well-known architectural styles, how they translate to our system,
and what are their strengths and weaknesses. 
Then, we will take the high-level description of the system,
and describe the flow of the application through it.

The architectures we consider include:

- Microservices,
- Monolithic,
- Peer-to-peer,
- Microkernel.

<!--
- Formulate hypotheses underlying architectural decisions
  - Four serious options (Modular Monolith, Microservices, Event-Driven, Serverless)
  - An analysis of trade-offs based on quality attribute goals (qualitative analysis)
  - A motivation for picking one as preferred
  - Antipattern: General list of pros/cons of microservice
-->

### Microservices

When separating a software architecture into microservices, a common strategy is to employ domain driven design. In our case we have several domains: developer domain, project management domain, authentication domain with the developer domain being possibly split into further extensible-on-their-own domains for code execution, language servers etc. However, splitting the developer domain would also separate different dependencies from each other which would otherwise work very elegantly if they lived on the same system, e.g. many language servers use the same binaries that would otherwise execute the project. If we separate them, we will lose on the reproducibility, and we might end up in very frustrating situations where the tools used for the language server differ from the ones used for building/executing them. The non-identical toolset could result in erroneous suggestions by the language server. 

This leaves splitting the developer domain any further a suboptimal decision. The rest of the domains alone are too small to make sense to exist on their own.

### Monolithic
Since our system inherently requires multiple significant components (i.e. a client separated from the server), 
a true monolithic architecture is not possible. Nevertheless, our principles of integrity and reliability
strongly align with the strengths of a monolithic architecture, so we can consider applying it to the **server component**.

Strengths:
 
- Minimal code duplication: all logic lives in the same codebase, can be reused effectively,
- Integrity, reliability: few moving parts, allows for heavy optimisation in the long run,

Weaknesses:

- Extensibility (lack thereof): both for core developers and plugin developers, scaling a monolithic system is often much harder than alternatives such as microkernel.
- Maintainability: onboarding new developers with the entire system codebase takes more effort than with smaller loosely coupled services.
- Limited horizontal scaling: if the orchestrator and session live in the same system, scaling up with distributed hardware is not an option.

### Peer-to-Peer

A peer-to-peer architecture would involve the editor serving as the source of truth, 
while servers act as relays, and are solely responsible for providing computing power.

Strengths:

- lower server cost,
- offline editing.

Weaknesses: 

- violates the principle of "server as the single source of truth",
- complicates authentication, 
- and reduces collaboration ability, as now the entire system's reliability is tied to that of the hosting client.

Central orchestration is a requirement for multi-user isolation and policy control,
thus a peer-to-peer system will not be considered.


### Microkernel

A microkernel architecture would mean that each domain (client, server, session) 
implements only the necessary functionality, and provides ports to be extended with plugins.

Strengths:

- flexibility: with only the system's core fixed, different arrangements of extensions can allow it to serve wildly different purposes.
- scaling: not all functionality is the burden of the developers, extensions can be created easily by open-source contributors,

Weaknesses: 

- integrity/security: bugs, issues, and vulnerabilities trickle down from every installed plugin, affecting the entire system.

Using both the knowledge that microkernel design is a great fit for IDEs, 
and that we are not building only an IDE,
we chose to adopt this design for the two components that the user interacts directly with:

- the session is a true microkernel: the base implementation only features necessary functionality (connecting to the client, tracking file operations, etc), while allowing developers to write plugins that provide any additional functionality they need.
- the client will also feature a plugin system, especially since this is where developers often expect the greatest level of customisability.

Since the orchestrating server is intended to be supervised and (directly) used by only a handful of system administrators,
we favour integrity over customisability, while still permitting the latter through open-source contribution.

-----


Thus, we arrive at our implementation - a hybrid structure that separates server and client whilst having the server orchestrate individual sessions which on themselves are extensible "microkernel-style" pieces of software. 

## Component Deep Dive

Having chosen the main architectural design we bring more attention to the individual components we described in the previous section for solution analysis: the client, server, session, and transport layer. We achieve this by adapting the container and component views of the C4 model @brown_c4model.

### Bridge Pattern for the Client/View UI

As we established in the [solution analysis section](#solution-analysis), our system must provide distinct views for our stakeholders. It is of upmost importance that we provide excellent user experience for all of them. Whether it is in the form of a stable and reliable connection, reproducible development environments, testing tools, or other – the system should handle it seamlessly. From this, we deduced that a single monolithic interface would be cluttered and inefficient. Therefore, a more sophisticated solution was required.

To address this challenge, our architecture makes use of the Bridge design pattern by decoupling the core client’s logic from the user interface implementation. The abstraction comes in the form of a BaseClient. It handles common responsibilities like managing the connection to the server, handling state, and exposing core functionalities (e.g., reading a file). Most importantly, it has no knowledge of how the UI is presented. Then, the implementation becomes the responsibility of the ClientView. It takes data from the BaseClient and renders an interface based on the role of the user. Additionally, it translates user actions (clicks, key presses) into commands for the BaseClient.

![Component view: Client](../assets/c4/client.png)

First, we will provide programmers with full-featured IDE experience. This view will render a code editor, file tree, debugging tools, and a terminal. For QA view will feature test suite runners and log viewers. For project managers, we will offer a high-level dashboard. This view will integrate with project management services to display task boards and burndown charts. Lastly, we will offer a CLI view. It is perfect for providing scripting functionality to DevOps users.

These views will be accessible to the user through three distinct ways. The native client will be an installable desktop client. Second, we will offer a web client as an accessibility-focused option. It will allow users to enjoy all features of the default application with no setup required. Finally, we will also provide a standalone terminal application for scripting and automation.

The benefits of this architecture are that each user will receive what they need, new views could be easily added, existing ones could be extended, and we abide by the principle of separation of concerns.

**An alternative** would be to make one single client with different interchangeable views - for developer, QA, DevOps etc. This way one single application would be able to access any view resulting in simpler packaging and distribution. However, we will succumb to bigger install sizes for our applications (since they will also have to handle the files for all other views) whilst the user will most likely use only one of them. Additionally, we will violate the DRY principle by having to implement the same logic for CLI, Web and native views. 

In the following section, we will introduce the module responsible for communication between the client and the orchestrating server.

### Custom RPC and Transportation Layer

Our system requires a robust, high-performance communication channel between each client and the orchestrating server. Therefore, we believe that a layered design is most suitable. In the application layer, we will define a language between the two parties, which establishes the appropriate commands and corresponding data structures which can be transmitted. The transport layer will handle the delivery mechanism for language communication. As a result, the language itself is agnostic to how messages are exchanged.

Different client platforms have different technical capabilities. For example, browser-based clients are sandboxed and are restricted to WebSockets for real-time, bidirectional communication. On the other hand, native clients have unrestricted network access and can use more fundamental protocols like raw TCP.

![Component view: Communication](../assets/c4/transport.png)

Our architecture solves this by defining an abstract Transporter interface. The application logic will code against this simple interface, allowing the concrete implementation to be swapped based on the client's environment.

**An alternative** would be to simply support only web socket implementation and bind our whole infrastructure to that, by eliminating the transport layer as its own component. Whilst this may result in simpler implementation, we may miss out on the benefits in what different environments give us. For native clients, we can have a TCPTransporter implementation with a high-performance implementation. It will connect directly via a TCP socket, bypassing the overhead of the HTTP upgrade and WebSocket framing. Then, for clients running in a browser, we can implement a WebSocketTransporter handling the WebSocket handshake, message framing, and security automatically. This is universal and focused on compatibility. For request-response interactions or as a fallback, we can also have an HTTPSTransporter.

This design allows us to support browser-based clients, which is crucial for accessibility. Additionally, we leverage the optimal transportation mechanism for each environment, and we maintain a clean application-level protocol across the entire ecosystem.

In the following section, we will cover the orchestration of sessions.

### Structure of the Orchestrating Server

Fundamentally, the server supplies:

- computation power
- a single source of truth

These two are inherently contradicting: scaling computation power will eventually require a distributed system,
while maintaining consistency strongly favours a centralised design.
In an effort to address this, we split the consistency that must be upkept into 2: the real-time status of the users' files,
and the persistence after they are done. The first is passed on to the **session**, which, for security, among other reasons,
runs in an isolated (containerised) environment, and can thus be ran on separate hardware. **Alternatively**, 
it would be simpler to simply run everything on a single set of hardware, with an upper limit on scalability.

But what if we mimicked this practice for the other components of the server,
such as authentication, storage, connection handling, session handling, and orchestration?
This would tend closer to a microservices architecture, and thus permit even more horizontal scaling.
Why this is not a good idea was something we learnt when trying to actually implement it:
these components are highly inter-connected, and thus need a very large API to use each other effectively.
The combination of the code-duplication downside of microservice architecture and the overhead every
component interaction has to go through proved very impractical for this system.

**Instead** the chosen architecture (as a refactoring in our proof-of-concept) consists of 
_a centralised server process_, which is in its own a **monolithic** system, loosely
coupled with the sessions it manages.

### Orchestration of Sessions and Reproducible Environments

Many solutions have been created to easily recreate environments where all dependencies are already configured: from dev containers to full-blown VMs. However, one solution beats the rest in terms of reproducibility and ease of use (once set up) because of the way it is implement: the Nix package manager.

Nix allows for **declarative** (as described in the solution analysis section - a highly desired characteristic to have) configuration of development environments. This means that the whole setup is defined in a so-called "flake" (a pair of a configuration and a version lock file). Nix will then use this file to declaratively spawn an environment where all the dependencies are present and all environment variables are set. From an architectural viewpoint, nix works by storing packages in one global store (called nix-store). It pairs package and version together allowing the system to hold multiple versions of the same package. Those combinations are then identified by a unique id. The configuration file will create symlinks for the binary executables by pointing them to the implementations in those packages in the nix store.

![Component view: Server](../assets/c4/server.png)

The server will orchestrate those sessions using docker and running them inside own containers. This brings additional safety benefits as those projects are run in isolation between each other on their own components. Another benefit of this approach is that we can define hard hardware resource limits to prevent improper resource allocation or even system takeovers. Finally, one big convenience is that we can easily have one implementation of a session that will run in each container and expose its API on one particular port. Because containers allow for port to port mapping where we map the internal container port to an external host one, we can expose each session on a free port of the server and tell provide this port for the clients to connect to. 

**As alternative** would be to have all projects and configurations live on the server filesystem itself at the same time. This way, packages would not be duplicated in different isolated containers and overall less disk space will be used. Also, since the same system will be used, startup time will be negligibly low. 

However, we lose on several other aspects we believe the optimal system would have (described in the solution analysis chapter). First, we will heavily lose on the reproducibility of environments as we no longer have small unit-like configurations for each project but instead replicate the behaviour on a user's personal computer or laptop: one system where all packages and dependencies for many different projects live. Second, being able to run the environment on different operating systems/(simulated) architectures becomes virtually impossible as we lock ourselves to whatever architecture and operating system the server has. If we replicate the server on different virtual machines, we lose on one of the few benefits this solution has: reducing package duplication.


### Microkernel Session

Finally, comes the session. We define a session to be the running entity inside those nix-powered isolated containers. The session has to provide the features needed by the client **inside this configured environment**. Given the fact that the industry uses many different tools that are made for a particular context (e.g. tools for Project Management, CI/CD, programming languages), Aperture has to provide low-level extensibility to support a plethora of those tools - a plugin system. To do this we dedicate the feature implementation to this session by implementing it as a microkernel.

![Component view: Session](../assets/c4/microkernel.png)

The session will be a process that with a port-adapter structure. On its own, it does very little number of things:

- it decides when the files that are being edited are to be saved
- it decides how to respond to requests by the client

However, the session has several ports on which many different implementations may be extended. For example, it keeps a map of entities that implement the LSP Port. The map connects languages to a particular Language Server implementation for this particular language. Idem for code execution. Since the session is written in Kotlin, the plugin system would utilise the JVM class loader to dynamically load classes that implement another plugin interface. The plugin interface can load extend the available language servers or overwrite the existing ones if the client desires an implementation that they deem superior over the Aperture managed system. This whole strategy will work identically for code execution, code linting etc. Via the plugin system, external open-source developers may also connect external ticket tools (e.g. Jira, YouTrack).

**An alternative** could be to have microservices-esque architecture where we put different language features in their own microservices: e.g. Java microservice which will have the java compiler, java language server etc. This would reduce disk space usage and provide different way of plugin implementation, where people can develop their own entire microservice that abides by some API rules used by the server. This implementation however has several significant drawbacks: latency would be increases as we no longer use resources in the same container. Additionally, we lose on the key benefit of the declarative environment system we described by not allowing it to also manage the language servers and execution environments. 

## Open-Source Components
The effectiveness of our architecture heavily depends on open-source software. For each component of our system, we evaluated reasonable alternatives and made a concrete choice. Now, we will highlight the most important decisions.

**Tauri for the Native Desktop Client**

To provide a rich user experience for our native client, we chose the Tauri framework @tauri-start. The client plays a critical role in our architecture - it provides the primary interface for developers, QA / DevOps engineers, and project managers. As a consequence, we were looking for way to create a high-performance and memory-efficient application while also utilize modern web technologies for UI development.

The most common alternative for this type of application is Electron @electronjs. However, Electron applications often suffer from large bundle sizes and high memory consumption because they bundle a full Chromium browser instance. For a tool that developers will run all day, this performance overhead is a significant drawback.

In contrast, Tauri provides a superior alternative. It utilizes a Rust backend and also the operating system’s native webview. This results in applications that are significantly smaller in size, faster, and more memory-efficient. The Rust backend ensures memory safety and performance for core logic, while still allowing us to build the user interface with standard web frameworks, giving us the best of both worlds.

**Y-CRDT for Real-Time Collaboration**

A core feature of our system is allowing multiple users to work together in the same environment simultaneously. To synchronize file states for collaborative editing, we selected `y-js` @yjs-docs and, more concretely, its Rust port, `y-rs` @yrs-docs. It provides a powerful implementation of Conflict-free Replicated Data Types (CRDTs) @crdt-tech.

First, a traditional alternative for real-time collaboration is Operational Transformation (OT) @wikipedia-ot. However, it is very well known for being complex to implement correctly, and demands a thorough reading of many research papers. Alternatively, It would also be possible to build a custom synchronization mechanism using WebSockets, but this approach requires handling of many edge cases.

On the other hand, CRDT are mathematically designed to ensure eventual consistency. We would have each client with its own replica and a primary replica inside the session. Edits can be initiated by each client, then, applied and broadcast by the session. This makes the system inherently more robust and resilient to network issues. We chose the mature `y.js` ecosystem specifically because it is highly performant and offers a Rust implementation. As a result, it can be easily integrated with our Tauri-based desktop client's backend, ensuring type safety and high-speed data synchronization.

**Nix for Reproducible Environments**

Nix is another open-source component that we rely upon for creating reproducible environments. Given that we use containers anyway for isolating each project on their own container, we do not necessarily get improvement in overhead caused by virtualization. However, one thing that we get by simply making predefined docker containers is very easily modifiable and a lot more reproducible environments within them. As described in the [orchestration of sessions and reproducible environments section](#orchestration-of-sessions-and-reproducible-environments) above, nix stores all package-version pairs in one big store that is then paired within the project. Thus, one can simply change the configuration in the declaratively-configurable `shell.nix` file. Passing this in the container configuration will spawn the container with the `shell.nix` created and all the dependencies created with one file.

## Customer Choice between Managed Cloud and Self-Hosting
The decision on whether to host on cloud or on premises is an important decision for any system. As discussed in the section on our [pricing model](#pricing-model-and-architectural-implications), our solution is to offer both options. 

Choosing the Aperture-managed cloud option means minimal setup and no maintenance for the customer. It is also more scalable, which is important as more computing power is regularly needed when hiring new developers and as projects get heavier over time. While the managed version of Aperture requires a paid subscription, this cost will be offset by the savings in server hardware and maintenance staff in most organizations.

The self-hosted version does have clear advantages as well. An on-premise solution will always results in the lowest latency which, given the constant synchronization between client and server, can result in better responsiveness. It is also the most suitable version for organizations with strict confidentiality requirements, as storing their code on an externally managed cloud can be a risk.

## Discussion of Proof-of-Concept

In this section, we will first state the aim of our proof-of-concept. Then, we will specify the methodology and experiments, as well as the required components for the implementation. We will present a discussion of the results and conclude with the risks and limitations.

### Goal of Proof of Concept

The primary goal of this PoC was to validate the core architectural design's **feasibility** and to demonstrate its ability to meet our key quality goals of **compatibility and reliability** for remote, collaborative code editing, building, and execution. Additionally, we aim to confirm that our chosen technologies can deliver a stable experience for users, and inform the project's future development and expansion.

### Implementation Scope

Our Proof of Concept (PoC) is an implementation of a subset of our solution. In order to complete it on time, we had to reduce the scale of the system to one we could develop within 10 weeks. The following diagram shows the components we selected to be part of the final PoC, circled in [red]{style="color: red"}:

![Selected components for PoC](../assets/miscellaneous/implemented.png)

We mainly reduced the scope by cutting out variants of various components, like the WebView and CLIview for the client. Since these are supposed to be interchangeable, we do not need them to prove the effectiveness of our architecture. Several of the components we do implement will also only have very basic features, including the language server and all views except the Dev view.

Crucially, we have kept all components we need to demonstrate the "novel" feature of our system, those being the remote editing, building and execution of code. Additionally, it is important to note that instead of CRDTs, we implemented a basic version of Operation Transformation, due to the out-of-scope complexity of integrating y-js with our Kotlin microkernel.

### Methodology and Experiments
We will show the soundness of our solution through two main experiments.

Our first experiment tests **compatibility** by using the system to build a project with many dependencies. We use the Aperture project itself for this, as it uses three programming languages and therefore has many dependencies. The key is that the build is performed on a reproducible session defined by a config file, proving the compatibility of our session orchestration.

Our second experiment tests **reliability** by connecting 2 clients to 1 session and having them both type 100 characters in the same file, on the same line. If the system is reliable, the clients and the server should eventually show the same file content, including exactly 200 characters.

#### Experiment 1: building Aperture inside Aperture

_Detailed information about the experiment logs is available in the appendix_

In this experiment we demonstrated Aperture's compatibility by building it using Aperture itself. We did this by creating a session with a specialized nix config inserted into the session config. This nix configuration can be found at `team-100/poc/shell.nix`. We follow this by building the session, client and server binaries within the session, without manually installing any dependencies.

Aperture successfully got built inside the aperture container. Some interesting observations were the fact that nix was very challenging to set up as a single-user non-root no-daemon package manager. Instead, we opted in for making a root multi-user installation on the docker which also, surprisingly enough, provides better security according to the Nix documentation:

> Pros
> - Better build isolation (and that is what Nix is all about)
> - Better security (a build can not write somewhere in your home)
> - Sharing builds between users
>
> Cons
> - Requires root to run the daemon
> - More involved installation (creation of nixbld* users, installing a systemd unit, …)
> - Harder to uninstall

Another observation we made is of the "pure" mode of nix shells: nix allows for absolutely pure shells which are not polluted by existing packages on the host. We decided to **opt out** of this mode given the fact that usually people use git which is already present on the docker container. Users will have to explicitly add git to their nix shell configuration every time otherwise it won't be available. Apart from git, only jdk21, curl, bash and sudo are installed in the docker (jdk21 is necessary for running the session written in Kotlin). In the future, those dependencies should be available in a default configuration immediately with better UX for setting it up and the pure mode will be activated.

#### Experiment 2: concurrent editing of a file by multiple clients

In this experiment we tested Aperture's reliability by exposing it to concurrent inputs from multiple clients. In our case we used 2 clients, one on the same host as the server and one on a separate machine, but on the same network. The experiment consists of the following steps:

1. Create a session with an empty file.
2. Join the session with 2 clients and set their cursor to the start of this file.
3. Load a script on both of the clients, which types a character 100 times over 10 seconds.
4. Activate the script one both client simultaneously, with one set to type 'a' and the other set to type 'b'
5. After the scripts finish, verify that the file now contains one line with exactly 100 'a' and 100 'b' characters.

The script we used can be found in `team-100/poc/experiments/concurrency_experiment.py`.
We used a typing speed of 600 cpm or 120 wpm as an above average, but realistic typing speed.

We conducted multiple runs of this experiment. Most of them ended with a string of 100 'a' followed by a string of 100 'b', or the other way around. This happened because the typing by one client would "push" the cursor of the other client forward, which resulted in them simply adding onto their own string. Very rarely the clients would instead type "through" each other's string, resulting in and output like: 'ababbaabbaabbabaababababbaaba...'. Even in this case, the results contained exactly 100 of each character. We can therefore conclude Aperture maintains reliability under concurrent inputs in one file.

### Risks and Limitations

While our experiments are able to affirm the Compatibility and Reliability goals, the Ease of integration and Extensibility are more difficult to test. While we can create plugins ourselves, only we have experience with the system and access to the entire codebase (some components will be closed source). To truly evaluate the ease of developing plugins, we would need to recruit an independent 3rd party and document their experience developing a plugin for our system. 

The concurrency experiment also only tests one aspect of reliability (concurrent input). More experiments are needed to cover other aspects as well. Examples could be verifying inputs always arrive in-order and testing the reliability when adding a lot of data at once (like when pasting text).

Another risk is that the PoC implements a simplified version of components like the language server. A full version would be much more complicated and could expose performance bottlenecks in our architecture. While performance/responsiveness are not explicit quality goals for our system, bad responsiveness impacts any system and can affect the other quality goals (eg. Reliability) as well.
