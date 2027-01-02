---
title: 'Fixing “node: --openssl-legacy-provider is not allowed in NODE_OPTIONS” error'
seoTitle: 'Fix --openssl-legacy-provider is not allowed in NODE_OPTIONS'
description: 'When --openssl-legacy-provider is not allowed in NODE_OPTIONS, run unset NODE_OPTIONS on Mac and Linux, or set NODE_OPTIONS= in the Windows Command Prompt.'
pubDate: 'Oct 13, 2023'
updatedDate: 'Jan 01, 2027'
pubTime: '2023-10-14T04:30:52Z'
updatedTime: '2027-01-02T02:26:55Z'
heroImage: './hero.jpg'
author: 'Saransh Kataria'
categories: ["JavaScript"]
categoryHierarchy: ["Development","Web Development","JavaScript"]
categoryPaths: ["development/web-development/javascript"]
tags: [{ name: "node", slug: "node" }, { name: "nodejs", slug: "nodejs" }]
---

I recently ran into the `node: --openssl-legacy-provider is not allowed in NODE_OPTIONS` error. It occurs when the `NODE_OPTIONS` environment variable is set with the value `--openssl-legacy-provider`, but we are using a version of Node older than 17, which does not know that flag. I had set that value for another project I tried recently, which conflicted with this project.

## Fixing the `node: --openssl-legacy-provider is not allowed in NODE_OPTIONS` error

Since we know what is causing the error, the simple fix would be to remove that value. To do that, all we need to do is run the following command:

```bash
unset NODE_OPTIONS
```

While the above command works on Mac and Linux machines, it does not work on Windows. In the Command Prompt, we need to run:

```bat
set NODE_OPTIONS=
```

And in PowerShell:

```powershell
$env:NODE_OPTIONS = $null
```

After running the command, the error should be fixed. After this, we should be able to run our npm scripts.

**Note:** Unsetting the NODE\_OPTIONS can lead to a “[Error:0308010C:digital envelope routines::unsupported](/development/web-development/javascript/fix-error0308010c-digital-envelope-routines-unsupportedfixing-in-node-js/)” error for other projects. So you might want to fix the underlying issue by upgrading the packages that cause it. We cover how to upgrade in that post if you are interested in doing that.

## Still not working?

Sometimes, the issue still persists even after running that command. We should first verify that the NODE\_OPTIONS value was reset by running:

```bash
echo $NODE_OPTIONS
```

on Mac. For the Command Prompt on Windows, the command would be:

```bat
echo %NODE_OPTIONS%
```

And for PowerShell:

```powershell
echo $env:NODE_OPTIONS
```

If that command prints an empty string (the Command Prompt prints `%NODE_OPTIONS%` instead), the unsetting worked, and there is either a cached value or some package causing some issue. So we will remove our node\_modules folder and re-install the dependencies of the project.

```bash
rm -rf node_modules/
npm cache clean --force
npm install
```

We might need to remove the package-lock.json (or yarn.lock) as well if the error persists though that is pretty rare.

## Switch to a different version of Node

The `--openssl-legacy-provider` flag became a thing in Node 17 because of the usage of OpenSSL 3.0. So downgrading Node does not help here, as the older versions are the ones that cause this error.

Some people were able to fix it by upgrading Node and then unsetting the NODE\_OPTIONS value. If we are using nvm:

```bash
nvm install --lts
nvm use --lts
unset NODE_OPTIONS
```

And those are all the ways to solve the `node: --openssl-legacy-provider is not allowed in NODE_OPTIONS` error. Hope this post helped you resolve it.
