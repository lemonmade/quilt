# TypeScript

Quilt is written in [TypeScript](https://www.typescriptlang.org), and its templates, build tools, and APIs are all designed so that types flow through your entire workspace.

## Why TypeScript?

[Type safety](../priorities.md#type-safety) is one of Quilt’s core priorities. As projects grow and more people contribute, types catch mistakes early, document intent, and make large refactors safe. Every Quilt package ships with its own type definitions, and many APIs are designed specifically so that TypeScript can check them — for example, route definitions, [GraphQL operations](./graphql.md), and the shared app context are all fully typed.

You can write plain JavaScript in a Quilt project, but you’ll get the most out of Quilt with TypeScript.

## How Quilt handles TypeScript

Quilt splits TypeScript’s two jobs — removing types so code can run, and checking that types are correct — into separate steps:

- **Compiling.** Vite strips types during development, and Rollup (through Babel’s TypeScript preset) strips them during production builds. Neither step checks types, so builds stay fast.
- **Checking.** A single `tsc --build` command, run from the root of your workspace, checks every project using [project references](https://www.typescriptlang.org/docs/handbook/project-references.html). See [Type checking](../features/type-checking.md) for how to set this up.

### Shared configuration

The [`@quilted/typescript`](/packages/typescript) package provides shared `tsconfig` files with strict defaults, including `strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, and `isolatedModules`. Each project extends the one that matches its type:

```json title="tsconfig.json"
{
  "extends": "@quilted/typescript/tsconfig.project.json",
  "compilerOptions": {
    "jsxImportSource": "preact"
  },
  "include": ["**/*"],
  "exclude": ["build"],
  "references": []
}
```

### Importing with `.ts` extensions

Quilt’s configuration uses `moduleResolution: "bundler"` and enables `allowImportingTsExtensions`, so imports between your own files use their real extensions:

```tsx
import {App} from './App.tsx';
import {BrowserAppContext} from '~/context/browser.ts';
```

This matches how Vite, Rollup, and Node.js’s built-in type stripping all resolve files, so the same import works everywhere without a separate compile step.

### Running TypeScript scripts

Quilt’s workspace template includes a script that runs a TypeScript file directly with Node.js, using Node’s built-in type stripping:

```json title="package.json"
{
  "scripts": {
    "typescript:run": "node --experimental-transform-types --conditions quilt:source"
  }
}
```

```bash
pnpm typescript:run ./scripts/seed-database.ts
```

The `--conditions quilt:source` flag tells Node to resolve workspace packages to their TypeScript source (through the `quilt:source` export condition) rather than their build output, so you never need to build a package before using it in a script. A matching `typescript:watch` script reruns the file when it changes.

### Publishing types for packages

Packages emit `.d.ts` declaration files to `build/typescript` as part of `tsc --build`. The [package builds guide](../projects/packages/builds.md#typescript-declarations-build) explains how to wire them up in your `package.json` `exports`.

## Typing Quilt’s context with declaration merging

Some Quilt APIs use TypeScript’s [declaration merging](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) so packages (and your app) can extend shared types. For example, Quilt’s framework context is a single `QuiltContext` interface, and each Quilt package adds the fields it provides. Your own app can describe its environment variables the same way:

```ts title="env.d.ts"
declare module '@quilted/quilt/env' {
  interface EnvironmentVariables {
    API_URL: string;
  }
}

export {};
```

## Learn more

- [Type checking](../features/type-checking.md)
- [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Project references](https://www.typescriptlang.org/docs/handbook/project-references.html)
