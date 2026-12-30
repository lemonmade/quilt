# Development tools

The curated set of tools Quilt sets up for dependency management, development, type checking, builds, testing, formatting, and running scripts.

Quilt provides lightweight integrations with a number of development tools. These tools are installed as part of the [project templates](./getting-started.md) you can use to quickly get started with a package, app, or service.

Quilt should work well with any set of JavaScript tools, even if they aren’t mentioned in this document. Our goal is to provide an optional set of heavily curated tools that can get you started quickly, and that can support a project well into production. As your project gets more complicated, you will likely add other tools, or change the tools Quilt provides altogether. We’ll strive to pick a modern set of [small-but-mighty](./priorities.md#small-but-mighty) tools that pack a serious punch, but that are easily replaceable and evolvable alongside a project’s needs.

We picked one tool for each of a few common development tasks:

- [Dependency management](#dependency-management-with-pnpm)
- [Local development](#local-development-with-vite)
- [Type checking](#type-checking-with-typescript)
- [Building for production](#building-for-production-with-rollup)
- [Testing](#testing-with-vitest)
- [Formatting](#formatting-with-prettier)
- [Running scripts](#running-typescript-scripts-with-node)

## Dependency management with pnpm

Quilt’s templates and documentation use [pnpm](https://pnpm.io). It’s fast, saves disk space, and produces a strict `node_modules` layout that catches undeclared dependencies. Its [workspaces](https://pnpm.io/workspaces) feature is how Quilt defines a monorepo: a `pnpm-workspace.yaml` file lists the directories that contain projects. See [workspaces and projects](./projects/README.md) for details.

`@quilted/create` can also set up projects for npm or yarn.

## Local development with Vite

Apps and packages use [Vite](https://vite.dev) for local development. The `@quilted/vite` package provides Vite plugins (`quiltApp()` from `@quilted/vite/app`, and `quiltPackage()` from `@quilted/vite/package`) that add server-side rendering, hot reloading, and Quilt’s magic modules to the dev server. Each project configures it in a `vite.config.js` file. See the [Vite guide](./build-tools/vite.md) and [developing apps](./features/developing/apps.md).

## Type checking with TypeScript

Quilt is written in [TypeScript](https://www.typescriptlang.org), and its templates use TypeScript too. The `@quilted/typescript` package provides shared `tsconfig.json` files to extend, and workspaces use [project references](https://www.typescriptlang.org/docs/handbook/project-references.html) so that `tsc --build` type-checks every project. See the [TypeScript guide](./build-tools/typescript.md) and [type checking](./features/type-checking.md).

## Building for production with Rollup

Production builds use [Rollup](https://rollupjs.org). The `@quilted/rollup` package has a function for each kind of project (`quiltApp()` from `@quilted/rollup/app`, `quiltServer()` from `@quilted/rollup/server`, and `quiltPackage()` from `@quilted/rollup/package`) that returns ready-to-use Rollup options. Each project configures it in a `rollup.config.js` file. See the [Rollup guide](./build-tools/rollup.md).

## Testing with Vitest

Tests run with [Vitest](https://vitest.dev). Because Vitest runs through Vite, the same `vite.config.js` you use for development also configures your tests, so JSX, path aliases, and workspace packages work without extra setup. Quilt’s testing utilities, available from `@quilted/quilt/testing`, add helpers for rendering Preact components and making assertions about them. See the [Vitest guide](./build-tools/vitest.md).

## Formatting with Prettier

Quilt formats code with [Prettier](https://prettier.io). The workspace template includes `format` and `lint` scripts that run Prettier, and a Prettier configuration in its `package.json`. You can also share the same configuration from the [`@quilted/prettier`](/packages/prettier) package. See [linting and formatting](./features/linting.md).

## Running TypeScript scripts with Node

You can run TypeScript files directly with Node.js, without a separate tool like `tsx`. The workspace template includes two scripts for this:

```json title="package.json"
{
  "scripts": {
    "typescript:run": "node --experimental-transform-types --conditions quilt:source",
    "typescript:watch": "node --experimental-transform-types --watch --conditions quilt:source"
  }
}
```

Run a script with `pnpm typescript:run ./scripts/my-script.ts`. The `--conditions quilt:source` flag makes imports of workspace packages resolve to their TypeScript source, so you don’t need to build them first. See the [TypeScript guide](./build-tools/typescript.md) for more.
