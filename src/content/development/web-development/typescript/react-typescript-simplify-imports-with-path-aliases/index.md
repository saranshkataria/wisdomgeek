---
title: 'React TypeScript: Simplify Imports with Path Aliases'
description: 'TypeScript path aliases shorten ../../../../components to @components in your imports. Add @components/* and its folder to the paths option in tsconfig.json.'
pubDate: 'Jan 27, 2024'
updatedDate: 'Jan 01, 2027'
pubTime: '2024-01-27T09:45:49Z'
updatedTime: '2027-01-02T02:27:04Z'
heroImage: './hero.png'
author: 'Saransh Kataria'
categories: ["TypeScript"]
categoryHierarchy: ["Development","Web Development","TypeScript"]
categoryPaths: ["development/web-development/typescript"]
tags: []
---

As codebases grow larger and more complex in structure, imports can become unmanageable. As more directories are added, imports become intricately long and obscure clarity. Fortunately, we can simplify imports with path aliases.

## The problem

The following is a fairly common occurrence in a large project:

```javascript
import { ComponentButton } from '../../../../components/ComponentButton';
```

This can be burdensome to read, follow, and sometimes refactor.

## The solution

Our code can be made more understandable and clearer by using path aliases to create import path shortcuts. Regardless of the size of the project, they allow you to obtain concise imports such as these:

```javascript
import { ComponentButton } from '@components/ComponentButton';
```

## Setup

In a TypeScript project, we can set path aliases in the tsconfig.json file located at the project’s root. In an app that was created using Vite, it is the tsconfig.app.json file instead.

We’ll need to add a ‘paths’ attribute inside the ‘compilerOptions’ key in that file:

```json
{
  "compilerOptions": {
    "paths": {
      "@components/*": ["./src/components/*"]
    }
  }
}
```

The configuration above tells the TypeScript compiler to interpret imports with `@components/*` to correspond to the `src/components/*` directory.

We can then strategically expand the aliases as the application grows in size. Here’s an example of an updated section in the tsconfig.json that includes additional aliases:

```json
{
  "compilerOptions": {
    "paths": {
      "@components/*": ["./src/components/*"],
      "@shared/*": ["./src/components/common/shared/*"],
      "@views/*": ["./src/views/*"],
      "@hooks/*": ["./src/hooks/*"],
      "@services/*": ["./src/services/*"],
      "@utilities/*": ["./src/utilities/*"]
    }
  }
}
```

TypeScript only uses these aliases to check our types, it does not change the imports. So the bundler needs to know about the aliases as well. Starting with Vite 8, we can tell Vite to read them from the same file, using the vite.config.ts file:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
});
```

With webpack or an older version of Vite, we need to add the same aliases under `resolve.alias` instead. Next.js reads them from the tsconfig.json file on its own.

## Conclusion

Path aliases may significantly increase the organization and readability of code in React and TypeScript apps. Developers can streamline their coding, manage imports more easily, and lower the chance of errors resulting from complex relative paths by creating obvious shortcuts for import paths. Let us know in the comments if you have any questions about path aliases.
