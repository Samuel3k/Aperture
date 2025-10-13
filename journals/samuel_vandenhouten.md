# Journal Samuel van den Houten 
# Week 1
## Progress
This week mainly consisted of an introduction to the course and coming up with an idea for our project. We started out by each thinking of a few project ideas and presenting these to eachother in a meeting. My ideas included a language learning app and an inventory tracking system for the Dutch military. We took the best ideas of these and individually worked out the details in a shared figma project. We then had another meeting and chose our favorite project. This was the RemDev IDE concept, in which clients can connect to a remote server through either a browser or native app to get access to an IDE. Whenever the code is run, it is always run on the remote server.

## Tasks done
Lectures 2x
Brainstorming
working out concept
Meetings 2x

# Week 2
## Progress
In week 2 we worked out the plans for our project. We decided on a Rust server-side and a Tauri Rust+Typescript based client. We then created a presentation in google slides to present our worked-out plan to our TA. This presentation took place during our first TA meeting on Thursday. Overall feedback was good, with the caveat that we are already thinking too far ahead and are specifying too much of the architecture already. We should focus on the problem analysis for now and the a good architecture will follow naturally in the coming weeks as we develop our PoC. Although I was not able to attend this meeting myself, on Saturday the team set up the repository with the boilerplate for our client and server.

## Tasks done
Attend lectures
Meetings
Further development of system proposal/PoC planning
Creating presentation

# Week 3
## Progress
In week 3 we focussed mostly on problem analysis, leading up to the Finch release. I worked on the problem description, stakeholders, power-interest grid and user-stories sections of the report. We also started implementation of our proof of concept. I focused on the client front-end. I first designed the login screen and main dev view in figma and then implemented a simple version of the latter in our PoC using react.

## Tasks done
Attend lectures
Meetings
Write Problem description, stakeholders, power-interest grid, user stories for report
Design login and main dev view
Implement basic dev view

# Week 4
In week 4 we further fleshed out our PoC and received feedback from our TA based on our finch release. We also had the opportunity to present our project and progress to another team. The other team also presented for us, describing their project as an app that will help consumers find the right recycle bins for their trash. I improved the dev view to be as functional as it can be for now (with syntax highlighting, a terminal component and a filetree) and made it match the design I initially created in Figma.

## Tasks done
Attend lectures
Meetings
Improve main dev view
Review merge requests
Work on presentation slides

# Week 5
After we completed the project description and had gotten feedback on it, we were able to focus entirely on the solution. This included making more architectural decisions and formalizing requirements. I worked on this by creating requirements for the different views of our application from a user perspective. I also set up a gitlab pipeline which builds and tests our code on every push. This included setting up a custom docker image to use as a builder.

## Tasks done
Attend lectures
Prepare for meta lecture
Set up gitlab pipeline
Write requirements from user perspective

# Week 6
This week resulted in major progress on our PoC and report in preparation for the Heron release. I mainly worked on a config editor for the client config. This editor is reusable, which means we will be able to use it to create configs for sessions as well. On the report, I worked on parts describing deployment strategies and the limitations of our PoC.

## Tasks done
Attend lecture
Create (client) config editor
Contribute to report