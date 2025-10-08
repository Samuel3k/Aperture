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
