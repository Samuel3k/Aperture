# Problem & Context analysis {#problem-context-analysis}

This section focuses on the analysis of the problem, its inherent environment, stakeholders and technical problems.

## Problem Description

Developer workflows regularly include Integrated Development Environments (IDEs) @jetbrains-ide for working with codebases. These editors usually provide additional information about code (syntax highlighting, annotations, documentation), additional tools for running or debugging, a top-level overview of the codebase via a filesystem, plugin support, and for more advanced editors, tools for tracking progress on different tasks. We have identified and analysed several commonplace issues with developer workflows, specifically with respect to IDE usage.

### Resource Constraints

Developers regularly struggle with performance issues when working on projects, slowing down their work @google_monorepo, @jetbrains2024. Building a project can take anywhere from a few seconds to several hours, which can prevent people with weaker systems from working on large projects. Large projects can also cause IDEs to freeze, due to the sheer number of code that they try to index/provide syntax highlighting for. These problems cause frustration and worsen developer productivity.

### Environment Setup / Reproducibility
Another problem is the variety of software environments developers have to deal with. Developers test their software on their personal workstation, which means a functional project might suddenly fail if ran by a colleague. Differing work environments, installed tools, libraries, and especially operating systems, can all make it exceptionally difficult to reproduce behaviour @docker_repro . It can take a significant amount of time to set up the right environment to run a project, which can be a bottleneck when onboarding new developers @Spinellis2012.

### Collaborative Software Development
Lastly, collaborating on software development can often prove a challenge. Traditional tools for collaborative text editing do not extend elegantly to software development, and existing IDEs often include collaboration features as an afterthought, which results in a problematic, buggy, or limited experience.

<!-- Aperture aims to address all three of these issues, by providing an IDE that brings together the requirements of developer teams into a 
 -->

## Stakeholders
Based on our analysis of the problem, we identified the following stakeholders for our project:

::: {.table}
\begin{tabular}{|l|p{9cm}|}
\hline
\textbf{User Group} & \textbf{Description} \\ \hline
\textbf{Developers} & These will be the main users of the IDE. They will use it during most of their workday to develop software. \\ \hline
\textbf{Project management} & Project managers are also a major user group, using our system to track developer progress and create tickets. \\ \hline
\textbf{QA} & QA engineers will use the built-in analysis tools in our system to monitor software quality and functionality. \\ \hline
\textbf{Mentors / onboarding} & Reproducible, declarative environments speed up onboarding of new employees. \\ \hline
\textbf{DevOps} & DevOps engineers will be able to use the same reproducible environments as the developers to run CI/CD processes. \\ \hline
\textbf{Infrastructure management} & If companies opt to self-host the system, infrastructure management will have to deploy it to their servers. They want a solution that is easy to set up and requires little maintenance. \\ \hline
\textbf{Open-source contributors} & Since our project is open-source, there will be users who want to contribute to its codebase. These contributors benefit from a high-quality codebase which follows conventions. \\ \hline
\textbf{Company management} & Management will generally grant final approval for software license purchases. They should be convinced our product is a worthwhile investment. \\ \hline
\textbf{Extension developers} & These are developers - both internal and external - who write extensions that interact with our API. Their most important concern is that the API is stable and easy to use. \\ \hline
\end{tabular}
:::

Then, we distributed them in four different categories based on their power and interest in our project. The stakeholders with the highest interest will be the ones most impacted by the choices we make when designing our product. In this case, a stakeholder's power is mostly determined by how much their opinion is considered when deciding whether or not to purchase our software system.

![Stakeholder power-interest grid](../assets/miscellaneous/powergrid.png)

**Company management** is a stakeholder which decides if the system is to be run and used in their company. This makes them both a very powerful stakeholder.

**End-users** (developers, PMs, QAs, Dev Op engineers) are fundamentally stakeholders with a lot of interest in the system, given that they are the people to actually use the platform. Their concerns are of big importance for the system, since if they decide that it does not provide for what they need in order to effectively work, then likely stop using the system.

**Open-source contributors/Extension developers** have strong interest over the project, as they contributions can be as powerful and useful as the ones made by the core team. However, they are not as powerful as the team, as their contributions have to be first approved by the maintainers of the system

**Mentors/Onboarding** have strong interest over the project, as the ease of onboarding new employees/contributors directly impacts the complexity of their work. However, in their position of onboarders, often they might not have the necessary power to choose which systems will be used in the company.

**Infrastructure management** is responsible for configuring the server instances and granting access to users. They do not have as much interest as other groups, as they perform the set-up only once. Additionally, they do not have a say about the features of the system itself - only how it is deployed and managed - which does not give them much power.

## User Stories

To further illustrate the needs of our shareholders, we have compiled the following user-stories for our four main user groups:

As a **developer**, I want to:

