---
title: 'Native popover API in HTML'
description: 'The HTML popover API needs no JavaScript: add the popover attribute and an id to an element, and popovertarget with that id to the button that toggles it.'
pubDate: 'Apr 18, 2024'
updatedDate: 'Jan 01, 2027'
pubTime: '2024-04-19T03:49:43Z'
updatedTime: '2027-01-02T03:19:41Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["Web Development"]
categoryHierarchy: ["Development","Web Development"]
categoryPaths: ["development/web-development"]
tags: []
---

Popovers have been a problem that was typically solved by using a third-party solution. But that is no longer the case. We now have a native popover API in HTML supported by all browsers (Firefox was the last one to add it, on 16th April 2024 in version 125).

Let us take a look at how the native popover API works.

## Creating a popover element

Popovers are window-like components shown when a user interacts with an element (that serves as a trigger for showing them). It usually provides additional information or context. They are typically used as tooltips, context menus, toast menus, notifications, onboarding tours, etc.

First, look at the HTML needed to create a popover using the native popover API.

```html
<button popovertarget="wg-popover-container">Toggle popover</button>
<div id="wg-popover-container" popover>Popover content goes here</div>
```

By default, the container element is hidden (thanks to the popover attribute) and is only visible when a user action triggers it. We can write some JavaScript to do that. However, we can simply use native popover API in HTML without needing any JavaScript. All we need is the custom attribute called `popovertarget`. It controls the display/hide logic of the div with the same id as the value specified for the attribute. The corresponding element gets hidden or shown when the button gets clicked.

**Note:** The popover attribute has the value auto by default, meaning that the popover force closes other popovers (except ancestors) when triggered. It can be set to `popover="manual"` to not force the closing of elements, and manual popovers need to be explicitly closed, either using their button or programmatically.

## Popover API and JavaScript

Even though JavaScript is not needed for usage, the popover API does provide a way to trigger popovers using JavaScript for it. The `HTMLElement.togglePopover()` method can be used to toggle the popover state programmatically. There also are methods for `hidePopover()` and `showPopover()` if we want to do the actions independently. Additionally, there are two events available `beforetoggle` and `toggle` which are fired before and after a transition state of a popover element.

## Popover API and CSS

It is worth mentioning that the popover elements are stacked on a different layer above the rest of the page. So we do not need to worry about the z-index. In addition to that, the `:popover-open` pseudo-class allows us to target the element when it is opened and the `::backdrop` pseudo-element allows us to add CSS to content behind the popover.

And that is all there is to the native popover API in HTML. It is also worth noting that there is no built-in support for responsiveness in the popover API, and it needs to be handled manually. Opening a popover can be animated using CSS transitions, and [MDN has an example](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using#animating_popovers) for it. Animating the closing only works reliably in Chrome and Edge so far.

Let us know in the comments if you have any questions\!
