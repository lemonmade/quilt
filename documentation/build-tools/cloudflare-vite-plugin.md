# Cloudflare's Vite plugin

Run a server-rendered Quilt app on Cloudflare Workers, using Cloudflare's Vite plugin for both development and production builds.

[`@cloudflare/vite-plugin`](https://developers.cloudflare.com/workers/vite-plugin/) runs your Worker inside `workerd`, the real Workers runtime, during `vite dev`, and builds it with `vite build`. Pair it with a [Hono](https://hono.dev) server and Quilt's `renderAppToHTMLResponse()`, and you get one Vite config that renders Preact on the server, hydrates in the browser, and deploys with `wrangler deploy`. Your Worker can use bindings like KV, D1, and R2 the whole time.

## When to use it

Pick this setup when:

- You deploy to Cloudflare Workers and want development to match production closely, bindings included.
- You want Vite to make your production build too, rather than [Rollup](./rollup.md).

If you're happy with Quilt's Rollup build, the [`@quilted/cloudflare`](#how-this-relates-to-quiltedcloudflare) integration is the simpler option. It adapts Quilt's normal app build for Workers, with no Vite plugins to write.

> [!NOTE]
> This guide doesn't use [`quiltApp()` from `@quilted/vite`](./vite.md). That plugin runs its own Node dev server and assumes Rollup builds for production. When Cloudflare's plugin owns both the dev server and the build, you need two small plugins instead, covered below.

## Install

```bash
pnpm add @quilted/quilt preact hono
pnpm add --save-dev vite @cloudflare/vite-plugin @preact/preset-vite wrangler
```

[`@preact/preset-vite`](https://github.com/preactjs/preset-vite) handles JSX, the React-to-Preact aliases, and hot reloading.

## Project layout

```
my-app/
├── App.tsx          # Your app, rendered on both sides
├── browser.tsx      # Hydrates the app in the browser
├── server.tsx       # The Worker: a Hono app that renders the app
├── vite/
│   └── quilt.ts     # Two small Vite plugins for Quilt
├── vite.config.ts
├── wrangler.jsonc
└── package.json
```

## Configure Wrangler

Point `main` at your server entry. Cloudflare's plugin builds it for you, so `main` is a source file, not build output.

```jsonc title="wrangler.jsonc"
{
  "name": "my-quilt-app",
  "main": "./server.tsx",
  "compatibility_date": "2026-12-01",
}
```

You don't need an `assets` section. The plugin uploads your browser build as [static assets](https://developers.cloudflare.com/workers/static-assets/) automatically.

## Add the Quilt plugins

Copy this file into your project. It contains two plugins:

- `quiltWorkerConditions()` stops the Worker from resolving browser-only stubs of Quilt's server APIs. [The gotcha section](#the-browser-condition-gotcha) explains why you need it.
- `quiltBrowserAssets()` implements the `quilt:module/assets` magic module. This is how `renderAppToHTMLResponse()` knows which `<script>` and `<link>` tags to render. It points at Vite's dev server in development and reads Vite's build manifest in production.

```ts title="vite/quilt.ts"
import * as fs from 'node:fs';
import * as path from 'node:path';

import type {Plugin, Manifest} from 'vite';
import type {
  AssetBuildAsset,
  AssetBuildManifest,
  AssetBuildModuleEntry,
} from '@quilted/quilt/server';

const ASSETS_MODULE = 'quilt:module/assets';
const RESOLVED_ASSETS_MODULE = '\0quilt:module/assets.js';
const MANIFEST_PLACEHOLDER = '__QUILT_BROWSER_ASSET_MANIFEST__';

/**
 * The Cloudflare Vite plugin resolves the Worker with the `browser` export
 * condition. Quilt uses that condition to swap `@quilted/quilt/server` for
 * no-op stubs in browser bundles, so it must be removed for the Worker.
 */
export function quiltWorkerConditions(): Plugin {
  return {
    name: 'quilt/worker-conditions',
    configEnvironment(name, config) {
      if (name === 'client') return;

      // Mutate in place: returning a partial config would be *merged*, and
      // Vite concatenates arrays when merging, which would add `browser` back.
      config.resolve ??= {};
      config.resolve.conditions = (config.resolve.conditions ?? []).filter(
        (condition) => condition !== 'browser',
      );
    },
  };
}

/**
 * Implements the `quilt:module/assets` magic module, which tells
 * `renderAppToHTMLResponse()` which `<script>` and `<link>` tags to render.
 */
export function quiltBrowserAssets({
  entry = '/browser.tsx',
}: {entry?: string} = {}): Plugin {
  let command: 'build' | 'serve' = 'serve';
  let workerOutputDirectories: string[] = [];

  return {
    name: 'quilt/browser-assets',
    enforce: 'pre',
    configResolved(config) {
      command = config.command;

      // Each environment gets its own copy of this plugin, so we find the
      // Worker output directories from the resolved config.
      workerOutputDirectories = Object.entries(config.environments)
        .filter(([name]) => name !== 'client')
        .map(([, environment]) =>
          path.resolve(config.root, environment.build.outDir),
        );
    },
    resolveId(id) {
      return id === ASSETS_MODULE ? RESOLVED_ASSETS_MODULE : null;
    },
    load(id) {
      if (id !== RESOLVED_ASSETS_MODULE) return null;

      if (command === 'serve') {
        // In development, Vite serves the browser entry from source, and
        // injects CSS itself.
        return `
          export class BrowserAssets {
            entry() {
              return {
                script: {
                  asset: {source: ${JSON.stringify(entry)}, attributes: {type: 'module'}},
                  syncDependencies: [{source: '/@vite/client', attributes: {type: 'module'}}],
                  asyncDependencies: [],
                },
                style: undefined,
              };
            }

            modules() {
              return [];
            }
          }
        `;
      }

      // In production, the Worker is built *before* the browser assets, so
      // we leave a placeholder that is replaced once the client build is done.
      return `
        import {BrowserAssetsFromManifests} from '@quilted/quilt/server';

        const manifest = ${JSON.stringify(MANIFEST_PLACEHOLDER)};

        export class BrowserAssets extends BrowserAssetsFromManifests {
          constructor() {
            super([manifest]);
          }
        }
      `;
    },
    writeBundle(_options, bundle) {
      if (this.environment.name !== 'client') return;

      const viteManifestAsset = bundle['.vite/manifest.json'];

      if (viteManifestAsset?.type !== 'asset') {
        this.error(
          'Could not find the Vite manifest. Set `build.manifest: true` for the client environment.',
        );
      }

      const viteManifest: Manifest = JSON.parse(
        String(viteManifestAsset.source),
      );

      const quiltManifest = JSON.stringify(
        createQuiltManifest(viteManifest, {base: this.environment.config.base}),
      );

      for (const directory of workerOutputDirectories) {
        for (const file of javascriptFiles(directory)) {
          const content = fs.readFileSync(file, 'utf8');
          if (!content.includes(MANIFEST_PLACEHOLDER)) continue;

          fs.writeFileSync(
            file,
            content.replace(
              new RegExp(`(["'\`])${MANIFEST_PLACEHOLDER}\\1`),
              () => quiltManifest,
            ),
          );
        }
      }
    },
  };
}

