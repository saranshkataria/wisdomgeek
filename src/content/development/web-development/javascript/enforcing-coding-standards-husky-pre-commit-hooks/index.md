---
title: 'Enforcing coding standards using husky pre-commit hooks'
description: 'Husky is an npm package that can be used to enforce coding standards across your project by making use of pre-commit hooks in Git'
pubDate: 'Jun 05, 2021'
updatedDate: 'Dec 31, 2026'
pubTime: '2021-06-05T23:42:09Z'
updatedTime: '2027-01-01T00:01:50Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["JavaScript"]
categoryHierarchy: ["Development","Web Development","JavaScript"]
categoryPaths: ["development/web-development/javascript"]
tags: [{ name: "ESLint", slug: "eslint" }, { name: "git", slug: "git" }, { name: "husky", slug: "husky" }, { name: "lint", slug: "lint" }]
---

Having consistency and enforcing coding standards becomes very important as an application scales. It becomes important to automate the process to ensure quality standards and make the application maintainable. ESLint and Prettier can be used to define these standards, but we also need a tool to enforce them. Husky provides that functionality by providing pre-commit git hooks that can be configured per our needs.

These standards can also be enforced by using gated checks on pull requests at the CI level, but Husky is an alternative to doing it at the local machine level.

## What is Husky?

Husky is an npm package to make managing Git hooks easy. When initialized with Git, it enables a feature called hooks (no correlation with react hooks, in case you were wondering).

It provides pre-push, pre-rebase, pre-commit and other similar hooks. These hooks allow a mechanism to perform an action before one of the git commands is run.

To view a list of all the hooks in a project, we can run:

```bash
ls .git/hooks
```

A list of all git hooks and their usage can be found [here](https://git-scm.com/docs/githooks).

For our purpose, we need to run the linter and formatter before someone creates a commit. So, we will be using the pre-commit git hook.

Husky ensures:

- Hooks are shared across machines (they are files in the project and get installed along with the npm packages)
- Hooks are created on local developer machines
- Hooks run when a git command is executed (before it’s execution)
- Enforce checks are in place to fail git command execution if criteria are not met

## Installing and configuring Husky

We install husky using the command:

```bash
npm i -D husky
```

After that, we need to set it up once for the project:

```bash
npx husky init
```

This creates a `.husky` folder with a file called `pre-commit` in it. It also adds a `prepare` script to the project’s package.json, which installs the hooks for everyone who runs `npm install` in the project.

Every hook is a file in that folder, named after the git hook. So for a pre-push hook, we would add a file called `pre-push`. These files are plain shell scripts, with one command per line, just like we would type them in the terminal. The commands can be anything we want to run before the corresponding git action.

If we have npm scripts for running prettier and ESLint set up as:

```javascript
"scripts": {
    "prettier": "prettier --config .prettierrc 'src/**/*.{js,jsx,css}' --write",
    "lint": "eslint . --ext .js",
    ...
  },
```

We can configure husky to run those before a commit happens. To do so, we open the file `.husky/pre-commit` and replace its contents (`npm test` by default) with:

```bash
npm run prettier
npm run lint
```

They run one after the other. If one of them fails, husky stops there and the commit is not created. This enforces the coding standards set using ESLint.

There is a catch with the formatting, though. Prettier changes the files on our disk, but git already has the old version of them staged, and that is what gets committed. The package [lint-staged](https://github.com/lint-staged/lint-staged) takes care of this. It runs the commands only on staged files and adds their changes to the commit. This also reduces the time it takes to lint the project.

**Note:** Up to version 4, the hooks were not files, but JSON: they were listed under a husky key in the package.json. The current version ignores that key without any warning, and the hooks do not run. If your project still has one, the husky website explains [how to move to the new setup](https://typicode.github.io/husky/migrate-from-v4.html).

Using husky and git pre-commit hooks, we can thus enforce coding standards across our projects without manual interventions. Let us know in the comments below if you have any questions or other linting tips.
