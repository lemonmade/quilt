# `@quilted/typescript`

Shared `tsconfig.json` files for Quilt workspaces, with strict, modern defaults that keep type-checking fast with project references.

## Installation

```bash
# npm
npm install typescript @quilted/typescript --save-dev
# pnpm
pnpm add --save-dev typescript @quilted/typescript
# yarn
yarn add typescript @quilted/typescript --dev
```

Projects made with `pnpm create @quilted` already extend these configs. They use the `${configDir}` template variable, so they need TypeScript 5.5 or later.

## Usage

The package exports four configs for your `tsconfig.json` files to extend:

| Config                                        | Use it for              | Adds                                     |
| --------------------------------------------- | ----------------------- | ---------------------------------------- |
| `@quilted/typescript/tsconfig.json`           | The base for the others | Strict, modern defaults                  |
| `@quilted/typescript/tsconfig.package.json`   | Packages                | `rootDir` and `include` set to `source/` |
| `@quilted/typescript/tsconfig.project.json`   | Apps and services       | Nothing yet; choose your own `include`   |
| `@quilted/typescript/tsconfig.workspace.json` | The workspace root      | Nothing yet                              |

The base config uses `"moduleResolution": "bundler"`, allows importing files with their `.ts` and `.tsx` extensions, and turns on `strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, and `isolatedModules`. It is also `composite` and only emits declarations, written to `build/typescript/` inside each project. Vite and Rollup compile your code, so TypeScript never writes JavaScript.

At the workspace root, extend the workspace config and list each project as a reference:

```json
{
  "extends": "@quilted/typescript/tsconfig.workspace.json",
  "references": [{"path": "./app"}, {"path": "./packages/my-package"}]
}
```

In a package:

```json
{
  "extends": "@quilted/typescript/tsconfig.package.json",
  "references": []
}
```

In an app or service, set `jsxImportSource` so TypeScript checks JSX against Preact’s types:

```json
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

Then type-check the whole workspace with `tsc --build`.

## Learn more

- [TypeScript guide](../../documentation/build-tools/typescript.md)
- [Type checking](../../documentation/features/type-checking.md)