const STYLE = 1;
const SCRIPT = 2;

/**
 * Converts Vite’s build manifest into the format Quilt’s
 * `BrowserAssetsFromManifests` expects.
 */
function createQuiltManifest(
  viteManifest: Manifest,
  {base}: {base: string},
): AssetBuildManifest {
  const assets: AssetBuildAsset[] = [];
  const assetIndexes = new Map<string, number>();

  function assetIndex(type: typeof STYLE | typeof SCRIPT, file: string) {
    const key = `${type}:${file}`;
    let index = assetIndexes.get(key);

    if (index == null) {
      index = assets.length;
      assets.push([type, file]);
      assetIndexes.set(key, index);
    }

    return index;
  }

  // Vite lists only a chunk’s direct imports; Quilt wants every chunk that
  // must load before this one, so we walk the import graph.
  function syncDependencies(key: string, seen = new Set([key])) {
    const scripts: number[] = [];
    const styles: number[] = [];

    for (const imported of viteManifest[key]?.imports ?? []) {
      if (seen.has(imported)) continue;
      seen.add(imported);

      const chunk = viteManifest[imported];
      if (chunk == null) continue;

      scripts.push(assetIndex(SCRIPT, chunk.file));
      for (const css of chunk.css ?? []) styles.push(assetIndex(STYLE, css));

      const transitive = syncDependencies(imported, seen);
      scripts.push(...transitive.scripts);
      styles.push(...transitive.styles);
    }

    return {scripts, styles};
  }

  const modules: Record<string, AssetBuildModuleEntry> = {};
  let entry: string | undefined;

  for (const [key, chunk] of Object.entries(viteManifest)) {
    if (chunk.isEntry) entry ??= key;

    const module: AssetBuildModuleEntry = [];

    if (!chunk.file.endsWith('.css')) {
      module[0] = assetIndex(SCRIPT, chunk.file);
    }

    const [ownStyle, ...additionalStyles] = chunk.css ?? [];
    if (ownStyle) module[1] = assetIndex(STYLE, ownStyle);

    const sync = syncDependencies(key);
    const styleSync = [
      ...sync.styles,
      ...additionalStyles.map((css) => assetIndex(STYLE, css)),
    ];

    if (sync.scripts.length > 0) module[2] = [...new Set(sync.scripts)];
    if (styleSync.length > 0) module[3] = [...new Set(styleSync)];

    modules[key] = module;
  }

  if (entry == null) {
    throw new Error('The Vite manifest does not contain an entry chunk.');
  }

  return {
    base,
    attributes: {[SCRIPT]: {type: 'module'}},
    entries: {'.': entry},
    modules,
    assets,
  };
}

