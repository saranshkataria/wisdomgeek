---
title: 'How to check if a string contains emojis in JavaScript?'
description: 'Since emojis are stored as Unicode, we want to detect and render them accordingly. This post covers how to check if a string contains emojis in JavaScript?'
pubDate: 'Dec 01, 2021'
updatedDate: 'Oct 10, 2023'
pubTime: '2021-12-01T18:32:34Z'
updatedTime: '2023-10-11T00:19:01Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["JavaScript"]
categoryHierarchy: ["Development","Web Development","JavaScript"]
categoryPaths: ["development/web-development/javascript"]
tags: [{ name: "javascript", slug: "javascript" }]
---

If you have user-generated content in your web application, chances are you have to deal with strings containing emojis. Since emojis are stored as Unicode, chances are that we want to detect these in our code and then render them accordingly. This article discusses how we can check if a string contains emojis in JavaScript.

A Unicode representation of emojis looks something like this:

```javascript
'\u{1F60A}' // "😊"
'\u{1F42A}' // "🐪"
```

And JavaScript regular expressions have a Unicode mode now, so we can use [Unicode property escapes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions/Unicode_Property_Escapes) to check for various things like emojis and currency symbols.

```javascript
const emojiRegex = /\p{Emoji}/u;
emojiRegex.test('😊'); // true
```

And it has good browser support as well:

![The Can I use table for Unicode property escapes in regular expressions. The current versions of Edge, Firefox, Chrome, Safari and Opera support them, which covers 93.91% of all users. Internet Explorer does not](./screen-shot-2021-12-01-at-11.14.44-pm.png)

And if we wanted to do a replace, we can do:

```javascript
'replacing emojis 😊🐪'.replaceAll(/\p{Emoji}/ug, '');

// 'replacing emojis'
```

The “g” flag was used to replace all emojis.

It is worth noting that some emojis are a combination of multiple emojis (or code points). So, this is not a fail-safe approach and there can be some more nuances:

```javascript
"🇯🇵".replaceAll(/\p{Emoji}/gu, '-'); // '--'
"🙋🏿".replaceAll(/\p{Emoji}/gu, '-'); // '--'
"👨‍👩‍👧‍👦".replaceAll(/\p{Emoji}/gu, '-'); // '----'
```

The country flags are a combination of regional symbol indicator letters” (🇯 + 🇵), the emoji followed by a skin tone modifier is again a combination, and the family one is a combination of 4 different emojis.
