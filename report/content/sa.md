# Solution Analysis {#solution-analysis}

This section focuses on more isolated parts of the solution and continues the problem analysis on identified smaller (but not detailed) scopes. 

We distinguish four main modules inside the bigger architecture: 

- the client
- the orchestrating server
- the session instance
- the transport layer between them

In particular, we describe the quality attributes our system should have as a whole and its pricing model. Then we take a closer look into what characteristics an optimal implementation of the server, client, session and transport layer posses.

## Quality Attributes (and Trade Offs)

Given the analysed problems in the sections on Stakeholders and Scenarios we identify several key quality attributes: Ease of integration, extensibility, compatibility, and reliability.

### The Necessity of Ease of Integration and Extensibility

From an external viewpoint, in the modern software development world, we see a lot of different disciplines being involved and tightly working together: software engineers in mid to large sized companies rarely work on their own without interacting with QA Engineers and project managers. **However,** those practitioners often work with established industry-standard solutions: e.g. Jira, YouTrack etc. Therefore, ensuring compatibility with virtually any such solution can bring great benefit to the users.

In order for an implementation to fulfill the above said requirements, the internal structure of such a module should allow for extensions on provided extension points i.e. our software must be able to support additional extensions that implement a specified interface. This not only allows for easier development of features, but also allows for external developers to extend the functionality of the system. Therefore, it is ideal for Aperture to be open-source. This builds trust in the users as they know what software they are using and can always inspect it down to implementation details. Moreover, anyone can contribute directly to the project and fix security vulnerabilities, provide suggestions for features, translations etc.

As a tradeoff, we lose on integrity, as such a system will allow for externally made functionalities. While this is good quality attribute to have, it is not as relevant in our system. Strong integrity will hinder the productiveness of our users with the miniscule upside that the code will be written entirely by us. To mitigate the major downside of possible security vulnerabilities in the external extensions, a vetting system may be implemented in the future.

### The Necessity of Compatibility

Another "feature" of the current state of the software development world are the multiple standardised hosts for development, a.k.a. operating systems. The notorious phrase "It works on my machine" reflects on the issues related to this characteristic. One of the main unique selling points of Aperture is the provided reproducibility of executions and builds of the software under development. 

Therefore, the Aperture client should be compatible with modern hosts (be it in terms of device or operating system) and the orchestrating server should provide compatibility to different configurations (targets) for which the software product under development should build to.

As a downside, this will prolong the time-to-market attribute in the beginning, since making an architecture that allows for compatibility with multiple systems would require more comprehensive infrastructure to run on. However, the initial investment of time into such an infrastructure will mitigate future problems with compatibility, thus the result justifies the means.

### The Necessity of Reliability

Working on software alone is a burdensome task. We have seen a lot of companies in industry trying their best to lift off any additional burden off the developers - JetBrains IDEs providing a lot fo inspections that fix common code problems, GitHub's dependabot scanning for vulnerable dependencies etc. A non-reliable connection and file editing would be a huge problems for the developers as it would result in additional cognitive stress. Therefore, reliability is an important necessity in the system. 

Achieving this high degree of reliability, however, introduces a trade-off against raw performance and system complexity. Implementing robust fault-tolerance, state synchronization, and error-recovery mechanisms requires additional network overhead and more sophisticated logic. For example, guaranteeing that no data is lost during a network disruption might require more frequent communication between the client and server, which could introduce minor latency. Despite this, we believe that for a professional development tool, the integrity of a developer's work is paramount. The potential for lost work and the cognitive stress caused by an unreliable system are far more detrimental than a marginal decrease in responsiveness.

## Pricing Model (and Architectural Implications) {#pricing-model}

As said above Aperture is open-source and self-hostable (and thus fundamentally free). One downside of open source software is the difficulties with monetizing your product. Any business model revolving around advertisements is impossible due to the fact that a soft-fork of the project without ads will inevitably be created. 

Therefore, Aperture will subsidise itself by providing users with the option to pay us for hosting their entire service, as well as donations. We will provide an one-click solution to the otherwise cumbersome process of self-hosting and acquiring and setting up a computationally powerful server. 

Additionally, the clients for QAs, DevOp engineers and Project Managers (which are proprietary) will be paid features unless used in development for open-source software. This is because usually those positions are only relevant within companies, which have the budget to acquire the tools necessary for their employees.

## Desired System
Now, we want to map our insights from the stakeholder analysis and the quality attributes to a high-level overview of the system. We will achieve this by utilizing the C4 model by Simon Brown @brown_c4model. This way, we are able to showcase the most essential interactions between components, and gain 
a better understanding of the flow of the system. In the following subsections, we will go over the desirable qualities for each element in our system.

