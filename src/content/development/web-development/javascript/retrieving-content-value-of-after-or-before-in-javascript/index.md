---
title: 'Retrieving content value of ::after or ::before in JavaScript'
description: 'It is possible to retrieve the content value of ::after or ::before in JavaScript using special selectors. Let us learn more about these.'
pubDate: 'Nov 21, 2021'
updatedDate: 'Oct 10, 2023'
pubTime: '2021-11-21T08:41:51Z'
updatedTime: '2023-10-10T23:44:36Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["JavaScript"]
categoryHierarchy: ["Development","Web Development","JavaScript"]
categoryPaths: ["development/web-development/javascript"]
tags: []
---

Let us suppose we had an HTML element which had an ::after property assigned to it. We are going to be retrieving the content value of ::after or ::before of this element using JavaScript. For the following element:

```javascript
#element::after {
  content: 'Custom value'
}
```

If we needed a way of retrieving content value of ::after in JavaScript, that is ‘Custom value’, we would need to make use of the getComputedStyle() method available on the window object.

```javascript
const getContentValueOfPseudoElement = (element, pseudoSelector) => {
    const styles = window.getComputedStyle(el, '::'+ pseudoSelector);
    return styles.content;
}
```

Then, if we wanted to get the content value of ::before, we would do:

```javascript
console.log(getContentOfPseudoElement(document.getElementById('element'), 'before'));
```

Or if we wanted the ::after element:

```javascript
console.log(getContentOfPseudoElement(document.getElementById('element'), 'after'));
```

It is also worth noting that if the content property is not defined, we will get the string “none” as the result from the method.
