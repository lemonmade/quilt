# Developing apps

Quilt apps use a [Vite](https://vite.dev) development server that renders your app on the server, hydrates it in the browser, and hot-reloads your changes as you work.

## Starting the development server

Every app template created by [`@quilted/create`](/packages/create) includes a `vite.config.js` file and a `develop` script in the app’s `package.json`:

```js title="vite.config.js"
import {defineConfig} from 'vite';
import {quiltApp} from '@quilted/vite/app';

export default defineConfig({
  plugins: [quiltApp()],
});
```

```json title="package.json"
{
  "scripts": {
    "develop": "vite --config ./vite.config.js"
  }
}
```

Run the script from your app’s directory to start the server:

```bash
pnpm develop
```

If your app lives in a monorepo, you can also run it from the workspace root with pnpm’s `--filter` flag (for example, `pnpm --filter ./app develop`). Vite prints the local URL for your app once the server is ready.

> [!NOTE]
> You need `vite` installed alongside [`@quilted/vite`](/packages/vite). The workspace template installs `vite`, `vitest`, `@quilted/vite`, and `@quilted/rollup` as development dependencies at the root of your repo.

## How requests are handled

The `quiltApp()` Vite plugin sets Vite’s [`appType`](https://vite.dev/config/shared-options.html#apptype) to `'custom'`, which means Vite doesn’t serve an `index.html` file for you. Instead, Quilt adds a middleware to the development server that handles any request Vite itself doesn’t serve (like source modules and assets):

1. Quilt finds your app’s server entry. This is the same file used for [production server builds](../../projects/apps/server.md): the `server` condition of your `package.json` `exports`, or a `server`, `service`, or `backend` file in the app’s root directory (with a `.ts`, `.tsx`, `.mjs`, `.js`, or `.jsx` extension).
2. The server entry is loaded through Vite’s SSR module loader, so it is transpiled just like the rest of your code.
3. The request is passed to the [Hono](https://hono.dev) app that the server entry exports as its default export.

This means the server code you write in `server.tsx` — custom API routes, response headers, [server rendering](../server-rendering.md) with `renderAppToHTMLResponse()` — runs in development exactly as it does in production. The basic app template’s server looks like this (trimmed down):

```tsx title="server.tsx"
import {Hono} from 'hono';
import {renderAppToHTMLResponse} from '@quilted/quilt/server';
import {BrowserAssets} from 'quilt:module/assets';

const app = new Hono();
const assets = new BrowserAssets();

app.get('*', async (c) => {
  const request = c.req.raw;
  const {App} = await import('./App.tsx');

  return renderAppToHTMLResponse(<App />, {request, assets});
});

export default app;
```

During development, the `quilt:module/assets` magic module returns a `BrowserAssets` object that points at your source browser entry (and Vite’s client script), instead of the hashed files produced by a production build.

If your app doesn’t have a server entry, Quilt generates a default one that server-renders your `App` component for every `GET` request. The `App` component is found by looking for an `App`, `app`, or `index` file in the app’s root directory, or you can point at it explicitly with the `app` option.

## Hot reloading

Quilt includes [`@prefresh/vite`](https://github.com/preactjs/prefresh) in its Vite plugin, so edits to your Preact components are applied in the browser without a full page reload, and without losing component state where possible.

Because the server entry is loaded through Vite’s module graph on every request, changes to server-side code are picked up on the next request without restarting the development server.

## Environment variables

Quilt exposes environment variables through the `quilt:module/env` magic module:

```tsx title="App.tsx"
import Env from 'quilt:module/env';

export function App() {
  return <div>Running in {Env.MODE} mode</div>;
}
```

In the development server, `Env.MODE` is `'development'` by default. Other environment variables are only available if you explicitly list them in the `env.inline` option. Quilt reads their values from the current process environment and from `.env` files (`.env`, `.env.local`, `.env.development`, and `.env.development.local`), searched for in the app directory, a `configuration` directory, and the same locations at the root of your workspace:

```js title="vite.config.js"
import {defineConfig} from 'vite';
import {quiltApp} from '@quilted/vite/app';

export default defineConfig({
  plugins: [
    quiltApp({
      env: {inline: ['API_ORIGIN']},
    }),
  ],
});
```

> [!WARNING]
> Inlined environment variables end up in the code sent to the browser. Only inline values that are safe for anyone to see.

You can also customize the environment for just the browser or just the server rendering code with the `browser.env` and `server.env` options, which accept the same shape as `env`.

## Configuring the Vite plugin

The `quiltApp()` function from `@quilted/vite/app` accepts the following options:

| Option           | Description                                                                                                                                                                |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `root`           | The root directory of your app. Defaults to the current working directory.                                                                                                 |
| `app`            | The module that exports your main `App` component, used when Quilt generates the browser or server entry for you.                                                          |
| `env`            | Environment variable options (`mode`, `inline`, `dotenv`, and more), or a mode string (`'development'` or `'production'`).                                                 |
| `browser.entry`  | A custom browser entry module, if you don’t want to rely on the default `browser` file or `package.json` detection.                                                        |
| `browser.module` | Options for the generated browser entry: `hydrate` (defaults to `true`; set to `false` to `render` instead) and `selector` (defaults to `'#app'`).                         |
| `browser.env`    | Environment variable options that only apply to browser code.                                                                                                              |
| `server.entry`   | A custom server entry module.                                                                                                                                              |
| `server.format`  | Set to `'custom'` to disable Quilt’s Hono-based development server middleware entirely. Defaults to `'hono'`.                                                              |
| `server.env`     | Environment variable options that only apply to server-side code.                                                                                                          |
| `react`          | Controls JSX handling. By default, Quilt uses Preact as the JSX import source and aliases `react` and `react-dom` to `preact/compat`. Pass `'react'` to use React instead. |
| `graphql`        | Whether to transform `.graphql` files. Defaults to `true`.                                                                                                                 |

The Vite plugin also handles a few things automatically, so they work the same as in your production build:

- **Import aliases** from the `paths` option in your `tsconfig.json`, like the `~/context/*` alias in the basic app template.
- **Monorepo packages**, which are resolved directly to their source files, so you don’t need to build other packages in your workspace before using them.
- **[Async modules](../async.md)** and **[web workers](../workers.md)**, including Quilt’s special import syntax for each.

## Running tests

The `quiltApp()` plugin also configures [Vitest](https://vitest.dev) to use the `jsdom` test environment, so the same `vite.config.js` file powers your app’s tests. App templates include a `test` script for this:

```json title="package.json"
{
  "scripts": {
    "test": "vitest --config ./vite.config.js"
  }
}
```

The `jsdom` package must be installed in your app for this environment to work; the basic, GraphQL, and tRPC app templates include it.

## Next steps

- Learn how the production [browser](../../projects/apps/browser.md) and [server](../../projects/apps/server.md) builds work.
- Read about [server rendering](../server-rendering.md) and managing the [HTML document](../html.md).
- Deploy your app to [Node.js](../../deploy/node.md), [Cloudflare](../../deploy/cloudflare.md), or [Fly.io](../../deploy/fly.md).