function javascriptFiles(directory: string): string[] {
  if (!fs.existsSync(directory)) return [];

  return fs
    .readdirSync(directory, {recursive: true, encoding: 'utf8'})
    .filter((file) => /\.m?js$/.test(file))
    .map((file) => path.join(directory, file));
}
```

### Why the placeholder?

Cloudflare's plugin builds your Worker first, then your browser assets. The Worker needs to know the hashed names of those assets, but they don't exist yet when it's built. So the production `BrowserAssets` module starts out holding a placeholder string. After the browser build writes its manifest, `quiltBrowserAssets()` converts the manifest to [Quilt's asset manifest format](/packages/assets) and writes it into the Worker's output in place of the placeholder.

The converted manifest is plain JSON, so it is also a valid JavaScript expression and can replace the quoted placeholder directly. No escaping is needed.

## Configure Vite

```ts title="vite.config.ts"
import {defineConfig} from 'vite';
import {cloudflare} from '@cloudflare/vite-plugin';
import preact from '@preact/preset-vite';

import {quiltBrowserAssets, quiltWorkerConditions} from './vite/quilt.ts';

export default defineConfig({
  plugins: [
    cloudflare(),
    quiltWorkerConditions(),
    preact(),
    quiltBrowserAssets(),
  ],
  environments: {
    client: {
      build: {
        // `quiltBrowserAssets()` reads this manifest to find the hashed
        // file names for each entry and its dependencies.
        manifest: true,
        rollupOptions: {input: './browser.tsx'},
      },
    },
  },
});
```

Your app doesn't have an `index.html`, so the browser entry has to be set explicitly with `rollupOptions.input`. If you rename `browser.tsx`, update both this input and the `entry` option of `quiltBrowserAssets()`, which uses the dev server path (for example, `quiltBrowserAssets({entry: '/client.tsx'})`).

## Write the app

`App.tsx` is a normal Quilt component. It renders on the server and in the browser:

```tsx title="App.tsx"
import {useState} from 'preact/hooks';
import {Title} from '@quilted/quilt/browser';

