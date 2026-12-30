# Static rendering

Quilt has no built-in static site build, but because your app server returns standard `Response` objects, you can save its output as HTML files.

Quilt's main rendering mode is [server rendering](./server-rendering.md), where a server renders each request when it comes in. Some sites don't need a server at all: marketing pages, documentation, or anything whose content only changes when you deploy. For those, you can pre-render pages to static HTML files and upload them to any static host.

> [!NOTE]
> Older versions of Quilt had an automatic static build that crawled your routes, along with a `renderStatic` route option. That feature no longer exists, so routes don't accept a `renderStatic` property. The approach below works with the current tools.

## Pre-rendering pages from your production server

The most reliable way to produce static HTML is to build your app as usual, start the production server, and save the response for each URL you want to publish. You get exactly the HTML your server would have sent, including the correct asset tags for your browser builds.

First, make sure your server can serve your built assets, so you can check the pages locally. See [Building and running the server](./server-rendering.md#building-and-running-the-server) for how to add `serveStaticAppAssets()`.

Next, write a small script that fetches each page and writes it to disk:

```js title="scripts/prerender.mjs"
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

const ORIGIN = 'http://localhost:3000';
const OUTPUT = path.resolve('build/static');

// List every URL you want to publish.
const PATHS = ['/', '/about', '/blog/hello-world'];

for (const pathname of PATHS) {
  const response = await fetch(new URL(pathname, ORIGIN));

  if (!response.ok) {
    throw new Error(`Failed to render ${pathname}: ${response.status}`);
  }

  const file = path.join(OUTPUT, pathname, 'index.html');
  await fs.mkdir(path.dirname(file), {recursive: true});
  await fs.writeFile(file, await response.text());
}
```

Then build the app, start the server, and run the script:

```bash
pnpm run build
PORT=3000 node ./build/server/server.js &
node ./scripts/prerender.mjs
```

Finally, copy your browser assets next to the HTML so the asset URLs resolve. By default, Quilt writes browser assets to `build/assets` and references them under the `/assets/` path:

```bash
cp -R ./build/assets ./build/static/assets
```

The `build/static` directory is now a complete static site.

> [!TIP]
> If you host assets somewhere else, such as a CDN, set the `assets.baseURL` option of `quiltApp()` in `@quilted/rollup/app` so the rendered HTML points to the right place.

## Things to keep in mind

- **Browser builds are chosen per request.** If your `browserslist` configuration defines several [browser groups](../projects/apps/browser.md), the server picks the scripts for each request based on its user agent. A static file can only contain one choice. When a user agent doesn't match any group, Quilt uses the build with the widest browser support, so the pre-render script above (which sends Node's default user agent) gets your most compatible build. That works everywhere, but modern browsers lose the smaller, more modern bundles. If those matter to you, stay with server rendering.
- **Request-specific content is frozen.** Anything your components read from the request, like cookies, headers, or the user's locale, is captured from the pre-render request and served to everyone.
- **Response headers are dropped.** Status codes, cookies, and headers set with the [HTTP utilities](./http.md) only live on the `Response`. Configure the equivalents on your static host if you need them.
- **Hydration still works.** The saved HTML includes your serialized data and entry scripts, so your browser entry hydrates the page just as it would after server rendering.
