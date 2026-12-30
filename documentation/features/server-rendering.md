# Server rendering

Quilt apps render to HTML on the server by default, using a small [Hono](https://hono.dev) server that you own and can customize.

Server rendering makes your app's first paint faster, lets it work before JavaScript loads, and gives your components access to HTTP details such as [status codes, headers, and cookies](./http.md) and the [HTML document](./html.md). Quilt's rendering APIs live in `@quilted/quilt/server`, which re-exports [`@quilted/preact-browser/server`](/packages/preact-browser).

## How it works

An app's server entry is a module whose default export is a Hono app. When a request comes in, your server renders your Preact app with `renderAppToHTMLResponse()`. That function:

1. Renders your app to a string. It waits for any `Suspense` boundaries to resolve, so [async components](./async.md) and data are included in the HTML.
2. Collects the "server side effects" your components declared, such as `<Title>`, `<Meta>`, `<ResponseStatus>`, and cookies.
3. Writes everything into an HTML document, along with the `<script>` and `<link>` tags for the browser assets that this request needs.
4. Returns a standard [`Response`](https://developer.mozilla.org/en-US/docs/Web/API/Response).

The [app templates](../getting-started.md#app-templates) all include a `server.tsx` file like this one:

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

`quilt:module/assets` is a "magic module" that Quilt's Vite and Rollup plugins create for you. Its `BrowserAssets` class knows which scripts and styles each request needs. In production, that includes picking the right [browser build](../projects/apps/browser.md) for the user agent.

> [!TIP]
> You can load your app lazily inside the handler, for example `const {App} = await import('./App.tsx')`. That way, routes your server handles without rendering, like API endpoints, don't pay the cost of loading your UI code. The `basic` app template does this.

### Finding the server entry

Quilt looks for your server entry in this order:

1. The `server.entry` option you pass to `quiltApp()` from `@quilted/rollup/app` (or `@quilted/vite/app`).
2. The `server` condition of the `exports` field in your app's `package.json`. The templates use `"exports": {"browser": "./browser.tsx", "server": "./server.tsx"}`.
3. A file named `server`, `service`, or `backend` (with a `.ts`, `.tsx`, `.mjs`, `.js`, or `.jsx` extension) in the app's root directory.

If Quilt doesn't find a server entry, it generates one for you. The generated server renders your app's default `App` component with `renderAppToHTMLResponse()` for every `GET` request.

## Hydrating in the browser

Your browser entry hydrates the server-rendered HTML, so Preact attaches to the existing markup instead of re-creating it. The simplest browser entry uses `hydrate()` from `@quilted/quilt/browser`:

```tsx title="browser.tsx"
import {hydrate} from '@quilted/quilt/browser';

import App from './App.tsx';

hydrate(<App />);
```

By default, `hydrate()` attaches to the `#app` element, which is the wrapper the default HTML template renders around your app's content. The `basic` template uses the `BrowserApp` class instead. It does the same work and also gives your app a shared context object:

```tsx title="browser.tsx"
import {BrowserApp} from '@quilted/quilt/browser';

import {BrowserAppContext} from '~/context/browser.ts';
import {App} from './App.tsx';

const context = new BrowserAppContext();
const app = new BrowserApp(<App context={context} />, {context});

await app.hydrate();
```

## Rendering options

`renderAppToHTMLResponse(app, options)` accepts these options:

| Option           | Description                                                                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `request`        | **Required.** The incoming `Request`. Components can read its URL, cookies, and headers during rendering.                                          |
| `assets`         | A `BrowserAssets` instance, used to render the right `<script>` and `<link>` tags. The default HTML template needs it.                             |
| `headers`        | Extra headers to add to the response, as any `HeadersInit` value.                                                                                  |
| `serializations` | An iterable of `[name, value]` pairs to serialize into the page. Read them in the browser with `useSerialized(name)`.                              |
| `template`       | A custom HTML document to render your app into, as a string or a JSX element. See [Customizing the HTML document](#customizing-the-html-document). |
| `stream`         | Whether to stream the response. Defaults to `false`. See [Streaming](#streaming).                                                                  |

The first argument can be a JSX element, a string of HTML, or a function that returns either one (or a promise for one).

Use the `headers` option to set security and caching headers for every page. The `@quilted/quilt/server` entry exports helpers that turn objects into header strings. The `basic` template uses them like this:

```tsx title="server.tsx"
import {
  renderAppToHTMLResponse,
  CacheControlHeader,
  ContentSecurityPolicyHeader,
  StrictTransportSecurityHeader,
} from '@quilted/quilt/server';

// Inside your request handler:
const response = await renderAppToHTMLResponse(<App />, {
  request,
  assets,
  headers: {
    'Cache-Control': CacheControlHeader.stringify({cache: false}),
    'Content-Security-Policy': ContentSecurityPolicyHeader.stringify({
      defaultSources: ["'self'"],
    }),
    'Strict-Transport-Security': StrictTransportSecurityHeader.stringify(),
  },
});
```

To set headers from inside your components instead, use the hooks and components described in the [HTTP guide](./http.md).

### Redirects and other early responses

If a component throws a `Response` object during rendering, `renderAppToHTMLResponse()` returns that response instead of the HTML. Quilt's redirect utilities, like the routing [`<Redirect>` component](./routing.md#redirecting-from-one-route-to-another), use this to send real HTTP redirects during server rendering.

## Customizing the HTML document

By default, Quilt renders your app into a minimal HTML document. The `<head>` holds the title, meta tags, and links your components declared, any serialized data, and your asset tags. The `<body>` holds a `<div id="app">` with your app's content.

To change the document, pass your own `template`. The `HTMLTemplate` component and its sub-components act as placeholders that Quilt fills in during rendering:

| Component                       | Renders                                                                                                                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<HTMLTemplate>`                | The `<html>` element. Children go in the `<body>`. Accepts `title`, `head`, and `body` props, and any `<html>` attributes.                                                      |
| `<HTMLTemplate.Head>`           | The `<head>` element. With no children, it renders the default head content.                                                                                                    |
| `<HTMLTemplate.Body>`           | The `<body>` element. With no children, it renders `<div id="app">` around your app's content.                                                                                  |
| `<HTMLTemplate.Content>`        | Your rendered app.                                                                                                                                                              |
| `<HTMLTemplate.Assets>`         | The entry `<script>` and stylesheet tags. Pass `name` for a specific entry, `async` for assets your components loaded asynchronously, or `preload` for assets worth preloading. |
| `<HTMLTemplate.Serializations>` | The serialized data for this response.                                                                                                                                          |
| `<HTMLTemplate.StreamBoundary>` | A point where a streamed response can be flushed. See [Streaming](#streaming).                                                                                                  |

For example, this template adds a `lang` attribute and a header that sits outside your Preact app:

```tsx title="server.tsx"
import {renderAppToHTMLResponse, HTMLTemplate} from '@quilted/quilt/server';

// Inside your request handler:
const response = await renderAppToHTMLResponse(<App />, {
  request,
  assets,
  template: (
    <HTMLTemplate lang="en">
      <header>My site</header>
      <div id="app">
        <HTMLTemplate.Content />
      </div>
    </HTMLTemplate>
  ),
});
```

> [!WARNING]
> If you pass a custom `head` to `<HTMLTemplate>` (or give `<HTMLTemplate.Head>` children), the default head content is replaced. That includes the asset and serialization placeholders. Add `<HTMLTemplate.Serializations />`, `<HTMLTemplate.Assets />`, `<HTMLTemplate.Assets async />`, and `<HTMLTemplate.Assets preload />` back yourself, or your page will render without its scripts and styles.

### Rendering HTML without a Preact app

Use `renderToHTMLResponse()` when you want Quilt to resolve asset tags in an HTML document, but you don't render a Preact app on the server. This is handy for client-rendered pages or non-Preact browser entries:

```tsx title="server.tsx"
import {Hono} from 'hono';
import {renderToHTMLResponse, HTMLTemplate} from '@quilted/quilt/server';
import {BrowserAssets} from 'quilt:module/assets';

const app = new Hono();
const assets = new BrowserAssets();

app.get('/*', async (c) => {
  return renderToHTMLResponse(
    <HTMLTemplate title="My app">
      <HTMLTemplate.Assets />
    </HTMLTemplate>,
    {request: c.req.raw, assets},
  );
});

export default app;
```

If you need a string instead of a `Response`, use `renderAppToHTMLString()` or `renderToHTMLString()`. They take the same arguments, minus the `stream` option.

## Streaming

Pass `stream: true` to stream the HTML response. Quilt splits your template at each `<HTMLTemplate.StreamBoundary />`. It sends everything before the first boundary right away, then renders and sends each later chunk in order. The default template has no stream boundaries, so to stream, provide a template that includes one:

```tsx title="server.tsx"
const response = await renderAppToHTMLResponse(<App />, {
  request,
  assets,
  stream: true,
  template: (
    <HTMLTemplate>
      <HTMLTemplate.StreamBoundary />
      <div id="app">
        <HTMLTemplate.Content />
      </div>
    </HTMLTemplate>
  ),
});
```

When streaming, Quilt also adds a `Link` response header that preloads your entry scripts and styles, so the browser (or a CDN that supports Early Hints) can start fetching them before the body finishes. You can control the two behaviors separately with an object: `stream: {html: true, preload: false}` streams without the header, and `stream: {html: false, preload: true}` sends the header with a buffered response.

> [!NOTE]
> The preload header is off for buffered responses by default. The document already contains the same `<link>` tags, and a large preload header can go over HTTP/3 header-size limits.

## Developing locally

You don't need a separate server process during development. The `quiltApp()` plugin from `@quilted/vite/app` loads your server entry through Vite and sends every request to it, with hot reloading for both server and browser code. Run your app's `develop` script (`vite --config ./vite.config.js` in the templates) to start it.

## Building and running the server

When you run your app's Rollup build, Quilt builds your server alongside your browser assets. By default, the server is built for Node.js and written to `build/server/server.js`. It listens on the port and host from the `PORT` and `HOST` environment variables:

```bash
PORT=3000 node ./build/server/server.js
```

The built Node server doesn't serve your browser assets automatically, because many apps host them on a CDN. To serve them from the same server, add the `serveStaticAppAssets()` middleware from `@quilted/quilt/hono/node`:

```tsx title="server.tsx"
import {Hono} from 'hono';
import {serveStaticAppAssets} from '@quilted/quilt/hono/node';

const app = new Hono();

if (process.env.NODE_ENV === 'production') {
  app.all('/assets/*', serveStaticAppAssets(import.meta.url));
}

// ...your rendering handler

export default app;
```

`serveStaticAppAssets()` serves files from `build/assets` (relative to the built server file) under the `/assets/` path, with long-lived, immutable cache headers.

### Customizing the server build

The `server` option of `quiltApp()` in `@quilted/rollup/app` customizes the server build:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp({
  server: {
    entry: './my-server.tsx',
    output: {minify: true},
  },
});
```

- `server.entry` sets the server entry module.
- `server.format` is `'hono'` by default, and wraps your Hono app in a runtime-specific server. Set it to `'custom'` to bundle your entry as-is, without that wrapper.
- `server.output` controls `minify` (default `false`), `hash` (default `'async-only'`), and `clean` (default `true`).
- `server: false` turns off the server build entirely.

The top-level `runtime` option adapts the server to other hosting platforms. See the [Node.js](../deploy/node.md), [Cloudflare](../deploy/cloudflare.md), and [Fly.io](../deploy/fly.md) deployment guides for details.

## Related

- [HTML](./html.md): set the title, meta tags, and other document details from your components.
- [HTTP](./http.md): read request headers and cookies, and set status codes and response headers.
- [Async](./async.md): load data and components asynchronously, with server rendering support.
- [Static rendering](./static-rendering.md): what to do when you want plain HTML files.
