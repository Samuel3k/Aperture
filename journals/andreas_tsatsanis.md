# CSE4505 Journal - andreas tsatsanis

## week 1
After attending the introductory lectures of the course,
I had a meeting with my team, to meet each other and discuss potential system ideas.
We created a figma board where we could all research different systems in parallel, 
in order to compare them and settle on a better thought out idea. 

In our second meeting we brought together our ideas 
and decided to keep the RemDev system as our proposal.
We fleshed out the idea some more, including a UML diagram, 
to clearly distinguish our idea from other similar-sounding ones.

### tasks
- attend lectures
- study course content
- meeting the team
- coming up with system ideas

## week 2

Starting off in week 2 we began discussing the details of the PoC implementation. 
Given the design requirements, and the various skill sets of everyone in the team,
we settled on React + TypeScript for the frontend,
since most members already had experience with it, 
and rust for the rest, since it fit the technical needs of the project well.
My team members seemed eager to learn rust through this project, 
and since most of my past projects have been in rust, 
I offered to help guide them through the "steep learning curve" rust is known for. 

Additionally, we had our first TA meeting. 
This required us to prepare a short presentation of our system and progress so far. 
Most importantly, in making the slides we were forced to resolve 
all misunderstandings in both project scope and smaller details. 

After meeting with the TA, we took the additional direction and adjusted our
implementation plan, begun with the boilerplate for the PoC,
and started discussing the report.

### tasks

- attend lectures
- prepare TA presentation
- template for the PoC
- discuss report

## week 3

In the third week of the course my team and I initially focused on
clearly defining the requirements for each component of our system. 
Since I already had some ideas on how the server should be structured, 
I was assigned the "Orchestrator" and "Session" components of the report.

In my research I learnt about libraries that can be used to interact with Docker, 
existing orchestrators such as the well-known Kubernetes, structuring daemon processes,
and typical permission/responsibility allocation in distributed computing environments 
(which grossly reflects the server-container architecture we are aiming for).

  

### tasks

- lectures
- 2x team meetings
- distribute and discuss rest of report tasks
- write server side section of the report



## week 4

On monday of week 4 we had a long meeting with the team to finalise the report,
settle on the first layer of the PoC architecture, begin implementing the frontend,
and begin concretely architecting the backend.
I have been in charge of the server and client backend parts of the PoC. 
After that, we began preparing both the presentation for the other team,
and a demo of the client side of aperture. 

My work this week included the template for the report, 
writing the project description and server-related sections of the report, 
reviewing the final document, and the architecture section of the presentation. 
Additionally, I formalised the server requirements and created 
a sequence diagram of aperture's function, 
in order to derive the main components of the implementation.

### tasks

- finish finch report
- get frontend working for PoC
- submit finch
- prepare presentation
- meet other team
- briefly discuss next week's plan

## week 5

This week was not exceptionally busy, 
with just two shorter team meetings and a guest lecture by Meta.
I continued working on the backend of the client,
making the logic required to edit the declarative
configuration files throught the frontend.


### tasks

- Team meetings
- PoC config edit backend
- tradeoffs for session-client connection

## week 6

This course has started causing me unreasonable suffering. 
I spend my time resolving conflicts because we are not allowed to rebase (????),
with each pull/push from/to gitlab taking several minutes.
These conflicts of course occur only in the report,
since reviewing and others' text cannot possibly take place with merge requests 
(for no reason other than gitlab will crash from people using it).

This week I spend the majority of my time working on the server,
writing the code for the connection (handling state, multiple clients), the orchestrator
(launching, overseeing, killing containers), the session handler (keeping track of sessions,
permissions, connections, projects, and storage), and the database for persistence.


## week 7

this week started off with the heron deadline,
where I finished off the architecture sections of the report,
adding the additional insight gained from implementing the PoC.

## week 8
this week I did the majority of the client and server refactoring, 
ensuring the code is future-proof since we discovered many design flaws
in the first iteration.
for the report, we discussed the feedback we gave and received from other teams.

## week 9
i made the presentation and helped the rest in debugging
the last parts of integrating all our parts of the project together.

## week 10 (monday)
- review report
- submit journal entries
- finalise guide to running the poc

