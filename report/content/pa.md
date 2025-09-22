# Problem & Context analysis

This section focuses on the analysis of the problem, its inherent environment, stakeholders and technical problems.

## Problem description

Developer workflows regularly include Integrated Development Environments (IDEs) for working with codebases. These editors usually provide additional information about code (syntax highlighting, annotations, documentation), additional tools for running or debugging, and a top-level overview of the codebase via a filesystem. We have identified and analysed several commonplace issues with developer workflows, specifically with respect to IDE usage.

### Resource Constraints

Developers regularly struggle with performance issues when working on projects, slowing down their work (@google_monorepo, @jetbrains2024). Building a project can take anywhere from a few seconds to several hours, which can prevent people with weaker systems from working on large projects. Large projects can also cause IDEs to freeze, due to the sheer number of code that they try to index/provide syntax highlighting for. These problems cause frustration and worsen developer productivity.

### Environment Setup / Reproducibility
Another problem is the variety of software environments developers have to deal with. Developers test their software on their personal workstation, which means a functional project might suddenly fail if ran by a colleague. Differing work environments, installed tools, libraries, and especially operating systems, can all make it exceptionally difficult to reproduce behaviour (@docker_repro). It can take a significant amount of time to set up the right environment to run a project, which can be a bottleneck when onboarding new developers (@Spinellis2012).

### Collaborative Software Development
Lastly, collaborating on software development can often prove a challenge. Traditional tools for collaborative text editing do not extend elegantly to software development, and existing IDEs often include collaboration features as an afterthought, which results in a problematic, buggy, or limited experience.

<!-- Aperture aims to address all three of these issues, by providing an IDE that brings together the requirements of developer teams into a 
 -->

## Similar Existing Products

The topic of remote development has been examined in industry many times. Existing products on this topic include but are not limited to CodeCanvas by JetBrains, Coder by Coder and Codespaces by GitHub.

### CodeCanvas

JetBrains have made a very convenient integration of a cloud develpoment environment with their IDEs via CodeCanvas. It is a remote development orchestrator that provisions cloud-based development environments aiming to standardize development environments for different developers within a team and significantly reduce the onboarding times. JetBrains IDEs have the option to connect to such environments which brings all of their existing tools and solutions.

While this solution has the great benefits of integrating professional IDEs (armed with language server clients, inspections, intellisense, etc.) with reproducible development environments, it lacks the tight integration of non-developers in the workflow, as well as the ability for multi-person simultaneous development.

### Coder

Coder is an open-source tool that provides self-hostable environments that can be deployed on various instrastructure. This allows for easy adoption from both enterprises and smaller teams. Additionnally, they monetize their service by providing a premium version with better features like automatically stopping idle development environments, audit logs, external auth integrations, resource quotas and limitations, etc. The features of self-hosting and robust deployability are ones we also aim to implement in Aperture.

### Codespaces

GitHub have their own implementation of reproducible development environments in the name of Codespaces. Similarly to CodeCanvas, they integrate with GitHub's powerful text editor Visual Studio Code. One of their noted features is the ability to code from "any device with internet access" [[CITATION]](https://github.com/features/codespaces). Similarly they describe the benefit of fast onboarding.

Again, the integration of non-developers is missing, as well as off-the-shelf support of multi-person simultaneous development.
