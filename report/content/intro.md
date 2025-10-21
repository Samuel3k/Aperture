# Introduction

Setting up a development environment is a universal experience for any software developer. According to a 2019 ActiveState survey, nearly 30% of developers spend five or more hours configuring a new environment, with some spending upwards of 18 hours @activestate2019. When developers set up multiple environments a year, this configuration cost quickly adds up, consuming valuable time that could be spent on design and programming instead.

More importantly, this is just one symptom of a larger set of challenges in modern software development. Issues with environment reproducibility, resource constraints on local machines, and inefficient collaboration tools are persistent hurdles. A development environment that works perfectly on one developer's machine may fail on other's. This can easily lead to debugging nightmares and project delays. As projects grow in scale and complexity, these foundational problems can severely impact a team's productivity.

This report will begin with an analysis of the problem in [Section 2](#problem-context-analysis). Then, it will continue by exploring desireable qualities of the solution and the system itsel in [Section 3](#solution-analysis). Lastly, the report will conclude in [Section 4](#system-of-choice) with the chosen approach and a discussion of the proof of concept.

<!--- TODO: Add links to the sections. --->
