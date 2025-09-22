# Solution Analysis

This section focuses on more isolated parts of the solution and continues the problem analysis on identified smaller (but not detailed) scopes. 

We distinguish four main modules inside the bigger architecture: 
- the client
- the orchestrating server
- the session entity connecting and persisting the connection between the server and the client
- the transportation middleware between

In particular we describe the quality attributes our system should have as a whole and its pricing model. Then we take a closer look into what characteristics an optimal implementation of the server, client, session and transport layer posses.

## Quality Attributes (and Trade Offs)

Given the analysed problems in the sections on Stakeholders and Scenarios we identify several key quality attributes: Ease of integration, Customizability, and Transparency.

### The necessity of Ease of integration and Customisability

From an external viewpoint, in the modern software development world, we see a lot of different discpilines being involved and tightly working together: software engineers in mid to large sized companies rarely work on their own without interacting with QA Engineers and project managers. **However,** those practicioners often work with established industry-standard solutions: e.g. Jira, YouTrack etc. Therefore, ensuring compatibility with virtually any such solution can bring great benefit to the users.

In order for an implementation to fulfill the above said requirements, the internal structure of such a module should allow for extensions on provided extension points i.e. our software must be able to support additional extensions that implement a specified interface. This not only allows for easier development of features, but also allows for external developers to extend the funcionality of Aperture.

As a tradeoff, we lose on integrity, as such a system will allow for externally made functionalities. While this is good quality attribute to have, it is not as relevant in our system. Strong integrity will hinder the productiveness of our users with the miniscule upside that the code will be written entirely by us. To mitigate the major downside of possible security vulnerabilities in the external extensions, a vetting system may be implemented in the future.

### The necessity of Compatibility

Another "feature" of the current state of the software development world are the multiple standardised hosts for development, a.k.a. operating systems. The notorious phrase "It works on my machine" reflects on the issues related to this charateristic. One of the main unique selling points of Aperture is the provided reproducibilty of executions and builds of the software under development.

Therefore, the Aperture client should be compatible with modern hosts (be it in terms of device or operating system) and the orchestrating server should provide compatibility to different configurations (targets) for which the software product under development should build to.

As a downside, this will prolong the time-to-market attribute in the beginning, since making an architecture that allows for compatibility with multiple systems would require more comprehensive infrastructure to run on. However, the initial investment of time into such an infrastructure will mitigate future problems with compatibility, thus the result justifies the means.

### Transparency and Collaboration (Open Source)

Aperture is open-source. This builds trust in the users as they know what software they are using and can always inspect it down to implementation details. Additionally, anyone can contribute directly to the project and fix security vulnerabilities, provide (suggests for) features, translations etc.

## Pricing model (and Architectural Implications)

As said above Aperture is open-source and self-hostable (and thus fundamentally free). One downside of open source software is the difficulties with monetizing your product. Any business model revolving around advertisements is impossible due to the fact that a soft-fork of the project without ads will inevitably be created.

Therefore, Aperture will subsidise itself by providing users with the option to pay us for hosting their entire service, as well as donations. We will provide an one-click solution to the otherwise combersome process of self-hosting and acquiring and setting up a computationally powerful server.

Additionally, the clients for QAs, DevOp engineers and Project Managers (which are proprietary) will be paid features unless used in development for open-source software. This is because usually those positions are only relevant within companies, which have the budget to acquire the tools necessary for their employees.

## Different Clients on Different Views

Many solutions have been created to easily recreate environments where all dependencies are already configured: from dev containers to full-blown VMs. However, one solution beats the rest in terms of reproducibility and ease of use (once set up) because of the way it is implement: the Nix package manager.

Nix allows for **declarative** configuration of development environments. This means that the whole setup is defined in a so-called "flake" (a pair of a configuration and a version lock file). Nix will then use this file to declaratively spawn an environment where all the dependencies are present and all environment variables are set.

## Server

Remote development naturally involves a server, the device upon which the code is hosted and accessed from. A RemDev setup includes both the programs that a system administrator will run on the server, in order to allow for users to remotely connect and work with it, and a structure to allow for multiple users to safely and securely share the same hardware. We will use the terminology "server" and "session" to show division of responsibilities: the server involves the software that infrastructure management can concern themselves with, and a session is tied to a each developer's/QA/DevOps/PM experience.

As the core of the infrastructure, the server is responsible for safety, privacy, and security of all the components and actors involved. Safety implies that Aperture will be designed to minimise damage caused by faulty server hardware, lossy connections, or client-side crashes. Security implies that an external threat actor cannot compromise the Aperture system, but also that a malicious (internal) user cannot compromise other users' sessions or the server at large. Lastly, privacy adds onto the [reliable communication](#Reliable-communication-between-server-and-client) requirement by ensuring that access to sessions and to existing files follows some heirarchical authorisation structure, which would, for example, prevent an intern from accessing the CEOs personal files.

Additionally, the server must allow for a _configurable and enforcable_ distribution of hardware resources, for example between a varying number of expected clients, or clients of different status (senior dev vs. intern). If so desired, this allocation should also function as a usage limit, to prevent, for example, a single session's memory leak from taking down the company server.

## Reproducible environments

As stated above, session take on the responsibility of ensuring good experience of the different types of users. One such core necessety of good experience are the reproducible environments.

An optimal implementation of a provider for reproducible environments would allow for easy to read and import/export configuration/specification based on which the environment will be created. Ideally, this should happen declartively, as when using imperative style, the order of which different commands for set up are executed may produce different outputs. The produced environments should be tied to the sessions which the user is operating in.

Additionally, if the produced output of the environment is often times identical to previous ones, the system should support caching of this environment to reduce startup times and subsequently user furstration.

Finally, software development often does not target only one particular host system as build target. Products are available on wide set of devices, operating systems, CPU architectures and viewports. Therefore, a strong bonus would be the ability for development teams to define their build targets.

## Reliable communication between server and client

TODO:
