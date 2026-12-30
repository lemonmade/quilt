# `@quilted/hono`

Small helpers for running Quilt’s Hono servers on Node.js, including a middleware that serves your app’s built browser assets with long-lived caching.

## Installation

```bash
# npm
npm install @quilted/hono hono --save
# pnpm
pnpm add @quilted/hono hono
# yarn
yarn add @quilted/hono hono
```

In a Quilt app or service, import from `@quilted/quilt/hono/node` instead, which re-exports this package’s `@quilted/hono/node` entry. The root `@quilted/hono` entry currently exports nothing; everything lives in `@quilted/hono/node`.

## Usage

### Serving built assets

`serveStaticAppAssets()` returns a [Hono middleware](https://hono.dev/docs/guides/middleware) that serves files from your app’s built assets directory. Pass it `import.meta.url` from your server entry: by default, it serves the `../assets` directory relative to that file under the `/assets/` path, with a `Cache-Control: public, max-age=31536000, immutable` header:

```ts
import {Hono} from 'hono';
import {serveStaticAppAssets} from '@quilted/hono/node';

const app = new Hono();

if (process.env.NODE_ENV === 'production') {
  app.all('/assets/*', serveStaticAppAssets(import.meta.url));
}

export default app;
```

If you change where Quilt puts your assets, pass the `directory` and `base` options to match. Any other [`serveStatic()` options](https://github.com/honojs/node-server#serve-static-middleware) are passed through:

```ts
app.all(
  '/static/*',
  serveStaticAppAssets(import.meta.url, {
    directory: '../static',
    base: '/static/',
  }),
);
```

### Running a server

`serve()` and `serveStatic()` are re-exported from [`@hono/node-server`](https://github.com/honojs/node-server), so you can start a Node.js server yourself:

```ts
import {Hono} from 'hono';
import {serve} from '@quilted/hono/node';

const app = new Hono();
app.get('/', (c) => c.text('Hello world'));

serve({fetch: app.fetch, port: Number(process.env.PORT ?? 3000)});
```

To hand a request from an existing Node.js HTTP server (or a framework built on one) to a Hono app, use `handleRequest()`:

```ts
import {createServer} from 'node:http';
import {handleRequest} from '@quilted/hono/node';

createServer((request, response) =>
  handleRequest(app, request, response),
).listen(3000);
```

## Learn more

- [Hono](../../documentation/integrations/hono.md)
- [Deploying to Node.js](../../documentation/deploy/node.md)
- [Services](../../documentation/projects/services/README.md)
