# TypeScript

Set up TypeScript for a Quilt workspace with `@quilted/typescript`'s shared configs and project references, and run TypeScript files directly with Node.

Quilt is written in TypeScript and expects you to be too. The [project templates](../getting-started.md) come with this setup already. This guide explains what's in it, so you can adapt it or add it to an existing repo.

## Install

```bash
pnpm add --save-dev typescript @quilted/typescript
```

The shared configs use the `${configDir}` template variable, so they need TypeScript 5.5 or later.

## The shared configs

`@quilted/typescript` exports four configs to extend:

| Config                                        | Use it for                                 | Adds                                     |
| --------------------------------------------- | ------------------------------------------ | ---------------------------------------- |
| `@quilted/typescript/tsconfig.json`           | The base for the others                    | Strict, modern defaults                  |
| `@quilted/typescript/tsconfig.package.json`   | [Packages](../projects/packages/README.md) | `rootDir` and `include` set to `source/` |
| `@quilted/typescript/tsconfig.project.json`   | Apps and services                          | Nothing yet; choose your own `include`   |
| `@quilted/typescript/tsconfig.workspace.json` | The workspace root                         | Nothing yet                              |

The base config's notable settings:

- `"moduleResolution": "bundler"` and `"module": "esnext"`, which match how Vite and Rollup resolve your code.
- `"allowImportingTsExtensions": true`, so you import files with their real extension (`import {App} from './App.tsx'`). Node needs these extensions [to run TypeScript directly](#running-typescript-directly), and Quilt's templates use them everywhere.
- `"strict": true`, plus `noUncheckedIndexedAccess`, `noUnusedLocals`, and `noUnusedParameters`.
- `"jsx": "preserve"`, since Vite and Rollup compile JSX, not TypeScript.
- `"isolatedModules": true`, because every file is compiled on its own.
- `"composite": true` and `"emitDeclarationOnly": true`, with declarations written to `build/typescript/` inside each project. TypeScript only type-checks and writes `.d.ts` files. It never writes JavaScript.

Packages set `exports[...].types` to point at those declarations, as in `"types": "./build/typescript/index.d.ts"`.

## Configure each project

A package:

```json title="packages/my-package/tsconfig.json"
{
  "extends": "@quilted/typescript/tsconfig.package.json",
  "references": []
}
```

An app. Set `jsxImportSource` to `preact` so TypeScript checks JSX against Preact's types:

```json title="app/tsconfig.json"
{
  "extends": "@quilted/typescript/tsconfig.project.json",
  "compilerOptions": {
    "jsxImportSource": "preact",
    "paths": {
      "~/context/*": ["./context/*"],
      "~/tests/*": ["./tests/*"]
    }
  },
  "include": ["**/*"],
  "exclude": ["build"],
  "references": []
}
```

A service is the same as an app, without `jsxImportSource` unless it renders JSX.

### Path aliases

Quilt's [Vite](./vite.md) and [Rollup](./rollup.md) plugins read `compilerOptions.paths` from the project's `tsconfig.json` and turn each entry into a module alias, so the `~/context/*` imports above work at build time with no extra config. Two details:

- Quilt only reads `paths` written in the project's own `tsconfig.json`, not ones inherited through `extends`.
- If a path maps to several locations, Quilt uses the first.

## Project references

In a workspace, each project is its own TypeScript project, and the root config ties them together with [project references](https://www.typescriptlang.org/docs/handbook/project-references.html):

```json title="tsconfig.json"
{
  "extends": "@quilted/typescript/tsconfig.workspace.json",
  "references": [{"path": "./app"}, {"path": "./packages/my-package"}]
}
```

When one project imports another, it lists the other in its own `references` too:

```json title="app/tsconfig.json"
{
  "extends": "@quilted/typescript/tsconfig.project.json",
  "compilerOptions": {"jsxImportSource": "preact"},
  "include": ["**/*"],
  "exclude": ["build"],
  "references": [{"path": "../packages/my-package"}]
}
```

Then type-check everything from the root:

```json title="package.json"
{
  "scripts": {
    "type-check": "tsc --build --pretty"
  }
}
```

`tsc --build` checks projects in dependency order. As it finishes each one, it writes its `.d.ts` files, which projects that depend on it then use through its `exports[...].types` condition. Builds are incremental, so later runs only recheck what changed.

> [!TIP] > `pnpm create @quilted` adds each new project to the root `tsconfig.json` `references` for you. When you add a dependency on another workspace package, add it to the consuming project's `references` yourself, and make sure the root config lists both.

### Magic module types

Quilt's magic modules, like `quilt:module/assets` and `quilt:module/env`, don't exist on disk. `@quilted/quilt` declares their types in its `@quilted/quilt/modules` entry, and `@quilted/quilt/server` and `@quilted/quilt/browser` load those declarations for you. If TypeScript says it can't find a `quilt:module/*` module in a file that doesn't import either entry, load the declarations explicitly:

```ts
import type {} from '@quilted/quilt/modules';
```

## Running TypeScript directly

Node can run TypeScript files by stripping their types, so scripts in your workspace don't need a build step:

```bash
node --conditions quilt:source ./scripts/seed-database.ts
```

`--conditions quilt:source` tells Node to resolve workspace packages to their TypeScript source, through the `quilt:source` [export condition](https://nodejs.org/api/packages.html#conditional-exports) they declare. Without it, Node follows the `import` condition to `build/esm/`, which doesn't exist until you build the package.

Save it as a script so you don't have to remember the flag:

```json title="package.json"
{
  "scripts": {
    "typescript:run": "node --conditions quilt:source",
    "typescript:watch": "node --watch --conditions quilt:source"
  }
}
```

```bash
pnpm typescript:run ./scripts/seed-database.ts
```

Node strips types by default from Node 22.18 and 23.6 onward.

> [!NOTE]
> Older Node versions also accept `--experimental-transform-types`, for TypeScript syntax that needs more than stripping, such as `enum`. The workspace template's `typescript:run` script includes this flag. Node 26 rejects it as an unknown option, so if you're on Node 26, remove it from the script.

### What type stripping can't do

Node deletes type annotations and runs what's left. It doesn't read your `tsconfig.json`. In practice:

- **Mark type-only imports with `type`.** Node can't tell that `import {Plugin} from 'rollup'` is only a type, so it looks for a runtime export and fails with `does not provide an export named 'Plugin'`. Write `import type {Plugin} from 'rollup'` or `import {type Plugin} from 'rollup'`. TypeScript's `verbatimModuleSyntax` option enforces this.
- **Avoid syntax that generates code**, like `enum`, `namespace`, and constructor parameter properties. TypeScript's `erasableSyntaxOnly` option flags them.
- **Include file extensions** in relative imports (`./utilities.ts`, not `./utilities`).
- **`paths` aliases don't work.** Node doesn't know about `~/context/*`. Use relative imports, or Node's [subpath imports](https://nodejs.org/api/packages.html#subpath-imports) (`#context/*`), in code you run directly.

### `quilt:source` and `node_modules`

> [!WARNING]
> Published `@quilted/*` packages include their `source/` directory, so `--conditions quilt:source` resolves them to TypeScript too. Node refuses to strip types from files inside `node_modules`, and fails with `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`.

The condition is meant for workspaces whose Quilt-style packages are linked from your own source tree, which is how the Quilt repo runs its scripts. If a script imports a Quilt package from the registry, run it without `--conditions quilt:source`, so Node uses the package's built JavaScript.

## Next steps

- [Develop with Vite](./vite.md)
- [Build with Rollup](./rollup.md)
- [Package builds](../projects/packages/builds.md), including TypeScript declarations for published packages
- [`@quilted/typescript` package](/packages/typescript)
