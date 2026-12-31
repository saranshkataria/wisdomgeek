---
title: 'How to write more readable JavaScript conditionals'
description: 'Logical OR conditionals can be replaced by more readable JavaScript conditionals by making use of the includes method. Let us see how.'
pubDate: 'Oct 04, 2022'
updatedDate: 'Oct 10, 2023'
pubTime: '2022-10-04T13:21:16Z'
updatedTime: '2023-10-10T23:19:08Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["Development"]
categoryHierarchy: ["Development"]
categoryPaths: ["development"]
tags: [{ name: "javascript", slug: "javascript" }]
---

One of the practices of clean code is to make it more readable. And a fairly common use case in code bases is conditionals. I recently came across a way of writing more readable JavaScript conditionals and thought of sharing it with everyone.

Consider the following conditional:

```javascript
if (noteType === CallNoteType.Comment || noteType === CallNoteType.Text) {
}
```

The mind takes a few minutes to process the “if” conditionals. And it would be less readable if there were more note types that we were checking for.

Instead of chaining all the logical ORs, we can make use of the includes method on an array to get more readable JavaScript conditionals.

```javascript
if ([CallNoteType.Comment, CallNoteType.Text].includes(noteType)) {
}

// or use a variable 
// to make it even clearer
if (editableNoteTypes.includes(noteType)) {
}
```

It looks like a tiny change, but it tremendously improves readability\!
