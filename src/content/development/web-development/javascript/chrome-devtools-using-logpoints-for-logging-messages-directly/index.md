---
title: 'Chrome devtools: Using logpoints for logging messages directly'
description: 'Logpoints provide us with a breakpoint-like mechanism that logs variables without halting the execution. Let’s see how to use them in chrome devtools'
pubDate: 'Mar 24, 2022'
updatedDate: 'Mar 24, 2022'
pubTime: '2022-03-24T15:06:14Z'
updatedTime: '2022-03-24T15:06:15Z'
heroImage: './hero.webp'
author: 'Saransh Kataria'
categories: ["JavaScript"]
categoryHierarchy: ["Development","Web Development","JavaScript"]
categoryPaths: ["development/web-development/javascript"]
tags: [{ name: "chrome devtools", slug: "chrome-devtools" }, { name: "devtools", slug: "devtools" }]
---

When it comes to debugging JavaScript in Chrome devtools, there are two different camps: the `console.log` fans and the debugger/breakpoint maximalist. I often switch between the two depending on what problem I am tackling. There is a third option that is kind of in the middle. Logpoints provide us with a breakpoint-like mechanism that logs variables instead of halting the execution.

## How to add a logpoint

1. Open devtools
2. Right click the line at which you want to add the logpoint
3. Provide the message as well as any variables that you want to be logged

All variables that are present in the current context can be logged using this.

Here’s a video for the steps:

> Logpoints: the best Chrome DevTools feature you aren’t using yet. [pic.twitter.com/m2h7rMknUx](https://t.co/m2h7rMknUx)
> 
> — danabra.mov (@dan\_abramov) [April 30, 2020](https://twitter.com/dan_abramov/status/1255692247061929991?ref_src=twsrc%5Etfw)

This is particularly useful when dealing with third-party scripts which you cannot modify using your source code. Plus it saves a bunch of console.log/debugger cleanup once you are done debugging.

And that is it for this quick tutorial! Hope you found this tip useful and will start using more of it in your day-to-day debugging. Happy coding\!
