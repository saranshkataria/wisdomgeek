---
title: 'How to clear the global npx cache'
description: 'I have been using npx a lot lately, especially whenever I want to use a CLI tool. It is an excellent alternative to installing packages globally since it…'
pubDate: 'Jun 02, 2024'
updatedDate: 'Jan 01, 2027'
pubTime: '2024-06-03T01:20:28Z'
updatedTime: '2027-01-02T00:12:22Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["JavaScript"]
categoryHierarchy: ["Development","Web Development","JavaScript"]
categoryPaths: ["development/web-development/javascript"]
tags: []
---

I have been using npx a lot lately, especially whenever I want to use a CLI tool. It is an excellent alternative to installing packages globally since it installs them in a temporary cache instead.

Even though it is installed in a temporary location, I figured it is a good idea to clear the cache once in a while. To do so, we can run the following command on any system:

```bash
npm cache npx rm --force
```

npm added this command in version 11.2, so it comes with Node.js 24 and newer. If `npm --version` shows an older one, we have to delete the folder ourselves. On a Mac or Linux:

```bash
rm -rf ~/.npm/_npx
```

And if we were on a Windows machine:

```bat
cmd /c rd /s /q "%LocalAppData%\npm-cache\_npx"
```

If the npx cache is not located at one of these locations and we want to find the exact location for it, we can also use the following command to do so. The `_npx` folder is inside the one it prints.

```bash
npm config get cache
```

And that is it. The command will clear the global npx cache and we can then install a new version if we want to do so or just have a clean slate to begin with. If you have any questions, do let us know in the comments below.
