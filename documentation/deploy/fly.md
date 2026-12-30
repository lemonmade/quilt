# Deploying to Fly.io

Package a Quilt app or service's Node.js build into a small Docker image and deploy it to Fly.io.

[Fly.io](https://fly.io) deploys applications from Docker images, with an [intuitive CLI](https://fly.io/docs/flyctl/) and [simple configuration](https://fly.io/docs/reference/configuration/). Quilt builds [Node.js servers](./node.md) by default, so the two work great together.

## Before you begin

Make sure you have [created a Quilt project](../getting-started.md), and installed [flyctl, the Fly.io command line interface](https://fly.io/docs/flyctl/install/).

If your project is part of a monorepo, run all the commands in this guide from your app's or service's directory, not from the root of your workspace. Your `Dockerfile` and `fly.toml` also go in that directory.

## Deploying an app

### Serve your browser assets

Your app's Node.js server needs to serve its own browser assets on Fly.io. Add the `serveStaticAppAssets()` middleware to your server entry, as described in [Serving browser assets](./node.md#serving-browser-assets):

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

### Create a Dockerfile

This guide builds your app outside of Docker, then copies the output into a slim Node.js image. Quilt bundles your app's dependencies into the server build (see [Bundling dependencies](./node.md#bundling-dependencies)), so the image doesn't need a `node_modules` directory.

Create a `Dockerfile` in your app's directory:

```dockerfile title="Dockerfile"
FROM node:24-slim

WORKDIR /app

COPY package.json .
COPY build/assets build/assets
COPY build/server build/server

ENV NODE_ENV=production
ENV PORT=8080

CMD ["node", "./build/server/server.js"]
```

The `COPY` statements add the files your server needs at runtime: the server build in `build/server`, and the browser assets it serves from `build/assets`. The `package.json` file tells Node.js to treat the built `.js` files as ES modules. The server listens on the port from the `PORT` environment variable, which this image sets to `8080`.

> [!NOTE]
> Because the image copies files from `build`, make sure that directory isn't excluded by a `.dockerignore` file in your app's directory.

### Create the Fly.io app

Run the launch command to create a new app on Fly.io:

```bash
fly launch --no-deploy
```

Follow the prompts to name your app and choose a region. Fly.io detects your `Dockerfile` and writes a [`fly.toml`](https://fly.io/docs/reference/configuration/) file that configures the deployment. Make sure its `internal_port` matches the port your server listens on:

```toml title="fly.toml"
[http_service]
  internal_port = 8080
```

### Deploy

Build your app, then deploy it:

```bash
pnpm build
fly deploy
```

Fly.io builds your Docker image and deploys it. When the command finishes, run `fly open` to visit your app.

## Deploying a service

A [service](../projects/services/README.md) is built to `build/output`, named after your entry file. Create a `Dockerfile` that copies that directory:

```dockerfile title="Dockerfile"
FROM node:24-slim

WORKDIR /app

COPY package.json .
COPY build/output build/output

ENV NODE_ENV=production

CMD ["node", "./build/output/server.js"]
```

> [!WARNING]
> The Node.js server Quilt generates for a service listens on port `3000`, and doesn't read the `PORT` environment variable. Set `internal_port = 3000` in your `fly.toml`, or start the server yourself as shown in [Deploying a service](./node.md#deploying-a-service) on Node.js.

Then create and deploy the Fly.io app:

```bash
fly launch --no-deploy
pnpm build
fly deploy
```
