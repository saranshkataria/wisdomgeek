---
title: 'Fixing “error: cannot find module semver” error in Node.js'
seoTitle: 'Fixing “error: cannot find module semver” error in Node.js'
description: 'To fix the error Cannot find module ''semver'', delete node_modules and the lock file, then run npm i. If npm itself stops with this error, reinstall Node.'
pubDate: 'Oct 19, 2023'
updatedDate: 'Jan 01, 2027'
pubTime: '2023-10-20T00:17:16Z'
updatedTime: '2027-01-02T02:26:55Z'
heroImage: './hero.jpeg'
author: 'Saransh Kataria'
categories: ["JavaScript"]
categoryHierarchy: ["Development","Web Development","JavaScript"]
categoryPaths: ["development/web-development/javascript"]
tags: [{ name: "javascript", slug: "javascript" }, { name: "node", slug: "node" }]
---

When installing a package using npm, you might encounter the “error: cannot find module semver” error.

```bash
+ npm install
...
...
module.js:340
    throw err;
          ^
Error: Cannot find module 'semver'
    at Function.Module._resolveFilename (module.js:337:15)
    at Function.Module._load (module.js:287:25)
    at Module.require (module.js:366:17)
    at require (module.js:385:17)
```

The error means that Node cannot find the semver package. Either it is missing from our project, because of an incomplete node\_modules folder or a corrupted package-lock.json or yarn.lock, or it is missing from npm itself. The most common reason for this is a change in the node version.

The paths under `Require stack` in the error show which one it is. If they contain `node_modules/npm`, it is npm itself.

## Fixing “error: cannot find module semver”

The fix is a pretty simple one. We need to nuke the node\_modules folder and the lock file.

```bash
rm -rf node_modules package-lock.json yarn.lock
```

Then we need to clear our npm cache:

```bash
npm cache clean --force
```

And re-install the packages

```bash
npm i
```

This should fix the error most of the time. But if npm itself cannot find semver, these commands stop with the same error, and you will need to uninstall and reinstall Node to fix it.

If you’re using homebrew:

```bash
brew uninstall --force node
brew install node
```

And that should hopefully fix it\!