![Context view: Aperture](../assets/c4/context-view.png)

### Different Clients on Different Views

We are able to conclude from our [problem analysis](#problem-analysis) that our system must accommodate the needs of a variety of stakeholders. Based on our [scenarios](#scenarios), there are different use cases for each target group. Firstly, a programmer requires all functionality related to development, but also access to projects tasks and tickets. The project manager does not want to code - they want to have an overview of the project's progress and be in charge of it. The QA tester has similar needs to the programmer, but they also require additional functionality for ensuring code quality and correctness of the product. Lastly, the DevOps engineer wants to orchestrate pipelines and create automations. Based on all of these different use cases, we can see that a single interface would not be optimal. Even though there are common requirements, an ideal system would implement the functionality for each stakeholder in an isolated view.

Additionally, we should be able to provide all of these views and functionalities through different clients. For example, a programmer or QA tester might prefer having a desktop application they can work on and enjoy the performance benefits that come with it. On the other hand, less technical users, like product managers, are likely more accustomed to and will enjoy a web application experience. Lastly, to increase complexity even further, DevOps users benefit greatly from a CLI @aws-cli, given that they often work from machines with no desktop environments (therefore no support for GUI applications). And then we also have operating systems which bring their own intricacies when it comes to the interoperability of Aperture.

Naturally, while [compatibility is vital](#the-necessity-of-compatibility), many problems can arise from it, if not dealt with correctly. What happens if there is an overlap between functionality? For example, both the programmer and the QA tester need a code editor. How do we avoid unnecessary feature duplication for base features (e.g., connecting to the server), but also for ones, which might become shared in the future? How do we ensure a consistent experience across the entire ecosystem? We will answer these questions in the following chapter.

### Server

Remote development naturally involves a server, the device upon which the code is hosted and accessed from. A RemDev setup includes both the programs that a system administrator will run on the server, in order to allow for users to remotely connect and work with it, and a structure to allow for multiple users to safely and securely share the same hardware. We will use the terminology "server" and "session" to show division of responsibilities: the server involves the software that infrastructure management can concern themselves with, and a session is tied to a each developer's/QA/DevOps/PM experience.

As the core of the infrastructure, the server is responsible for safety, privacy, and security of all the components and actors involved. Safety implies that Aperture will be designed to minimise damage caused by faulty server hardware, lossy connections, or client-side crashes. Security implies that an external threat actor cannot compromise the Aperture system, but also that a malicious (internal) user cannot compromise other users' sessions or the server at large. Privacy adds onto the [reliable communication](#Reliable-communication-between-server-and-client) requirement by ensuring that access to sessions and to existing files follows some hierarchical authorisation structure, which would, for example, prevent an intern from accessing the CEOs personal files.

Additionally, the server must allow for a _configurable and enforceable_ distribution of hardware resources, for example between a varying number of expected clients, or clients of different status (senior dev vs. intern). If so desired, this allocation should also function as a usage limit, to prevent, for example, a single session's memory leak from taking down the company server.

### Reproducible Environments

As stated above, sessions take on the responsibility of ensuring good experience of the different types of users. One such core necessity of good experience are *reproducible environments*.

An optimal implementation for a provider of reproducible environments would allow for easy to read and import/export configuration/specification based on which the environment will be created. Ideally, this should happen declaratively, as when using imperative style, the order of which different commands for set up are executed may produce different outputs. The produced environments should be tied to the sessions which the user is operating in.

Additionally, if the produced output of the environment is often times identical to previous ones, the system should support caching of this environment to reduce startup times and subsequently user frustration.

Finally, software development often does not target only one particular host system as build target. Products are available on wide set of devices, operating systems, CPU architectures and viewports. Therefore, a strong bonus would be the ability for development teams to define their build targets.

### Reliable Communication between Server and Client

We established that our system should allow various clients to communicate with the server. One of the most fundamental problems in networking is latency. It is essential for each of our stakeholders that we provide a seamless experience. For the CLI view, it is a requirement that the server does not allow a user to perform actions before their previous command has fully executed. Without proper safeguards, the remote shell coupled with latency is an excellent way to break a project.

Additionally, our system should be resilient against errors. If a user's client crashes, their project should not enter a faulty state. Instead, the user should be able to start the application again, and either connect to their old session or create a new one. Similarly, if the connection between client and server is cut off, the client should be able to re-establish a correct working environment, even if there have been changes to the project.

Finally, the orchestrating server should be the single source of truth. Multiple users should be able to connect to the same session and work in the same environment with live updates. A strong architecture will make many simultaneous connections inherently easy to develop and operate.

