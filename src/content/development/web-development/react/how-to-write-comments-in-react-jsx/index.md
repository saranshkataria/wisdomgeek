---
title: 'How to write comments in React (JSX)?'
description: 'To write comments in React JSX, wrap them in curly braces: {/* comment */}. HTML comments do not work, and after // the closing brace goes on the next line.'
pubDate: 'Oct 15, 2022'
updatedDate: 'Jan 01, 2027'
pubTime: '2022-10-15T20:11:01Z'
updatedTime: '2027-01-02T02:27:02Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["React"]
categoryHierarchy: ["Development","Web Development","React"]
categoryPaths: ["development/web-development/react"]
tags: [{ name: "javascript", slug: "javascript" }, { name: "jsx", slug: "jsx" }, { name: "react", slug: "react" }, { name: "reactjs", slug: "reactjs" }]
---

I was recently trying to comment out some logic inside my JSX to add context about what a potentially complex logic. I then realized that comments in JSX are weird. So, how to write comments in React (JSX)?

You cannot use HTML comments because JSX does not support them, and the code will not even compile:

```javascript
const doesNotWork = () => {
  return <!-- Does not work -->
}
const doesNotWork2 = () => {
  return (
    // not a valid comment
  )
}
```

## How to write comments in React (JSX)

To write comments in React (JSX), we need to wrap them in curly braces.

```javascript
const doesWork = () => {
  return <div>{/* this works */}</div>
}
```

The curly braces tell the JSX parser to parse the code inside as JavaScript and not a string.

## Multi-line comments in JSX

Since the contents inside are parsed as JavaScript, this enables us to also do multi-line or single-line comments:

```javascript
const doesWork = () => {
  return <>
  {
    /*
      mult-line
      test
    */
  }
  {
      // single-line test
  }
  </>
}
```

In the case of a single-line comment, You cannot have the ending bracket in the same line because that will break everything.
