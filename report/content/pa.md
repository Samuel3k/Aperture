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
