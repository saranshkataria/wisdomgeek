---
title: 'How to debug better using $ sign shortcuts in Chrome devtools'
description: 'Chrome devtools has quite a few shorthands that can be used to make debugging easier. Let us look at these $ sign shortcuts and how to use them.'
pubDate: 'Sep 08, 2022'
updatedDate: 'Oct 10, 2023'
pubTime: '2022-09-08T14:23:02Z'
updatedTime: '2023-10-11T00:08:18Z'
heroImage: './hero.jpeg'
author: 'Saransh Kataria'
categories: ["Web Development"]
categoryHierarchy: ["Development","Web Development"]
categoryPaths: ["development/web-development"]
tags: [{ name: "chrome", slug: "chrome" }, { name: "chrome devtools", slug: "chrome-devtools" }, { name: "devtools", slug: "devtools" }, { name: "web development", slug: "web-development" }, { name: "webdev", slug: "webdev" }]
---

Chrome devtools has a collection of utilities that can be used to perform common debugging tasks and make our life easier. The $ sign shortcuts are one such set of utilities. Let us see how to debug better using these $ sign shortcuts in Chrome devtools.

## $\_

Typing in `$_` in Chrome devtools gives the value of the most recently evaluated expression. This can be quite useful when trying to test some values in the console. Let us say we were creating an object and then wanted to do something with it.

```javascript
{ "first": "foo", "middle": "bar", "last": "baz" }
// after we hit return the same object gets printed in console
// and thus $_ references that object now
Object.keys($_)
// would print:  ['first', 'middle', 'last']
```

## $0 – $4

Chrome devtools stores historical references to the last five DOM elements that were inspected (clicked upon) in the elements tab.`$0` references the most recently clicked element, `$1` references the one clicked before that, and so on.

Here is what this looks like:

![Animation of the Chrome DevTools console. At first, $0 is undefined. After clicking on a few elements in the Elements tab, $0 prints the last one, $1 the one before it and $2 the one before that](./dollar-sign-debugging.gif)

## $(selector \[, startNode\]) aka alias for the query selector function

We do not need to type the whole document.querySelector command in the console. Chrome devtools provide a jQuery-esque shorthand for it.

`$(selector)` returns a reference to the first element that matches the specified CSS selector.

To return the first h1 in the HTML, we can simply type in:

```javascript
$('h1')
```

This is equivalent to:

```javascript
document.querySelector('h1');
```

Also, if you did not know this already, you can right-click on the element and choose “Reveal in Elements Panel” to show the element in the DOM. Or hit the “Scroll in to View” to show it on the page.

The selector function also takes in a second optional argument, which can be used to specify the element to search in.

For example:

```javascript
$('h1', $('.head'))
```

Returns the first h1 inside the element with the class head.

## $$(selector \[, startNode\]) aka querySelectorAll

`$$(selector)` can be used to get an array of all elements that match the given CSS selector. This is equivalent to calling `document.querySelectorAll`. This one is not an alias but a wrapper above querySelectorAll since it returns an array and not a `NodeList`.

If we wanted to log the src attribute of all images in the DOM, we could use:

```javascript
const images = $$('img');
for (const image of images) {
  console.log(image.src);
}
```

This function also takes a second argument, which can be used to specify which elements/nodes to search from.

If we only wanted to search for images within the main element, we would use:

```javascript
const images = $$('img', $('main'));
```

And those are all the tips that we had to share with you. There is a lot more that can be done with the Chrome devtools. We will keep adding more posts around it in the future. And if you have not already, check out the “[Using logpoints for logging messages directly](/development/web-development/javascript/chrome-devtools-using-logpoints-for-logging-messages-directly/)” post to learn more about another nifty feature of Chrome devtools\!
