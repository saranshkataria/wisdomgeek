---
title: 'Select all text on click using CSS'
description: 'The user-select CSS property allows us to give the user the ability to select all text on clicking. Let us see how to use it.'
pubDate: 'Oct 22, 2021'
updatedDate: 'Oct 10, 2023'
pubTime: '2021-10-22T21:52:06Z'
updatedTime: '2023-10-10T23:47:24Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["Web Development"]
categoryHierarchy: ["Development","Web Development"]
categoryPaths: ["development/web-development"]
tags: [{ name: "CSS", slug: "css" }]
---

When a user has to select some text on a website, they have to drag and hold their mouse, or use double-click it. Sometimes, there are some samples that we know that the user is going to copy for sure. A use case for this can be code samples. The user-select CSS property can help do exactly just that.

```css
.select-all-text {
    user-select: all;
    -moz-user-select: all;
    -webkit-user-select: all;
}
```

And if you were to click the above, it would select the full text on click.

You can also provide a none value to the user-select property to disable selection altogether:

```css
user-select: none;
```

And that is it. A short and sweet way to select all text on click using CSS.
