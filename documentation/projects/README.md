# Workspaces and projects

A Quilt repository is a **workspace** made up of one or more **projects** — apps, services, packages, and modules — each configured with a few small, standard config files instead of a framework-specific CLI.

## Workspaces

In Quilt, your repo is referred to as a **workspace**. A workspace can contain any number of **projects**: distinct codebases that are built and deployed separately. A workspace can be as small as a repo with a single app at its root, or as large as a monorepo with many apps, services, and packages.

Quilt doesn’t have its own workspace configuration format. It relies on the tools you already use:

- **[pnpm workspaces](https://pnpm.io/workspaces)** to define which directories contain projects. When `@quilted/create` sets up a monorepo, it writes a `pnpm-workspace.yaml` that includes a `packages/*` directory and the project you created.
- **A root `package.json`** with scripts that run across the whole workspace.
- **A root `tsconfig.json`** that lists every project as a [TypeScript project reference](https://www.typescriptlang.org/docs/handbook/project-references.html).

The workspace template’s `package.json` includes these scripts:

```json title="package.json"
{
  "scripts": {
    "build": "pnpm -r run build",
    "format": "prettier --write --cache .",
    "lint": "prettier --check --cache .",
    "test": "vitest",
    "type-check": "tsc --build --pretty"
  }
}
```

Some tools run once for the whole workspace, like [TypeScript](../features/type-checking.md) and [Prettier](../features/linting.md). Others run per project, like Vite and Rollup, which each project configures with its own `vite.config.js` and `rollup.config.js` files.

The root `tsconfig.json` extends the shared workspace configuration from [`@quilted/typescript`](/packages/typescript), and gains a reference each time you add a project:

```json title="tsconfig.json"
{
  "extends": "@quilted/typescript/tsconfig.workspace.json",
  "references": [{"path": "./app"}, {"path": "./packages/my-package"}]
}
```

## Creating projects

The easiest way to create a workspace or add a project to one is [`@quilted/create`](/packages/create):

```bash
pnpm create @quilted app
pnpm create @quilted server
pnpm create @quilted package
pnpm create @quilted module
```

If you run the command outside of an existing workspace, it creates a new one for you, optionally structured as a monorepo with room for more projects. If you run it inside a workspace, the new project is added to it: Quilt adds the project to your `pnpm-workspace.yaml` and to the `references` in your root `tsconfig.json`. See [getting started](../getting-started.md) for a walkthrough.

## Project types

Each project is a directory with its own `package.json`. What makes it a particular kind of Quilt project is the configuration it uses from [`@quilted/vite`](/packages/vite) and [`@quilted/rollup`](/packages/rollup):

| Project | Development (`vite.config.js`)                | Production build (`rollup.config.js`)           | TypeScript (`tsconfig.json`)                |
| ------- | --------------------------------------------- | ----------------------------------------------- | ------------------------------------------- |
| App     | `quiltApp()` from `@quilted/vite/app`         | `quiltApp()` from `@quilted/rollup/app`         | `@quilted/typescript/tsconfig.project.json` |
| Service | —                                             | `quiltServer()` from `@quilted/rollup/server`   | `@quilted/typescript/tsconfig.project.json` |
| Package | `quiltPackage()` from `@quilted/vite/package` | `quiltPackage()` from `@quilted/rollup/package` | `@quilted/typescript/tsconfig.package.json` |
| Module  | —                                             | `quiltModule()` from `@quilted/rollup`          | `@quilted/typescript/tsconfig.project.json` |

### Apps

An **app** is a project that people interact with directly, typically a server-rendered web application. Quilt’s focus is on building apps, so they get the most extensive support: a [development server](../features/developing/apps.md), [multi-target browser builds](./apps/browser.md), a [server build](./apps/server.md), and every Quilt feature, including [routing](../features/routing.md), [async loading](../features/async.md), [localization](../features/localization.md), and [workers](../features/workers.md).

```js title="app/rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp();
```

Read more in the [apps guide](./apps/README.md).

### Services

A **service** is backend code: an HTTP server, an API, or a function deployed to a serverless platform. Quilt services are [Hono](https://hono.dev) apps, bundled by Rollup into a single, fast-starting output that can target Node.js or other runtimes like [Cloudflare Workers](../deploy/cloudflare.md).

```ts title="service/server.ts"
import {Hono} from 'hono';

const app = new Hono();

app.get('/api', (c) => c.json({hello: 'world'}));

export default app;
```

Services are the lowest-priority project type in Quilt. Quilt is entirely focused on JavaScript, and backend services are often written in other languages — and that’s great! Quilt gives you a good option when you want to write a service in TypeScript. Read more in the [services guide](./services/README.md).

### Packages

A **package** is a library that is consumed by other projects in your workspace, or published for other developers to install. Quilt uses itself to build all of its own packages, so this support is pretty solid. Packages are tested with Vitest and built with Rollup into native ES modules, plus an “ESNext” build that Quilt apps and services can recompile for their own browser targets.

Within a workspace, other projects use a package’s source code directly, so private packages usually don’t need a build step at all. Read more in the [packages guide](./packages/README.md).

> [!NOTE]
> Packages can use components and hooks from any Quilt package. However, features that depend on build-time integrations, like [async modules](../features/async.md) and [workers](../features/workers.md), are processed by the app or service that bundles your package, not by the package build itself.

### Modules

A **module** is a standalone JavaScript file meant to run in a browser — for example, a script you embed on another site. `@quilted/create` scaffolds a module with a single entry file and a Rollup configuration using `quiltModule()`:

```js title="module/rollup.config.js"
import {quiltModule} from '@quilted/rollup';

export default quiltModule();
```

`quiltModule()` bundles and minifies the entry into `build/output`, transpiling it for the browsers in your `browserslist` configuration. The entry is read from the `exports` or `main` field of the module’s `package.json`, or from an `index`, `module`, `entry`, or `input` file in its root directory.
