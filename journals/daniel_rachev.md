# Journal of Daniel Rachev

## Week 1
### Summary
During the first week of the course, I followed the material of the lectures online. My teammates and I had our initial meeting, where we got to know each other and discuss ideas for a system. We also had a second meeting where we talked about proposals more in-depth. I presented the following projects: a peer-to-peer encrypted messaging system without Internet, a blockchain system providing transparency on EU budgets, and a learning system for helping students with data structures and algorithms by providing specialized exercises. Then, we performed an analysis of our various ideas and chose to proceed with RemDev. Finally, we submitted our proposal to Brightspace.

### Tasks
- Lectures
- Team meetings
- Brainstorming and evaluating ideas for system selection

---

## Week 2
### Summary
For me, the second week of the course consisted of going to lectures, a couple of meetings, and making my initial contributions to the project on GitLab. On Tuesday, we created the plan for our chosen system, RemDev, and I added some finishing touches to the slides. On Thursday, our team met in person and we presented our idea to our teaching assistant. On Saturday, we had a meeting where we started working on our initial commits – boilerplate code, merge request and issue templates, etc. – and we also started going deeper into how we would implement our system. We went over data representation and storage, version control for projects, and ‘Code With Me’ functionality. 

### Tasks
- Lectures
- Team meetings
- Creating a plan to showcase RemDev to TA
- Disucssing implementation details
- Initial commits
- GitLab PM chores

## Week 3
### Summary
In the third week of the project, we proceeded by further analyzing the problem and discussing our solution ideas. Our targets were the Finch report and PoC. I investigated implementation options for the synchronization between multiple clients connected to the same session. As a result, I found out about Operational Transformation (OT) and Conflict-free Replicated Data Types (CRDTs), which I will look into closer over the next week. We held meetings where we went over the grading rubrics and the lecture slides, and we created a structure for the Finch report. Lastly, I set up my local environment and began working on authentication.

### Tasks
- Lectures
- Team meetings
- Setting up development environment and beginning work on authentication
- Writing sections in report about the client and communication modules

## Week 4
The highlight of this week was the meeting where we presented our Finch release. I wrote the ‘Different Clients on Different Views’ and ‘Reliable communication between server and client’ subsections of ‘Solution Analysis’, and I made other minor contributions. For the PoC, first, I created the authentication pages and the view selection screen. Then, I implemented the project selection page. Additionally, I made a TypeScript interface for the UI components to make calls to the backend, which serves as a placeholder until we add the underlying functionality. Lastly, I also attended lectures as usual.

### Tasks
- Lectures
- Team meetings
- Finch report
- Finch PoC
- Finch release presentation + demo

## Week 5
Week 5 was mostly uneventful, except for the guest lecture with engineers and researchers from Meta. It was interesting to hear about their experiences and gain some insight into the processes at a big tech company. In addition to that, we had team meetings where we discussed architectural / implementation details and also functional requirements for the project. After the meeting, I tried to finalize my ideas about the PM view in particular. I made a simple version which allowed the user to see a list of all issues, as well as filtering them by status - open, or closed.

### Tasks
- Lectures
- Preparation for guest lecture (Meta)
- Team meetings
- Finalizing initial requirements document
- Working on PM view

## Week 6
Week 6 started with me finishing my work on the project management view. I added a modal for creating an issue with some options based on my database schemas. Then, I created a view, which would allow users to see the details of an issue and edit them. Additionally, I made some UI adjustments and added pages for managing settings and users of a project. In preparation for the Heron report, I looked through the example documents provided on Brightspace, as well as the feedback we received on our Finch release and the labwork slides. This allowed me to create a structure, which we then used to distribute tasks.

### Tasks
- Lectures
- Team meetings
- Finishing PM view
- Code reviews
- Devised database schemas for the project management functionality
- Creating a structure for the Heron report


## Week 7
This week began with the Heron release. I added a new introduction based on the recommendations of our TA, as well as a section on our use of open-source components. Additionally, I added a link for the GitLab repository to the preface of the report, and I updated the README.md so that users with different operating systems could try it out. My final contributions included adding container / component view diagrams and also integrating CodeMirror into the editor. Later in the week, I added a section to introduce our solution, which also included a roadmap, and I restructured our last subsection.

### Tasks
- Lectures
- Code reviews
- Improving the first part of the report based on TA feedback
- Writing parts of second part of report
- Integrating CodeMirror into the PoC
- Improving the second part of the report based on TA feedback

## Week 8
### Summary
This week, I focused on a refactoring of the frontend to improve the codebase's structure and testability. A major milestone was integrating the backend API, connecting the user interface to the core logic for file operations and code execution. I also streamlined the authentication process to make it more user-friendly.

### Tasks
- Team meetings
- Frontend refactoring and testing
- Backend API integration
- Improving the authentication flow

## Week 9
### Summary
My efforts this week were directed towards enhancing usability and expanding the feature set. I introduced several user-facing improvements, including better user management and manual refresh capabilities. I also implemented frontend Language Server Protocol (LSP) features for smarter code navigation. Additionally, I contributed to the project report by creating diagrams and adding relevant visuals, alongside performing some bug fixes.

### Tasks
- Team meetings
- Developing new user-facing features
- Implementing frontend LSP functionality
- Writing the report
- Bug fixing and stability improvements

## Week 10
We submitted the report and PoC on Monday.
