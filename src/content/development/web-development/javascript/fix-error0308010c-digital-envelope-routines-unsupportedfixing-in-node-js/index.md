---
title: 'Fix “Error:0308010C:digital envelope routines::unsupported” in Node.js'
seoTitle: 'Fix “Error:0308010C:digital envelope routines::unsupported”'
description: 'Set NODE_OPTIONS=--openssl-legacy-provider to get past digital envelope routines::unsupported in Node.js. The lasting fix is webpack 5.61 or react-scripts 5.'
pubDate: 'Oct 17, 2023'
updatedDate: 'Jan 01, 2027'
pubTime: '2023-10-18T00:13:29Z'
updatedTime: '2027-01-02T02:26:54Z'
heroImage: './hero.jpg'
author: 'Saransh Kataria'
categories: ["JavaScript"]
categoryHierarchy: ["Development","Web Development","JavaScript"]
categoryPaths: ["development/web-development/javascript"]
tags: [{ name: "javascript", slug: "javascript" }, { name: "node", slug: "node" }]
---

Node 17 introduced OpenSSL v3.0, which brought in some breaking changes, and the “Error: error:0308010C:digital envelope routines::unsupported” is a result of one such change. It can be solved by passing in a `--openssl-legacy-provider` flag when running the application.

## Setting the NODE\_OPTIONS environment variable

We can set the environment variable that allows us to continue using the legacy provider. These are called legacy because they are not supported anymore and have security vulnerabilities. This is the quickest fix in the short term but one that should not be used long-term.

```bash
export NODE_OPTIONS=--openssl-legacy-provider
```

Or if we were using the Command Prompt on Windows:

```bat
set NODE_OPTIONS=--openssl-legacy-provider
```

And in PowerShell:

```powershell
$env:NODE_OPTIONS = '--openssl-legacy-provider'
```

### React scripts

The environment variable works for react-scripts as well. But if we want to set the flag for only one project, we can pass it to the scripts themselves, using the package.json commands. It needs to come before `start` and `build`, as it does not reach Node otherwise:

```json
{
  "scripts": {
    "start": "react-scripts --openssl-legacy-provider start",
    "build": "react-scripts --openssl-legacy-provider build"
  }
}
```

**Note:** You might run into the [`node: --openssl-legacy-provider is not allowed in NODE_OPTIONS`](/development/web-development/javascript/fixing-node-openssl-legacy-provider-is-not-allowed-in-node_options-error/) error on other projects on the machine if you only set NODE\_OPTIONS and do not fix the underlying issue.

## Upgrade npm packages

As mentioned earlier, the legacy options are a quick fix but one that we should avoid. Instead, we should upgrade to the latest versions to be more secure.

### Finding the package that causes the error

The stack trace of the error shows which package is causing it. Most of the time, it is Webpack:

```text
Error: error:0308010C:digital envelope routines::unsupported
    at new Hash (node:internal/crypto/hash:136:21)
    at Object.createHash (node:crypto:151:10)
    at module.exports (/my-project/node_modules/webpack/lib/util/createHash.js:135:53)
```

Older versions of Webpack use MD4, an outdated algorithm that OpenSSL v3.0 does not support by default anymore. To find out which of our packages depend on Webpack, we can run the command:

```bash
npm ls webpack
```

The yarn equivalent for this is:

```bash
yarn why webpack
```

### Upgrading to Webpack 5

Webpack [v5.61.0](https://github.com/webpack/webpack/releases/tag/v5.61.0) fixed the “error:0308010C:digital envelope routines::unsupported” error. So we might want to upgrade to a version higher than that using:

```bash
npm i webpack@latest
```

Or

```bash
yarn add webpack@latest
```

### React scripts

React scripts similarly fixed the “error:0308010C:digital envelope routines::unsupported” error in v5. So we can upgrade to them using:

```bash
npm i react-scripts@latest
```

Or

```bash
yarn add react-scripts@latest
```

Similarly, if we were using some other CLI, we’d need to install the version that stopped relying on the outdated algorithm.

After updating the packages, we might still end up in an error state because of cached dependencies. To clean our cache, we need to run the following command:

```bash
npm cache clean --force
```

And do a clean install thereafter.

```bash
npm i
```

## Downgrade to v16

This is yet another short-term solution, which is a last resort, but sometimes things are not working, and we don’t have the time to figure it out. In those cases, we can just downgrade to Node 16 and not bother with the “error:0308010C:digital envelope routines::unsupported” error at all. Node 16 does not know the flag from above though, so if we have set NODE\_OPTIONS, we need to unset it first. If using nvm, we need to run:

```bash
unset NODE_OPTIONS
nvm install 16.13.0
nvm use 16.13.0
```

And those are all the possible ways to fix the “Error:0308010C:digital envelope routines::unsupported” error in Node.js. Let us know in the comments below if you have any questions or are stuck with something.
