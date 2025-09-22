# Solution Analysis

This section focuses on more isolated parts of the solution and continues the problem analysis on identified smaller (but not detailed) scopes. 

We distinguish four main modules inside the bigger architecture: 
- the client
- the orchestrating server
- the session entity connecting and persisting the connection between the server and the client
- the transportation middleware between

In particular we describe the quality attributes our system should have as a whole and its pricing model. Then we take a closer look into what characteristics an optimal implementation of the server, client, session and transport layer posses.
