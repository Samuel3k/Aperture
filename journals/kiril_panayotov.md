# Journal of Kiril Panayotov

## Week 1

Week 1 was spent mostly in getting my teammates, organising each other in a team,
dividing basic tasks in coming up with a system and, consequently, coming up with
a system. We organised several meetings and set up a FigJam board to organise our
ideas and reason about them in terms of pros/cons. I spent some time designing an
architecture for the client/server connection, the operations on the server and
the modifiable transportation protocol. For all of those I also made a UML diagram.
Turns out it was mostly unnecessary because that is what was supposed to be end
product of the Finch sprint. Oh, well...

P.S. I also attended lectures.

## Week 2

During week 2 we started discussing the technology needed for the product. 
"Naturally", we arrived at choosing Rust for the main programming language of 
everything that is not visible to the end user and TypeScript (actually TSX for 
React) for everything else. The lectures I attended were very helpful. We had
the first meeting with our head TA who said that our designed plots are very
much overkill for this moment. After this, we spent time actually writing the 
code for starting up the project. I made the one for tauri and I also wrote a 
part of the final report.

## Week 3

During week 3 we focused primarily on defining the problem more closely and 
doing meetings for that. I wrote down the initial structure of the report.
Later I wrote several of the sections in the problem analysis and solution
analysis: quality attributes and downsides, specific characteristics of 
optimal implementations of the three main modules of Aperture. Additionally,
I made designs for the UI locally and discussed them with my team. We are
looking into making a sleek interface that will build trust into the users.

# Week 4

During week 4 I prepared the refined presentation and spent time analysing
the peer groups submission. It is interesting how much one can learn from 
doing such peer reviews and having other people do them for you. Additionally,
I looked into how we can implement LSP clients for our server and experimented
on local projects. Finally, I spent time on reading through the lectures. I 
have planned on making several contributions during week 5.

# Week 5

During week 5 I fixed the dev.css and fixed several issues that had appeared
in the repository due to mistaken installations. Further, I wrote the pseudocode
and composition of the transport layer. With this I communicated with my 
teammates and especially with Andreas Tsatsanis, and we agreed to write the 
microkernel for the session in Kotlin. During week 6 I will write the microkernel,
and we will try our first integration. I believe we have strong positives with our
custom transportation layer as it will allow for communication over stdio AND sockets.

# Week 6

During week 6 I made a basic pseudo-LSP feature that finds locations of variable
declarations. More importantly, I made the session microkernel on Kotlin. It 
acts as a websocket server that user KSerializer to deserialize received packages
requests and supports sequential-number-based request/response matching. It synchronises
over the file system of the docker container it will be running it by using Coroutines
to regularly commit all file changes to it. It also does that on the session end. 
Additionally, I wrote tests to test those features.

# Week 7

We worked on writing the report and submitting it. I wrote several sections of the report.
I also explored together with Daniel how to do CRDTs. Lucky for us there was a lecture 
about them that he attended. After this we discussed more on how to integrate each subsystem. 
I believe this will be the general goal of the upcoming weeks before the final Swan release. 
So far, Andreas has recreated the entire orchestrating server, the client is working well and we 
will be hopefully demonstrating how multiple parties edit the files at the same time.

# Week 8

During week 8 I started by building a docker image for the session that will be ran by the 
orchestrating server. Additionally, I fix bugs and improved the code quality of the session 
component (my component). During this week I did something very important for the aperture
project which was to wire it to a terminal child process (suboptimally naming it "TerminalChild").
With this, any command could be executed inside the session. For experiments, I ran small
commands like (derivations of) `ls`.  

# Week 9

During this week we wrote whatever was missing from the integration of the components of
Aperture. I build the LSP integration with the TypeScript language server. I also fixed
whatever bugs were left in the file synchronisation and operation transform. There was a
day when I worked 15 hours in total and went to sleep at 5am in the morning (this is 
definitely something I would complain about if I was writing a journal). At the end of the
day, we presented Aperture during the final presentations and absolutely everything worked!
Additionally, I wired the nix package manager to the Dockerfile and managed to make the 
`TerminalChild` nix-powered i.e. the `TerminalChild` is now a nix-shell that has all dependencies
defined from the `APERTURE_NIX` environment variable.

# Week 10 (monday)

On monday we finished up the project by writing up the rest of the poc.
