# Vite

Use `@quilted/vite` to develop Quilt apps and packages with Vite: you get server-side rendering, hot reloading, and Quilt's magic modules in the dev server.

Quilt uses [Vite](https://vite.dev) for local development and testing, and [Rollup](./rollup.md) for production builds. The `@quilted/vite` package turns Quilt's Rollup plugins into Vite plugins, so the code you write in development is the same code that ships.

## When to use it

- You are building a Quilt **app** and want a dev server that renders your app on the server, hydrates it in the browser, and hot reloads both.
- You are building a Quilt **package** and want Vite or [Vitest](./vitest.md) to understand Preact JSX, workspace packages, and `.graphql` files.

> [!NOTE] > `quiltApp()` from `@quilted/vite` is built for the Vite **dev server** and for Vitest. It doesn't produce a production build. Run `vite` in development and `rollup` for production, which is how the [app templates](../getting-started.md) are set up. If you want one tool to do both, see [Cloudflare's Vite plugin](./cloudflare-vite-plugin.md) for a setup where Vite also handles the build.

## Install

```bash
pnpm add --save-dev vite @quilted/vite
```

`@quilted/vite` supports Vite 5, 6, 7, and 8, and Vitest 1 through 4. Your app also needs `@quilted/quilt`, `preact`, and `hono`, which the app templates already include.

## Apps

Add `quiltApp()` to your Vite config. It is async, which Vite supports: you can put the promise straight into `plugins`.

```js title="vite.config.js"
import {defineConfig} from 'vite';
import {quiltApp} from '@quilted/vite/app';

export default defineConfig({
  plugins: [quiltApp()],
});
```

Then add a `develop` script and run it:

```json title="package.json"
{
  "scripts": {
    "develop": "vite --config ./vite.config.js"
  }
}
```

```bash
pnpm develop
```

### What the dev server does

`quiltApp()` sets Vite's [`appType`](https://vite.dev/config/shared-options#apptype) to `'custom'`, so Vite doesn't look for an `index.html`. Every request that isn't for a module or a static file goes to your app's server:

1. Quilt finds your server entry: the `server` condition of your `package.json` `exports`, or a file named `server`, `service`, or `backend` (with a `.ts`, `.tsx`, `.mjs`, `.js`, or `.jsx` extension).
2. It loads that file with Vite's SSR module loader and passes the request to the [Hono](https://hono.dev) app it exports by default.
3. Your server calls `renderAppToHTMLResponse()`, which renders the HTML document and its `<script>` tags. In development, the scripts point at your browser entry's source file and at `/@vite/client`.
4. The browser loads your entry from Vite and hydrates the page. Component edits hot reload through [Prefresh](https://github.com/preactjs/prefresh).

A typical app has three files. These come from the empty app template that `pnpm create @quilted app` offers:

```tsx title="App.tsx"
export function App() {
  return <div>Hello world!</div>;
}

export default App;
```

```tsx title="browser.tsx"
import {hydrate} from 'preact';

import {App} from './App.tsx';

const element = document.querySelector('#app')!;

hydrate(<App />, element);
```

```tsx title="server.tsx"
import {Hono} from 'hono';
import {renderAppToHTMLResponse} from '@quilted/quilt/server';
import {BrowserAssets} from 'quilt:module/assets';

import {App} from './App.tsx';

const app = new Hono();
const assets = new BrowserAssets();

app.get('*', async (c) => {
  const request = c.req.raw;

  const response = await renderAppToHTMLResponse(<App />, {
    request,
    assets,
  });

  return response;
});

export default app;
```

The `browser.tsx` and `server.tsx` files are optional:

- Without a browser entry, Quilt generates one that hydrates your `App` component into `#app`.
- Without a server entry, Quilt generates a Hono server that renders your `App` component for every `GET` request.

Quilt finds your `App` component in a file named `App`, `app`, or `index` at the root of your project, unless you pass the `app` option.

### Magic modules

`quiltApp()` provides Quilt's "magic modules", virtual modules that Quilt generates for you. The same modules exist in the Rollup build, so imports from them work in both places.

| Module                | What it gives you                                                                                  |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| `quilt:module/assets` | A `BrowserAssets` class that tells `renderAppToHTMLResponse()` which scripts and styles to include |
| `quilt:module/env`    | An `Env` object with your environment variables                                                    |
| `quilt:module/app`    | Your `App` component                                                                               |
| `quilt:module/entry`  | The generated browser entry, used when you don't have a `browser.tsx`                              |
| `quilt:module/hono`   | Your server's Hono app (or the generated one)                                                      |

TypeScript types for these modules ship with `@quilted/quilt`. See the [TypeScript guide](./typescript.md#magic-module-types).

### Options

All options are optional.

```js title="vite.config.js"
import {defineConfig} from 'vite';
import {quiltApp} from '@quilted/vite/app';

export default defineConfig({
  plugins: [
    quiltApp({
      // The directory containing your app. Defaults to the current directory.
      root: new URL('.', import.meta.url),

      // Your main `App` component.
      app: './App.tsx',

      browser: {
        // Your browser entry.
        entry: './browser.tsx',
        // Customizes the generated browser entry (when you have no `browser.tsx`).
        module: {hydrate: true, selector: '#app'},
      },

      server: {
        // Your server entry.
        entry: './server.tsx',
      },

      // Set to `false` to skip the `.graphql` file transform.
      graphql: true,

      // `'preact'` (default) aliases React to Preact. `'react'` uses real React's JSX runtime.
      // `false` leaves JSX configuration to you.
      react: true,
    }),
  ],
});
```

There are a few more:

- `env` sets the mode and other options for `quilt:module/env`. `browser.env` and `server.env` override it for one side only.
- `browser.entries` declares extra browser entries, as described in [browser builds](../projects/apps/browser.md).
- `server.format: 'custom'` turns off Quilt's dev server middleware. Use it when your server entry isn't a Hono app, or when another plugin handles requests.

### What else `quiltApp()` configures

The plugin list `quiltApp()` returns includes:

- **Preact.** JSX compiles with `preact` as the import source. `react`, `react-dom`, and `react/jsx-runtime` are aliased to `preact/compat`, and Preact is deduplicated and pre-bundled. This works with both esbuild (Vite 5–7) and Oxc (Vite 8).
- **Hot reloading** with `@prefresh/vite`.
- **Async modules and workers.** A Babel pass handles `AsyncComponent.from()` and Quilt's web worker helpers, so [async loading](../features/async.md) and [workers](../features/workers.md) work in development.
- **Path aliases** from `compilerOptions.paths` in your `tsconfig.json`, such as the `~/context/*` alias in the app templates.
- **Workspace package aliases**, which point imports of other packages in your monorepo at their source files (see [below](#how-quilt-resolves-workspace-packages)).
- **GraphQL.** Imports of `.graphql` and `.gql` files become GraphQL documents.
- **Vitest defaults**, such as the `jsdom` test environment. See the [Vitest guide](./vitest.md).

## Packages

For a package, use `quiltPackage()`. It sets up Preact JSX, tsconfig path aliases, workspace package aliases, and the GraphQL transform. It doesn't add a dev server, since packages don't have one.

```js title="vite.config.js"
import {defineConfig} from 'vite';
import {quiltPackage} from '@quilted/vite/package';

export default defineConfig({
  plugins: [quiltPackage()],
});
```

`quiltPackage()` accepts `react` and `graphql`, which work the same as they do for apps. Packages mostly use this config for [testing with Vitest](./vitest.md). For production builds, see [package builds](../projects/packages/builds.md).

## How Quilt resolves workspace packages

Quilt packages publish a `quilt:source` [export condition](https://nodejs.org/api/packages.html#conditional-exports) that points at their TypeScript source:

```json title="packages/my-package/package.json"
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

`@quilted/vite` doesn't add `quilt:source` to Vite's resolve conditions. Instead, it reads your project's `dependencies` and `devDependencies` and finds the ones that are linked from your workspace rather than installed from the registry. It does the same for their dependencies, and aliases each of their entries to the source file. A package's source file is the first of these that its `exports` declare: `source`, `quilt:source`, or `quilt:esnext`.

This means:

- **Workspace packages need no build step in development.** Vite loads their source directly, so changes show up immediately.
- **Packages from the registry resolve normally**, to their built `import` files.
- A workspace package must be listed in your project's `package.json` for the alias to apply.

> [!WARNING]
> Be careful about adding `quilt:source` to `resolve.conditions` yourself. Published `@quilted/*` packages include their `source/` directory too, so the condition would also send Vite to the TypeScript source of packages in `node_modules`. Node refuses to run TypeScript from `node_modules`, so code that Vite hands off to Node, like externalized dependencies during SSR and in Vitest, fails with `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`. Quilt's aliases only apply to workspace packages, which is why they're the default.

If you do need the condition, for example to resolve a package that isn't listed in your `package.json`, note that `resolve.conditions` replaces Vite's defaults and only applies to the browser. Spread the defaults back in, and set the SSR conditions too:

```js title="vite.config.js"
import {
  defineConfig,
  defaultClientConditions,
  defaultServerConditions,
} from 'vite';
import {quiltApp} from '@quilted/vite/app';

export default defineConfig({
  plugins: [quiltApp()],
  resolve: {conditions: ['quilt:source', ...defaultClientConditions]},
  ssr: {resolve: {conditions: ['quilt:source', ...defaultServerConditions]}},
});
```

## Gotchas

- **`vite build` doesn't build your app.** `quiltApp()` clears Vite's build input. Build with [`@quilted/rollup`](./rollup.md), which knows how to make multiple browser builds, asset manifests, and a server.
- **Development assets look different.** In development, assets come straight from source, so you won't see production file names or CSS `<link>` tags. CSS is injected by Vite's client after the page loads, so a brief flash of unstyled content in development is normal.
- **Non-Hono servers.** The dev server middleware expects your server entry's default export to be a Hono app. For anything else, set `server: {format: 'custom'}` and handle requests yourself.
- **Vite 8 warnings.** Quilt sets JSX options for both esbuild and Oxc, so it works across Vite versions. Vite 8 may warn that the `esbuild` option is deprecated; you can ignore it.

## Next steps

- [Build for production with Rollup](./rollup.md)
- [Test with Vitest](./vitest.md)
- [Run on Cloudflare Workers with Cloudflare's Vite plugin](./cloudflare-vite-plugin.md)
- [Server-side rendering](../features/server-rendering.md)
- [`@quilted/vite` package](/packages/vite)
