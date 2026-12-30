# Developing packages

Quilt packages don’t need a development server: you work on them through tests, type-checking, and the apps and services in your workspace that consume their source code directly.

## Using packages from source

Quilt packages declare a `quilt:source` [export condition](https://nodejs.org/api/packages.html#conditional-exports) that points at their TypeScript source files. The package template created by [`@quilted/create`](/packages/create) sets this up for you:

```json title="package.json"
{
  "exports": {
    ".": {
      "types": "./build/typescript/index.d.ts",
      "quilt:source": "./source/index.ts",
      "quilt:esnext": "./build/esnext/index.esnext",
      "import": "./build/esm/index.mjs"
    }
  }
}
```

When an app, service, or another package in the same workspace depends on your package, Quilt’s Vite and Rollup plugins resolve the import straight to these source files. That means you can edit a package and immediately see the change in a running [app development server](./apps.md) — no build or watch step required.

> [!TIP]
> To run a TypeScript script against workspace source code yourself, pass the same condition to Node. The workspace template includes a `typescript:run` script that does this: `node --experimental-transform-types --conditions quilt:source`.

## Running tests

Packages are tested with [Vitest](https://vitest.dev). The package template includes a `vite.config.js` file that uses the `quiltPackage()` plugin from [`@quilted/vite`](/packages/vite):

```js title="vite.config.js"
import {defineConfig} from 'vite';
import {quiltPackage} from '@quilted/vite/package';

export default defineConfig({
  plugins: [quiltPackage()],
});
```

This plugin applies the same transformations used when the package is built: import aliases from your `tsconfig.json` `paths`, source resolution for other workspace packages, Preact as the JSX import source, and `.graphql` file support. It accepts these options:

| Option    | Description                                                                                                                   |
| --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `react`   | Controls JSX handling. Defaults to using Preact as the JSX import source; pass `'react'` to use React, or `false` to disable. |
| `graphql` | Whether to transform `.graphql` files. Defaults to `true`.                                                                    |

Tests live next to your source code. The package template includes one to start from:

```ts title="source/index.test.ts"
import {describe, it, expect} from 'vitest';

import {run} from './index.ts';

describe('run()', () => {
  it('returns something fun', () => {
    expect(run()).toContain('fun');
  });
});
```

Run the tests with Vitest, pointing it at the package’s configuration file:

```bash
pnpm vitest --config ./vite.config.js
```

In a monorepo, you’ll usually want a single `vitest` command at the root of your workspace that runs every project with its own configuration. Vitest supports this through the [`test.projects`](https://vitest.dev/guide/projects) option; Quilt’s own repository uses a root configuration like this one:

```js title="vitest.config.js"
import {defineConfig} from 'vitest/config';

export default defineConfig({
  test: {
    projects: ['packages/*/vite.config.{js,ts}'],
  },
});
```

## Type-checking

The package template’s `tsconfig.json` extends the shared package configuration from [`@quilted/typescript`](/packages/typescript), which type-checks the files in your `source` directory:

```json title="tsconfig.json"
{
  "extends": "@quilted/typescript/tsconfig.package.json",
  "references": []
}
```

Run `pnpm type-check` (which runs `tsc --build`) from the workspace root to check your package along with everything else in the workspace. See the [type-checking guide](../type-checking.md) for details.

## Building

You only need to build a package when you publish it. Packages created by `@quilted/create` include a `build` script that runs Rollup with the `quiltPackage()` configuration from [`@quilted/rollup`](/packages/rollup):

```bash
pnpm build
```

If you want to inspect build output while you work, Rollup’s own watch mode works with Quilt’s configuration:

```bash
pnpm rollup --config ./rollup.config.js --watch
```

The [package builds guide](../../projects/packages/builds.md) explains every output Quilt produces, and how to reference them from your `package.json`.
