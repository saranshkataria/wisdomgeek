---
title: 'Detecting element causing CSS overflow'
description: 'Detecting element causing CSS overflow usually involves visual inspection using devtools but there is a programmatic way to make it easier.'
pubDate: 'Oct 13, 2021'
updatedDate: 'Feb 10, 2025'
pubTime: '2021-10-13T20:13:08Z'
updatedTime: '2025-02-11T00:34:51Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["Web Development"]
categoryHierarchy: ["Development","Web Development"]
categoryPaths: ["development/web-development"]
tags: [{ name: "CSS", slug: "css" }]
---

CSS overflows are an annoyance that keep showing up once in a while and are really hard to debug. Unwanted and unexpected scrollbars can lead to hours of inspecting the DOM to figure out what element is causing the issue and clicking random elements in the Chrome dev tools until you find the culprit.

A simple programmatic way of figuring out what is causing the issue can be:

```javascript
document.querySelectorAll('*').forEach(elem => {
  if (elem.offsetWidth > document.documentElement.offsetWidth) {
      console.log('Problem child: ', elem);
  }
});
```

This will log all the elements that have an offset width greater than the document’s width. And then you get to decide what you want to do with all these elements that are wider than the viewport.
