# Aperture: Report

This is the document containing the report of the Aperture RemDev IDE. We advise opening 
this file in a markdown reader that supports parsing markdown and building TOC and has 
basic view manipulation of the document (Logseq, Notesnook, Obsidian, JetBrains Writerside 
plugin).

## Project description

The "Aperture" project is a remote development environment that allows users
to code on a pre-configured server via web or native interface. Its key feature
is the use of declarative package managers and containers to create unique,
reproducible, and containerized development environments with all dependencies
managed for projects. The system utilizes an extensible client to provide
different interface views for various software development roles like
programmers, project managers, DevOps, and QA personnel working in any context
from large companies to open-source or personal projects.

Naturally, this includes a variety of stakeholders. Good UX is of upmost importance
to all of them as well as stable and reliable connection and reproducible environments.
This is more closely described in the [problem analysis section](#problem-analysis).

The necessity of an abstract base client follows from our goal to connect a 
self-hostable server point to an arbitrary set of arbitrary clients. Different client
types will extend this abstracted base and build upon its server-client communication
primitives. Additionally, different views will give the control to the user to operate
these clients: Web, Native and CLI. Users should not be confined in a particular
implementation of a transportation protocol. Therefore, we aim to allow for swappable
transportation layer, the implementation of which will be hidden from the RPC 
implementation. Finally, given that the industry uses many different tools that are made
for a particular context (e.g. tools for Project Management, CI/CD, programming
languages), Aperture has to provide low-level extensibility to support a plethora of 
those tools - a plugin system. All of these problems are further discussed in the
[problem analysis section](#problem-analysis) and the solutions to them are consequently
described in the [system of choice](#system-of-choice) section that follows.

For creating the system we have opted to use very modern open source software some
of which is still not widely standardised in the industry (e.g. Tauri). 

## Problem analysis

This section focuses on the analysis of the problem, its inherent environment, 
stakeholders and technical problems.

### Different clients on different views

_AN ACTUAL IMPLEMENTATION OF THE BRIDGE DESIGN PATTERN!_

### Transportation layer

explain KRPC = Kiril RPC

### Reproducible environments

_TODO: Explain how we will achieve reproducible environments (perhaps nix + containers?)_

### Server: the single source of truth

_TODO: talk about how there shouldn't be desync between client code and the code that is
on the server_

_Way to fix: buffer changes and make and when 600ms pass since you stopped typing
emit an event `onFileChange` and send the update to the server._

_Polling is not a good idea because text writing happens in bursts and on in a consistent 
flow. Also, this ties the executability of the code to this polling cycle._

_Websockets on their own are too demanding so they must come-in-hand with a buffering
algorithm_

_Each user-connection secretly makes a branch with a UUID that will preserve the changes
in this session. Stopping the session and then opening it again from a user will keep
the changes from this branch. Storing the files will merge this secret branch to the
main branch or smt._

_Algorithm for detecting desynchronisation_

### Plugin system

_TODO: Explain the port-adapters infra for the_

- ticket/project management port: Jira, Todoist etc.
- git hosting: our own, GitHub mirror etc.
- LSP port

...

## System of choice

This section describes the solutions provided to the problems described above. Each
choice presented with argumentation together with comparison to an alternative (inferior) 
choice.

### Bridge pattern for the Client/View UI

### Custom RPC and transportation layer

### Orchestration of sessions and reproducible environments