import './App.css';

export function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <Title>Hello from Workers</Title>
      <h1>Hello from Cloudflare Workers!</h1>
      <button onClick={() => setCount((count) => count + 1)}>
        Clicked {count} times
      </button>
    </main>
  );
}
```

`browser.tsx` hydrates the server-rendered HTML. Quilt renders your app into an element with the ID `app`:

```tsx title="browser.tsx"
import {hydrate} from 'preact';

import {App} from './App.tsx';

hydrate(<App />, document.querySelector('#app')!);
```

`server.tsx` is your Worker. Hono's `app` object has a `fetch()` method, so exporting it by default is all Workers needs. Register API routes first and the catch-all render route last:

```tsx title="server.tsx"
import {Hono} from 'hono';
import {renderAppToHTMLResponse} from '@quilted/quilt/server';
import {BrowserAssets} from 'quilt:module/assets';

import {App} from './App.tsx';

interface Env {
  // Your bindings, for example:
  // MY_KV: KVNamespace;
}

const app = new Hono<{Bindings: Env}>();

// Create this once per isolate. The manifest is baked into the bundle, so
// there's no per-request work to repeat.
const assets = new BrowserAssets();

app.get('/api/ping', (c) => c.json({pong: true}));

app.get('*', async (c) => {
  return renderAppToHTMLResponse(<App />, {request: c.req.raw, assets});
});

export default app;
```

Requests for your built assets never reach this code: Workers serves files from your browser build before it runs your Worker.

To use bindings while rendering, read them from `c.env` in the handler and pass what your components need as props or [context](../features/server-rendering.md).

## Develop, build, and deploy

```json title="package.json"
{
  "type": "module",
  "sideEffects": ["*.css", "browser.tsx"],
  "scripts": {
    "dev": "vite dev",
    "build": "vite build",
    "preview": "vite preview",
    "deploy": "vite build && wrangler deploy"
  }
}
```

- `pnpm dev` runs your Worker in `workerd`, with your bindings simulated locally. Vite serves `browser.tsx` from source and hot reloads components.
- `pnpm build` writes the Worker to `dist/<worker-name>/` and the browser assets to `dist/client/`. The plugin also writes a Wrangler config for the output.
- `pnpm preview` runs the production build locally in `workerd`.
- `pnpm deploy` builds and deploys. `wrangler deploy` picks up the config the build wrote, so you don't need to pass any paths.

In production, the rendered HTML references your hashed assets:

```html
<script type="module" src="/assets/browser-HehWIB-0.js" async></script>
<link
  rel="stylesheet"
  type="text/css"
  href="/assets/browser-BaNwpQDn.css"
  blocking="render"
/>
```

## The `browser` condition gotcha

The Workers runtime is closer to a browser than to Node, so Cloudflare's plugin resolves your Worker's imports with these [export conditions](https://nodejs.org/api/packages.html#conditional-exports):

```js
['workerd', 'worker', 'module', 'browser'];
```

The last one is a problem for Quilt. `@quilted/quilt/server` publishes a `browser` condition on purpose: it points at stubs, so that components can import server APIs like `useCacheControl()` or `useResponseStatus()` and still bundle for the browser. In the stubs, `renderAppToHTMLResponse()` is an async no-op and the response hooks do nothing.

Without `quiltWorkerConditions()`, your **Worker** gets those stubs too. `renderAppToHTMLResponse()` returns `undefined`, so Hono replies with its default `404 Not Found`, or an empty response. Nothing throws, and the build succeeds, so this is easy to miss. If server rendering mysteriously returns nothing on Workers, check this first.

`quiltWorkerConditions()` removes `browser` from every environment except `client`, so the browser bundle keeps the stubs and the Worker gets the real implementation.

> [!WARNING]
> The plugin edits `config.resolve.conditions` in place rather than returning a new config. Vite concatenates arrays when it merges configs, so returning a filtered list from `configEnvironment()` would merge it with the original and add `browser` back.

## Tips

### Cache hashed assets forever

Workers static assets are served with `Cache-Control: public, max-age=0, must-revalidate` by default. Vite hashes the files in `assets/`, so you can cache them forever. Add a [`_headers` file](https://developers.cloudflare.com/workers/static-assets/headers/) to Vite's `public/` directory, which Vite copies into the browser build:

```txt title="public/_headers"
/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

