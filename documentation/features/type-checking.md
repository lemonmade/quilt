# Type checking

Quilt type-checks your whole workspace with a single `tsc --build` command, using shared TypeScript configuration and project references.

## How it works

Quilt’s build tools strip TypeScript types without checking them: Vite does this during development, and Babel (or esbuild, if you turn Babel off) does it in Rollup production builds. This keeps builds fast, but it means type errors never block a build. Type checking is a separate step that you run yourself, or in CI.

New workspaces created with [`@quilted/create`](../getting-started.md) include a `type-check` script in the root `package.json`:

```json title="package.json"
{
  "scripts": {
    "type-check": "tsc --build --pretty"
  }
}
```

Run it from the root of your repository:

```bash
pnpm type-check
```

`tsc --build` follows the [project references](https://www.typescriptlang.org/docs/handbook/project-references.html) in your root `tsconfig.json`, checks each project in dependency order, and caches results so that only projects that changed (or depend on something that changed) get rechecked.

## Configuring TypeScript

The [`@quilted/typescript`](/packages/typescript) package provides shared `tsconfig` files for each part of a Quilt workspace:

| File                                          | Use it for                                                              |
| --------------------------------------------- | ----------------------------------------------------------------------- |
| `@quilted/typescript/tsconfig.workspace.json` | The root `tsconfig.json` of your workspace                              |
| `@quilted/typescript/tsconfig.project.json`   | Apps, services, and modules                                             |
| `@quilted/typescript/tsconfig.package.json`   | Packages, which keep their code in `source/` and emit type declarations |

All three extend a common base with strict defaults, including `strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, `isolatedModules`, and `moduleResolution: "bundler"`. They also enable `allowImportingTsExtensions`, which is why Quilt code imports files with their real extension (`import {App} from './App.tsx'`).

The base configuration is set up for project references: it turns on `composite`, emits only declaration files (`emitDeclarationOnly`), and writes them to `build/typescript` inside each project. Test files (`*.test.ts` and `*.test.tsx`) are excluded by default.

### The workspace `tsconfig.json`

The root configuration doesn’t contain any code of its own; it just points at every project in the workspace:

```json title="tsconfig.json"
{
  "extends": "@quilted/typescript/tsconfig.workspace.json",
  "references": [{"path": "./app"}, {"path": "./packages/my-package"}]
}
```

When you add a project with `@quilted/create`, it adds the new project to this `references` list for you.

### App, service, and module projects

Apps get a configuration like this one, from the basic app template:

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

`jsxImportSource: "preact"` tells TypeScript that JSX in this project is rendered by [Preact](../technology/preact.md).

> [!TIP]
> Quilt’s Vite and Rollup plugins read the `paths` in your project’s `tsconfig.json` and turn them into import aliases, so `~/context/*` works at build time without any extra configuration. See [app conventions](../projects/apps/conventions.md) for the aliases Quilt recommends.

### Package projects

Packages keep their code in a `source/` directory, so the package configuration sets `rootDir` and `include` to that folder:

```json title="packages/my-package/tsconfig.json"
{
  "extends": "@quilted/typescript/tsconfig.package.json",
  "references": []
}
```

The declarations TypeScript emits to `build/typescript` are what you point the `types` condition of your `package.json` `exports` at. The [package builds guide](../projects/packages/builds.md#typescript-declarations-build) covers this in detail.

### Referencing other projects

When one project in your workspace imports another, add the dependency to the importing project’s `tsconfig.json`:

```json title="app/tsconfig.json"
{
  "extends": "@quilted/typescript/tsconfig.project.json",
  "references": [{"path": "../packages/my-package"}]
}
```

Without this reference, `tsc --build` may check the app before the package’s declarations exist.

## Types for Quilt’s build-time modules

Quilt’s builds provide a few “magic” modules that don’t exist on disk, like `quilt:module/env` and `quilt:module/assets`, and they let you import non-JavaScript files such as `*.module.css` and images. Type declarations for all of these come along automatically when you import from `@quilted/quilt`, `@quilted/quilt/browser`, or `@quilted/quilt/server`. If a file uses one of them without importing any of those entries, add a side-effect import of `@quilted/quilt/modules`:

```ts title="globals.d.ts"
import '@quilted/quilt/modules';
```

`quilt:module/env` is typed with the `EnvironmentVariables` interface from `@quilted/quilt/env`, which only declares `MODE` out of the box. If you inline your own variables, you can describe them with interface merging:

```ts title="env.d.ts"
declare module '@quilted/quilt/env' {
  interface EnvironmentVariables {
    BUILDER: string;
  }
}

export {};
```

## Type-safe GraphQL

If you use GraphQL, Quilt can generate TypeScript types for your `.graphql` operations and schema, so that the data you query is fully typed. Those generated files need to exist before you type-check. See [Using GraphQL](../integrations/graphql.md) for setup.

## Running in CI

Choosing the **GitHub** extra when you create a workspace (or passing `--extras github`) adds a CI workflow with a type-check job that runs `pnpm run type-check`. Because types aren’t checked during builds, this job is what catches type errors before they ship.
