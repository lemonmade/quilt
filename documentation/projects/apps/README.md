# Apps

Quilt’s main purpose is building **small-but-mighty** web applications: server-rendered Preact apps with fast, multi-target browser builds and a flexible Hono server.

## Creating an app

Create a new app with [`@quilted/create`](/packages/create), and pick one of the app templates when asked:

```bash
pnpm create @quilted app
```

| Template       | What you get                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------- |
| **Empty**      | A basic Preact app without any extra runtime dependencies.                                        |
| **The basics** | A Preact app with a minimal file structure, routing, HTML management, and a testing setup.        |
| **GraphQL**    | The basics, plus a type-safe [GraphQL](../../integrations/graphql.md) API for data fetching.      |
| **tRPC**       | The basics, plus a [tRPC](../../integrations/trpc.md) API, fetched using `@tanstack/react-query`. |

You can skip the prompt with the `--template` flag (`empty`, `basic`, `graphql`, or `trpc`).

## Anatomy of an app

The “basics” template creates these key files:

| File               | Purpose                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `App.tsx`          | The root `App` component, which sets up routing and app-wide context.                                              |
| `browser.tsx`      | The [browser entry](./browser.md#browser-entrypoint), which hydrates the server-rendered HTML.                     |
| `server.tsx`       | The [server entry](./server.md): a Hono app that server-renders `App` for every `GET` request.                     |
| `vite.config.js`   | Configures the [development server](../../features/developing/apps.md) with `quiltApp()` from `@quilted/vite/app`. |
| `rollup.config.js` | Configures the production build with `quiltApp()` from `@quilted/rollup/app`.                                      |
| `tsconfig.json`    | Extends `@quilted/typescript/tsconfig.project.json` and declares `~/` import aliases.                              |
| `package.json`     | Declares the `browser` and `server` entries in `exports`, scripts, and `browserslist` targets.                     |

The app’s `package.json` ties these together:

```json title="package.json"
{
  "exports": {
    "browser": "./browser.tsx",
    "server": "./server.tsx"
  },
  "scripts": {
    "build": "rollup --config ./rollup.config.js",
    "develop": "vite --config ./vite.config.js",
    "test": "vitest --config ./vite.config.js",
    "start": "node ./build/server/server.js"
  }
}
```

The browser entry creates a `BrowserApp` and hydrates it:

```tsx title="browser.tsx"
import './browser.css';

import {BrowserApp} from '@quilted/quilt/browser';

import {BrowserAppContext} from '~/context/browser.ts';
import {App} from './App.tsx';

const context = new BrowserAppContext();
const app = new BrowserApp(<App context={context} />, {context});

await app.hydrate();
```

None of these entry files are strictly required. If an app has no `browser` or `server` entry, Quilt generates one for you around your `App` component, which it finds by looking for an `App`, `app`, or `index` file in the project root.

## The app lifecycle

- **Develop** with `pnpm develop`, which starts a Vite server that runs your `server.tsx` and hot-reloads your components. See [developing apps](../../features/developing/apps.md).
- **Build** with `pnpm build`. Rollup writes browser assets to `build/assets` and the server to `build/server`. Quilt produces a separate set of browser assets for each [browser target](./browser.md#browser-targets) in your `browserslist` configuration.
- **Run** the built server with `pnpm start` (`node ./build/server/server.js`), or [deploy it](../../deploy/node.md) to Node.js, [Cloudflare](../../deploy/cloudflare.md), or [Fly.io](../../deploy/fly.md).

## Learn more

- [Browser builds](./browser.md) — assets, entries, and multi-browser targets.
- [Server builds](./server.md) — the app server and how to customize it.
- [Conventions](./conventions.md) — recommended directory structure and import aliases.
- [Server rendering](../../features/server-rendering.md) and [static rendering](../../features/static-rendering.md).
- [Routing](../../features/routing.md), [async loading](../../features/async.md), [HTML](../../features/html.md), [HTTP](../../features/http.md), and [localization](../../features/localization.md).
- [Styles](../../features/styles.md), [workers](../../features/workers.md), and [performance](../../features/performance.md).