### Serve assets from a different path or origin

If you change Vite's [`base`](https://vite.dev/config/shared-options#base), for example to load assets from a CDN, the manifest picks up the new value automatically, because `quiltBrowserAssets()` reads `base` from the client environment. Use the same `base` for every environment. Vite's preload helper builds URLs from `base` too, and if it disagrees with the URLs in the server-rendered tags, the browser downloads some files twice.

### Use Quilt's other magic modules and transforms

Quilt's Rollup plugins also work as Vite plugins, so you can add them as you need them:

- `graphql()` from `@quilted/rollup/features/graphql` lets you import `.graphql` files.
- `magicModuleEnv()` from `@quilted/rollup/features/env` provides `quilt:module/env`. On Workers, you'll usually read configuration from `c.env` instead.

```ts title="vite.config.ts"
import {graphql} from '@quilted/rollup/features/graphql';

export default defineConfig({
  plugins: [
    cloudflare(),
    quiltWorkerConditions(),
    preact(),
    quiltBrowserAssets(),
    graphql(),
  ],
  // ...
});
```

### Async components

`AsyncComponent` code splitting works in the browser as usual. To have the server preload the chunks a page renders, the module IDs Quilt assigns to async modules must match the keys in Vite's manifest, which are file paths relative to your project root. This setup doesn't configure that, so async chunks load after hydration rather than being preloaded in the HTML.

## How this relates to `@quilted/cloudflare`

[`@quilted/cloudflare`](/packages/cloudflare) is the **Rollup** route to Workers. Its `@quilted/cloudflare/craft` entry exports two runtimes for [`@quilted/rollup`](./rollup.md):

- `cloudflareWorkersApp()` for apps. It builds your server for Workers, writes browser assets to `build/public/assets/`, and adds a `_headers` file that caches them forever.
- `cloudflareWorkers()` for [services](../projects/services/README.md).

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';
import {cloudflareWorkersApp} from '@quilted/cloudflare/craft';

export default quiltApp({
  runtime: cloudflareWorkersApp(),
});
```

```jsonc title="wrangler.jsonc"
{
  "name": "my-quilt-app",
  "main": "./build/server/server.js",
  "compatibility_date": "2026-12-01",
  "assets": {"directory": "./build/public"},
}
```

Both runtimes resolve your server with the `worker` and `workerd` conditions, not `browser`, so the gotcha above doesn't apply to them. Development still uses [`@quilted/vite`](./vite.md), which runs your server in Node rather than `workerd`.

|                  | Cloudflare's Vite plugin       | `@quilted/cloudflare` with Rollup              |
| ---------------- | ------------------------------ | ---------------------------------------------- |
| Dev runtime      | `workerd`, with local bindings | Node, through `@quilted/vite`                  |
| Production build | `vite build`                   | `rollup`                                       |
| Browser builds   | One                            | One per browserslist group, chosen per request |
| Setup            | The two plugins in this guide  | One runtime option                             |

See [deploying to Cloudflare](../deploy/cloudflare.md) for more on the Rollup route.

## Next steps

- [Server-side rendering](../features/server-rendering.md)
- [Using Hono](../integrations/hono.md)
- [Cloudflare's Vite plugin documentation](https://developers.cloudflare.com/workers/vite-plugin/)
- [`@quilted/cloudflare` package](/packages/cloudflare)
