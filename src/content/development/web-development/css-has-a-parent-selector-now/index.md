---
title: 'CSS :has a parent selector now'
description: 'The CSS parent selector is :has(). To style a parent based on its child, use it like div:has(img), which only matches a div with an image inside.'
pubDate: 'Nov 12, 2022'
updatedDate: 'Jan 01, 2027'
pubTime: '2022-11-12T23:04:24Z'
updatedTime: '2027-01-02T03:19:37Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["Web Development"]
categoryHierarchy: ["Development","Web Development"]
categoryPaths: ["development/web-development"]
tags: [{ name: "CSS", slug: "css" }]
---

CSS now includes a :has selector that allows us to apply styles on the basis of what is happening inside an element. Often referred to as a parent selector, the :has() function allows us to achieve this and more.

Let us take a look at this relative selector.

```css
div:has(img) {
  background: black;
}
```

It only applies the background if there is an image inside the div, otherwise, it will not. So

```html
<div>
     <img />
</div>
```

will get selected but if it is a simple div, or has anything else inside it, the styles will not be applied to them.

## Chaining

We can even chain the selector and have nested conditions:

```css
div:has(h2):has(ul) {
  background: black;
}
```

## Not just a parent selector

I came across [this](https://www.bram.us/2021/12/21/the-css-has-selector-is-way-more-than-a-parent-selector/) article which takes the selector a bit further and does not limit the :has selector to just being a parent selector. You can select the children as well by combining it with the parent selector.

```css
/* Matches <figure> elements that contain a <figcaption> element */
figure:has(figcaption) { … }

/* Matches <img> elements inside a <figure> that contains a <figcaption> element */
figure:has(figcaption) img { … }
```

Both of them match no matter how deep the figcaption is nested. If it has to be a direct child, we can use `figure:has(> figcaption)` instead.

The second selector gives us the ability to select the child image and we can get a lot more creative and it opens a world of opportunities.

## Browser support

CSS :has is a part of the official [spec](https://drafts.csswg.org/selectors-4/#has-pseudo), and all major [browsers](https://caniuse.com/css-has) support it now. Firefox was the last one to implement it, in version 121 (December 2023). So we can use it in our projects.
