# Browser builds

How Quilt builds your app's browser entry and assets, splits them into bundles, and produces a separate build for each group of browsers you target.

Quilt’s bread and butter is building web applications. When you run your app’s `build` script, `quiltApp()` from `@quilted/rollup/app` builds browser assets that are heavily optimized for performance, with no extra configuration. This guide covers the browser entry, asset options, how code is split into bundles, and browser targets.

> [!NOTE]
> Like all of Quilt’s production builds, app builds are powered by [Rollup](https://rollupjs.org). See the [Rollup guide](../../build-tools/rollup.md) for more about `@quilted/rollup`.

## Browser entrypoint

The browser entry is the first module that runs in the browser. In the [app templates](../../getting-started.md#app-templates), it’s a `browser.tsx` file that hydrates the HTML your [server](./server.md) rendered:

```tsx title="browser.tsx"
import './browser.css';

import {BrowserApp} from '@quilted/quilt/browser';

import {BrowserAppContext} from '~/context/browser.ts';
import {App} from './App.tsx';

const context = new BrowserAppContext();
const app = new BrowserApp(<App context={context} />, {context});

await app.hydrate();
```

`BrowserApp` waits for the `#app` element that the default HTML template renders, then hydrates your app into it with Quilt’s browser context, which powers APIs like [`<Title>`](../../features/html.md) and [`useCookie()`](../../features/http.md). If you don’t need a shared context object, you can use the `hydrate()` function from `@quilted/quilt/browser` instead:

```tsx title="browser.tsx"
import {hydrate} from '@quilted/quilt/browser';

import App from './App.tsx';

hydrate(<App />);
```

Because the browser entry is your own code, you can run anything you need before your app renders, like starting an error reporting library or a [web worker](../../features/workers.md):

```tsx title="browser.tsx"
import {hydrate} from '@quilted/quilt/browser';
import {ErrorLogging} from 'my-error-logging-library';

import App from './App.tsx';

ErrorLogging.start();

hydrate(<App />);
```

### How Quilt finds the browser entry

Quilt looks for your browser entry in this order:

1. The `input` of the Rollup configuration, if you set one yourself.
2. The `browser.entry` option of `quiltApp()`.
3. The `main` field of your app’s `package.json`, then its `browser` field.
4. The `exports` field of your app’s `package.json`: either a string, or an object with a `browser`, `source`, `quilt:source`, or `default` condition (at the top level, or under `"."`). The templates use `"exports": {"browser": "./browser.tsx", "server": "./server.tsx"}`.
5. A file named `browser`, `client`, or `web`, with a `.ts`, `.tsx`, `.mjs`, `.js`, or `.jsx` extension, in your app’s root directory.

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp({
  // Relative to your app's root directory
  browser: {entry: './my-browser-entry.tsx'},
});
```

### The generated browser entry

If Quilt doesn’t find a browser entry, it generates one for you. The generated entry imports your `App` component (the default export of a file named `App`, `app`, or `index`, or the module from the `app` option), and hydrates it into the `#app` element with Preact’s `hydrate()`.

You can customize the generated entry with the `browser.module` option:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp({
  browser: {
    module: {
      // Render instead of hydrating, for apps that aren't server-rendered.
      hydrate: false,
      // The element to render into. Defaults to '#app'.
      selector: '#root',
    },
  },
});
```

> [!WARNING]
> The generated entry calls Preact’s `hydrate()` directly, so it doesn’t provide the browser context that Quilt’s HTML and HTTP hooks read from. If your app uses components like `<Title>` and `<Meta>`, or hooks like `useCookie()`, write your own browser entry that uses `hydrate()` or `BrowserApp` from `@quilted/quilt/browser`.

### Additional entries

Some apps need more than one browser entry, like a script that runs inside an iframe, or a small script you want to inline into the HTML. You can declare additional entries with the `browser.entries` option. Keys are prefixed with `./`, like the `exports` field in a `package.json`, and the special `'.'` key replaces the main entry:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp({
  browser: {
    entries: {
      '.': './browser.tsx',
      './embed': './embed.tsx',
      // Inlines this entry's content into the asset manifest, so you can render
      // it as an inline script. Only use this for small files.
      './inline': {source: './inline.ts', inline: true},
    },
  },
});
```

Any extra keys in the `exports` field of your app’s `package.json` (other than `"."`) are also built as additional entries.

On the server, ask `BrowserAssets` for the assets of a specific entry by its key:

```tsx title="server.tsx"
import {Hono} from 'hono';
import {BrowserAssets} from 'quilt:module/assets';

const app = new Hono();
const assets = new BrowserAssets();

app.get('/embed', (c) => {
  // Passing the request lets Quilt pick the right browser build.
  const {script} = assets.entry({id: './embed', request: c.req.raw});

  return c.html(
    `<html><body><script type="module" src="${script?.asset.source}"></script></body></html>`,
  );
});

export default app;
```

## Assets

Quilt builds your browser assets into the `build/assets` directory of your app. This includes the bundled JavaScript and CSS for your application, as well as static files, like images, that you import in your code. File names include a content hash, and the [browser target](#browser-targets) they were built for, like `browser.modules.a1b2c3d4.js`.

Quilt also writes a few files you don’t serve to users:

- `build/manifests/` contains the asset manifests that `BrowserAssets` uses on the server. Quilt embeds them into your server build, so you don’t need to deploy them.
- `build/reports/` contains a [bundle size visualization](../../features/performance.md#analyzing-your-bundles) for each browser build.

We recommend ignoring the `build` directory in version control, so you don’t accidentally commit these files.

### Customizing assets

Pass an `assets` option to `quiltApp()` to customize your browser assets:

| Option      | Description                                                                                                                                                                                                                                     |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `baseURL`   | The URL your assets are served from. Defaults to `'/assets/'`. Set this to a full URL if you host assets on a CDN.                                                                                                                              |
| `directory` | The directory to write assets to, relative to your app. Defaults to `'build/assets'`.                                                                                                                                                           |
| `minify`    | Whether to minify JavaScript and CSS. Defaults to `true` for production builds.                                                                                                                                                                 |
| `inline`    | Whether to inline small static files, like images, into your JavaScript as data URIs instead of emitting separate files. Defaults to `true`, with a limit of 4096 bytes. Pass `false` to turn it off, or `{limit: number}` to change the limit. |

This example serves assets from a CDN, and turns off asset inlining:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp({
  assets: {
    baseURL: 'https://my-cdn.com/my-app/assets/',
    inline: false,
  },
});
```

If you serve assets from your app’s own server, remember to update [`serveStaticAppAssets()`](../../deploy/node.md#serving-browser-assets) to match.

### Dependency bundles

Quilt splits code that acts as a global dependency of your app into separate bundles, so they can be cached independently of your app code. You’ll notice this in the names of your JavaScript files:

- The `framework` bundle contains Preact, Quilt, and other core libraries that make Quilt work.
- The `polyfills` bundle contains any [polyfills](../../features/performance.md#polyfills) your app needs.
- The `internals` bundle contains a few internal helpers, like Babel’s runtime helpers.
- `vendor` bundles contain other packages from `node_modules`, named after the package.
- `packages`, `global`, and `shared` bundles are created for code in directories with those names, inside the directory you run the build from (usually your app’s root directory). A [`shared`](./conventions.md#shared) directory is the conventional location for code used by multiple features of your app.

When you use Quilt’s [server rendering](./server.md), you don’t need to worry about how these assets are split. The HTML your server renders includes the bundles each page needs, and Quilt preloads the dependencies of [async modules](../../features/async.md) when it loads them.

## Browser targets

Your application runs in lots of different browsers, with varying sets of supported language features and DOM APIs. Quilt lets you author using any language feature supported by TypeScript, and takes care of building multiple versions of your application for different groups of browsers.

Each build optimizes itself for its target browsers:

- If all browsers in a group support native ES modules, Quilt outputs ES modules. Otherwise, it uses [SystemJS](https://github.com/systemjs/systemjs) to load code.
- Only the language features that are not supported in the target browsers are compiled.
- Quilt omits [polyfills](../../features/performance.md#polyfills) for features that all of the target browsers already support.

This process, sometimes called “differential serving”, lets users with more modern browsers receive smaller bundles, because less code needs to be transpiled or polyfilled.

You choose your browser groups with a [browserslist configuration](https://github.com/browserslist/browserslist). It can go in any of the [supported browserslist configuration files](https://github.com/browserslist/browserslist#config-file), but we recommend putting it in your app’s `package.json`. The app templates use three groups:

```json title="package.json"
{
  "browserslist": {
    "defaults": ["defaults and not dead"],
    "modules": ["defaults and fully supports es6-module-dynamic-import"],
    "evergreen": [
      "last 1 firefox version",
      "last 1 safari version",
      "last 1 edge version",
      "last 1 chrome version"
    ]
  }
}
```

Quilt produces one browser build for each named group, and includes the group’s name in the build’s file names (for example, `browser.evergreen.a1b2c3d4.js`). The `defaults` group is used as the `default` build. If your browserslist configuration is a plain list of queries, or you don’t have one at all, Quilt produces a single build, without a group name in its file names.

When you use [server rendering](./server.md), `BrowserAssets` reads each request’s `User-Agent` header and picks the build for the smallest group that includes that browser. The group with the widest browser support is the fallback for any browser that doesn’t match another group.

## Customizing the Rollup configuration

`quiltApp()` returns a promise for an array of Rollup configurations: one for each browser build, followed by the [server build](./server.md#adding-rollup-plugins-to-the-server-build). To add plugins to only the browser builds, change those configurations before you export them:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

const configs = await quiltApp();
const browserConfigs = configs.slice(0, -1);

for (const config of browserConfigs) {
  config.plugins.push(myBrowserOnlyPlugin());
}

export default configs;
```

If you need finer control, `@quilted/rollup/app` also exports `quiltAppBrowser()` and `quiltAppServer()`, which create a single browser or server configuration.