- Edit code stored on a remote server in order to access it from any authorised device
- Upload and download files from the server in order stay connected with the development cycle of the project
- Manage the files in my project (create, delete, search through) in order to have the fundamental necessities for writing software
- Build and run my project on the server in order to test/validate my software as I develop it
- Create reproducible environments in order for the dependencies of my project to always be installed and configured correctly
- Create, view and complete tickets/tasks within the IDE in order to effectively work within my organisation and team
- Extend the functionality of the IDE in order to to add better integration with tools my company or I am using

As a **project manager**, I want to:

- See the live progress of the developers working on a project in order to keep the liveliness of the product development
- Create and view tickets/issues for projects in order to facilitate and execute a plan for development
- Have familiar project management software (e.g. Jira @atlassian-jira, YouTrack @jetbrains-youtrack) integrated in order to seamlessly integrate with existing planning software used in the company.
- View metrics on code quality and developer productivity in order to monitor the efficiency of the current configuration and help developers if needed.
- Add or remove developers from projects in order to comply with developer/management desires.

As a **QA engineer**, I want to:

- Run projects in different software environments in order to ensure environment-agnostic correctness of the product
- Write and run tests for projects (unit, integration and end-to-end) in order to create automated correctness checking for the product
- View metrics on code quality in order to identify troublesome software components and report to developers.
- Create and view tickets/issues for projects in order to keep track of the defined tasks by the product managers.

As a **DevOps engineer**, I want to:

- Create automated CI/CD pipelines that run on the server in order to facilitate the necessary infrastructure for the QA engineers.
- Create reproducible environments to run these pipelines in order to facilitate the necessary infrastructure for the QA-defined environment-agnostic correctness checkers.

As an **Infrastructure Manager**, I want to:

- Easily host a remote development server on my company's hardware in order to deploy the system for usage in my company.
- Configure usage limits for different users in order to prevent possible resource sinks 
- Use a variety of distributed hardware in order to easily deploy the system on wide range of hardware
- Be able to debug output of the system in order to troubleshoot problems if they arise

## Similar Existing Products

The topic of remote development has been examined in industry many times. Existing products on this topic include but are not limited to CodeCanvas by JetBrains @jetbrains-codecanvas, Coder by Coder @coder-about and Codespaces by GitHub @codespaces.

### CodeCanvas

JetBrains have made a very convenient integration of a cloud development environment with their IDEs via CodeCanvas. It is a remote development orchestrator that provisions cloud-based development environments aiming to standardize development environments for different developers within a team and significantly reduce the onboarding times. JetBrains IDEs have the option to connect to such environments which brings all of their existing tools and solutions.

While this solution has the great benefits of integrating professional IDEs (armed with language server clients, inspections, intellisense, etc.) with reproducible development environments, it lacks the tight integration of non-developers in the workflow, as well as the ability for multi-person simultaneous development.

### Coder

Coder is an open-source tool that provides self-hostable environments that can be deployed on various infrastructures. This allows for easy adoption from both enterprises and smaller teams. Additionally, they monetize their service by providing a premium version with better features like automatically stopping idle development environments, audit logs, external auth integrations, resource quotas and limitations, etc. The features of self-hosting and robust deployability are ones we also aim to implement in the system.

### Codespaces

GitHub have their own implementation of reproducible development environments in the name of Codespaces. Similarly to CodeCanvas, they integrate with GitHub's powerful text editor Visual Studio Code. One of their noted features is the ability to code from "any device with internet access". Similarly they describe the benefit of fast onboarding.

Again, the integration of non-developers is missing, as well as off-the-shelf support of multi-person simultaneous development.

## Our Proposed Solution

After careful analysis of present challenges for stakeholders and limitations of available tools, we propose our solution, Aperture: a collaborative, all-in-one platform designed to encapsulate and ameliorate the entire software development lifecycle.

Our solution provides the following key benefits:

- **Unified Platform for All Stakeholders:** While other tools like CodeCanvas and Codespaces focus on the developer experience, they leave project managers out of the loop. Our solution aims to bridge this gap by offering specialized views and tools all from one application.
- **Built-in Support for Multi-user Collaboration:** Real-time collaboration is a key feature to facilitate better communication between developers. Some platforms support it, but in most cases, developers resort to some form of file sharing or online calls. By designing Aperture to solve this, developers benefit from reduced cognitive load by allowing them to focus on what’s in front of them.
- **Flexibility and Extensibility:** Some existing solutions have a “one-size-fits-all” approach, but the architecture of our system incorporates extensibility from the beginning. This way, we can enable teams to integrate their favorite tools and customize their workflows according to their needs.
- **Self-Hosting and Robust Deployability:** Inspired by the self-hosting capabilities of Coder, our system offers robust support for on-premises deployment. This gives organizations full control over their development environments and data, which is a critical requirement for many enterprises.

To provide a clear picture of our development trajectory, the following roadmap outlines the key features and milestones we plan to achieve. This strategic plan prioritizes the core functionalities that will deliver the most value to our users early on, while setting the stage for more advanced capabilities in the future.

![Roadmap](../assets/miscellaneous/roadmap.png)

By providing a unified, collaborative, and extensible platform, our solution not only addresses the immediate obstacles of environment setup and reproducibility but also fosters a more efficient and cohesive development process for the entire team.
