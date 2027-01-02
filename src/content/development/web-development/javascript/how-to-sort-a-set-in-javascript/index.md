---
title: 'How to sort a Set in JavaScript'
description: 'To sort a Set in JavaScript, sort an array of its values and make a new Set from it: new Set([...set].sort()). For numbers, use sort((a, b) => a - b).'
pubDate: 'Nov 26, 2022'
updatedDate: 'Jan 01, 2027'
pubTime: '2022-11-26T19:06:15Z'
updatedTime: '2027-01-02T03:19:40Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["JavaScript"]
categoryHierarchy: ["Development","Web Development","JavaScript"]
categoryPaths: ["development/web-development/javascript"]
tags: [{ name: "es6", slug: "es6" }, { name: "javascript", slug: "javascript" }]
---

ES6 introduced the set data structure in JavaScript. But a Set always keeps its values in the order in which they were added, and there is no .sort() method available on it to change that. To sort a Set in JavaScript, we need to convert it into an array first.

Since arrays are sortable, we will then sort them, and then convert the array back to a Set after we are done. At some point, the spec might add a sort method to Set() that does all of this by default, but for now, there are no alternatives.

Here is what it looks like code-wise:

```javascript
const numbers = new Set([5, 4, 1]);

const sortedNumbersArray = Array.from(numbers).sort((a, b) => a - b);
const sortedNumbersSet = new Set(sortedNumbersArray);

console.log(sortedNumbersSet); //  {1, 4, 5}
```

Instead of the Array.from method, we can use [the spread operator](/development/web-development/javascript/rest-and-spread-operator-three-dots-that-changed-javascript/) to create the array too:

```javascript
const strings = new Set(['x', 'z', 'y']);

const sortedStringsArray = [...strings].sort();

const sortedStringsSet = new Set(sortedStringsArray);
console.log(sortedStringsSet); // {'x', 'y', 'z'}
```

## Wrapping up

While converting a Set to an Array and then back is not an efficient solution, that is the best option currently to sort a Set in JavaScript. The ECMAScript standard does not have a sorted Set and that might change in the future, but until then, hope this solution helps.
