# System of choice

This section describes the solutions provided to the problems described above. Each choice presented with argumentation together with comparison to an alternative (inferior) choice. We will begin with a [description of the system](#project-description). Then, we will cover the [properties of the orchestrating server](#server-the-single-source-of-truth). Consequently, we will discuss how sessions will incorporate [reproducible environments](#reproducible-environments) and [how the client will accommodate our various stakeholders](#different-clients-on-different-views). Lastly, we will go over the [communication between the client and the server](#transportation-layer) and our vision for an extensible [plugin system](#plugin-system).

<!--
```
(Maybe extend tool usage?) - For creating the system we have opted to use very modern open source software some
of which is still not widely standardised in the industry (e.g. Tauri).
```
-->

[//]: # (Quality attributes were already described in their entirety in previous chapter)

## For architectural style formulate and elaborate: - Andreas
  - Formulate hypotheses underlying architectural decisions
  - Four serious options (Modular Monolith, Microservices, Event-Driven, Serverless)
  - An analysis of trade-offs based on quality attribute goals (qualitative analysis)
  - A motivation for picking one as preferred
- Antipattern: General list of pros/cons of microservice

## Adoption of selected architectural development techniques

Having chosen the main architectural design...


- Select and justify architectural analysis techniques
- References for techinques
- Add component view for each subsection https://c4model.com/diagrams/component

### Bridge pattern for the Client/View UI

As we established in the [solution analysis section](#solution-analysis), our system must provide distinct views for our stakeholders. It is of upmost importance that we provide excellent user experience for all of them. Whether it is in the form of a stable and reliable connection, reproducible development environments, testing tools, or other – the system should handle it seamlessly. From this, we deduced that a single monolithic interface would be cluttered and inefficient. Therefore, a more sophisticated solution was required.

To address this challenge, our architecture makes use of the Bridge design pattern by decoupling the core client’s logic from the user interface implementation. The abstraction comes in the form of a BaseClient. It handles common responsibilities like managing the connection to the server, handling state, and exposing core functionalities (e.g., reading a file). Most importantly, it has no knowledge of how the UI is presented. Then, the implementation becomes the responsibility of the ClientView. It takes data from the BaseClient and renders an interface based on the role of the user. Additionally, it translates user actions (clicks, key presses) into commands for the BaseClient.

![image](../assets/client.png)

First, we will provide programmers with full-featured IDE experience. This view will render a code editor, file tree, debugging tools, and a terminal. For QA view will feature test suite runners and log viewers. For project managers, we will offer a high-level dashboard. This view will integrate with project management services to display task boards and burndown charts. Lastly, we will offer a CLI view. It is perfect for providing scripting functionality to DevOps users.

These views will be accessible to the user through three distinct ways. The native client will be an installable desktop client. Second, we will offer a web client as an accessibility-focused option. It will allow users to enjoy all features of the default application with no setup required. Finally, we will also provide a standalone terminal application for scripting and automation.

The benefits of this architecture are that each user will receive what they need, new views could be easily added, existing ones could be extended, and we abide by the principle of separation of concerns.

In the following section, we will introduce the module responsible for communication between the client and the orchestrating server.

### Custom RPC and transportation layer

Our system requires a robust, high-performance communication channel between each client and the orchestrating server. Therefore, we believe that a layered design is most suitable. In the application layer, we will define a language between the two parties, which establishes the appropriate commands and corresponding data structures which can be transmitted. The transport layer will handle the delivery mechanism for language communication. As a result, the language itself is agnostic to how messages are exchanged.

Different client platforms have different technical capabilities. For example, browser-based clients are sandboxed and are restricted to WebSockets for real-time, bidirectional communication. On the other hand, native clients have unrestricted network access and can use more fundamental protocols like raw TCP.

Our architecture solves this by defining an abstract Transporter interface. The application logic will code against this simple interface, allowing the concrete implementation to be swapped based on the client's environment.

For native clients, we will have a TCPTransporter implementation with a high-performance implementation. It connects directly via a TCP socket, bypassing the overhead of the HTTP upgrade and WebSocket framing. Then, for clients running in a browser, we will implement a WebSocketTransporter handling the WebSocket handshake, message framing, and security automatically. This is universal and focused on compatibility. For request-response interactions or as a fallback, we will also have an HTTPSTransporter.

This design allows us to support browser-based clients, which is crucial for accessibility. Additionally, we leverage the optimal transportation mechanism for each environment, and we maintain a clean application-level protocol across the entire ecosystem.

In the following section, we will cover the orchestration of sessions.

### Orchestration of sessions and reproducible environments

Many solutions have been created to easily recreate environments where all dependencies are already configured: from dev containers to full-blown VMs. However, one solution beats the rest in terms of reproducibility and ease of use (once set up) because of the way it is implement: the Nix package manager.

Nix allows for **declarative** configuration of development environments. This means that the whole setup is defined in a so-called "flake" (a pair of a configuration and a version lock file). Nix will then use this file to declaratively spawn an environment where all the dependencies are present and all environment variables are set.

_(This will be combined with the security features of sandboxing sessions in containers [...])_

### Microkernel session

Finally, given that the industry uses many different tools that are made for a particular context (e.g. tools for Project Management, CI/CD, programming languages), Aperture has to provide low-level extensibility to support a plethora of those tools - a plugin system. To do this we dedicate a whole subsystem - a microkernel - written in Kotlin. The microservice takes care of file operations 

_TODO: Explain the port-adapters infra for this_

- ticket/project management port: Jira, Todoist etc.
- git hosting: our own, GitHub mirror etc.
- LSP port

...


## Critical selection of relevant open source components - Daniel
- Map architecture's elements to open source components, documenting the choice’s criteria between reasonable alternatives.
- Tauri
- y.js and y-rs

## Assessment of impact of cloud vs on premises deployment - Samuel

## Discussion of a proof-of-concept - Samuel
- Demonstrating feasibility, risks and impact of challenging design choice