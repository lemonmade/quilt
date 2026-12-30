# htmx

Build [htmx](https://htmx.org) apps with Quilt: render HTML on the server with Preact and Hono, ship htmx as your only browser JavaScript, and use `@quilted/htmx` to read and write htmx's request and response headers.

htmx lets you build interactive pages by adding attributes like `hx-post` and `hx-swap` to your HTML. When a user clicks, htmx sends a request and swaps the HTML your server returns into the page. When you combine it with Quilt, Preact acts purely as a server-side templating language. Your components render to HTML on the server and never hydrate in the browser.

## Install

```bash
pnpm add --save-dev htmx.org @quilted/htmx
```

`@quilted/htmx` is optional. It provides small helpers for htmx's [request headers](https://htmx.org/docs/#request-headers) and [response headers](https://htmx.org/docs/#response-headers), and you can skip it if you don't need them.

This guide assumes a Quilt app with its own `server.tsx` and `browser.tsx` files. Any app created with `pnpm create @quilted app` has both.

## Replace the browser entry

Quilt's default browser entry hydrates your Preact app. With htmx there's nothing to hydrate, so replace `browser.tsx` with code that loads htmx:

```ts title="browser.tsx"
import htmx from 'htmx.org';

Object.assign(window, {htmx});

// Quilt loads your browser script asynchronously, so it may run after the
// initial HTML has been parsed. Process the page explicitly so htmx always
// picks up your attributes.
htmx.process(document.body);
```

That's your entire browser bundle. Everything else happens on the server.

## Render pages and fragments on the server

`@quilted/quilt/server` provides two rendering helpers you'll use with htmx:

- **`renderToHTMLResponse(element, {request, assets})`** renders exactly the element you pass. Use it for full documents built with `<HTMLTemplate>`, and for the HTML fragments htmx swaps into the page.
- **`<HTMLTemplate>`** renders a complete HTML document. `<HTMLTemplate.Assets />` adds the `<script>` and `<link>` tags for your browser build, which here means htmx.

Here's a complete server with a page and a fragment endpoint:

```tsx title="server.tsx"
import {Hono} from 'hono';
import {HTMLTemplate, renderToHTMLResponse} from '@quilted/quilt/server';
import {serveStaticAppAssets} from '@quilted/quilt/hono/node';
import {BrowserAssets} from 'quilt:module/assets';

const app = new Hono();
const assets = new BrowserAssets();

if (process.env.NODE_ENV === 'production') {
  app.all('/assets/*', serveStaticAppAssets(import.meta.url));
}

// The full page, including the script tag that loads htmx.
app.get('/', async (c) => {
  return renderToHTMLResponse(
    <HTMLTemplate title="My htmx app">
      <HTMLTemplate.Assets />
      <Counter count={0} />
    </HTMLTemplate>,
    {request: c.req.raw, assets},
  );
});

// htmx POSTs here and swaps the response in place of the button.
app.post('/increment', async (c) => {
  const form = await c.req.formData();
  const count = Number(form.get('count') ?? 0) + 1;

  return renderToHTMLResponse(<Counter count={count} />, {
    request: c.req.raw,
    assets,
  });
});

function Counter({count}: {count: number}) {
  return (
    <button
      hx-post="/increment"
      hx-vals={JSON.stringify({count})}
      hx-swap="outerHTML"
    >
      Clicked {count} times
    </button>
  );
}

export default app;
```

Preact passes the `hx-*` attributes through to the HTML as-is, so you can write them directly in JSX.

## Read htmx request headers

htmx adds headers to every request it sends, such as `HX-Request`, `HX-Trigger` (the `id` of the element that triggered the request), and `HX-Target`. `parseHTMXRequestHeaders()` turns them into an object, or returns `undefined` when the request didn't come from htmx:

```ts
import {parseHTMXRequestHeaders} from '@quilted/htmx';

app.post('/choose', async (c) => {
  const htmx = parseHTMXRequestHeaders(c.req.raw.headers);

  if (htmx == null) {
    return c.text('Expected an htmx request', 400);
  }

  // htmx.trigger, htmx.target, htmx.currentURL, htmx.boosted, ...
});
```

If you'd rather have the parsed headers attached to the request itself, `new HTMXRequest(request)` exposes them on its `htmx` property. Unlike `parseHTMXRequestHeaders()`, it throws when the request isn't an htmx request.

## Control htmx with response headers

`HTMXResponse` is a `Response` subclass. It defaults to an HTML content type, and its `htmx` option sets htmx's response headers for you. Options include `target` (`HX-Retarget`), `swap` (`HX-Reswap`), `select`, `trigger`, `pushURL`, `replaceURL`, `redirect`, `location`, and `refresh`.

To combine it with Preact rendering, render first, then hand the body and headers to `HTMXResponse`:

```tsx title="server.tsx"
import {HTMXResponse, parseHTMXRequestHeaders} from '@quilted/htmx';
import {renderToHTMLResponse} from '@quilted/quilt/server';

app.post('/choose', async (c) => {
  const request = c.req.raw;
  const {trigger} = parseHTMXRequestHeaders(request.headers) ?? {};

  const {body, headers} = await renderToHTMLResponse(
    <Confirmation selection={trigger} />,
    {request, assets},
  );

  return new HTMXResponse(body, {
    headers,
    htmx: {
      // Replace the whole body instead of the element that sent the request.
      target: 'body',
      // Fire a client-side event that other elements can listen for.
      trigger: ['selection-made'],
    },
  });
});

function Confirmation({selection}: {selection?: string}) {
  return selection == null ? (
    <div>You didn’t choose an option!</div>
  ) : (
    <div>You chose option: {selection}</div>
  );
}
```

To attach events with data, pass objects in the `trigger` arrays, for example `{event: 'saved', detail: {id: 1}}`. If you build your own `Response`, `setHTMXResponseHeaders(headers, options)` applies the same options to any `Headers` object.

## Gotchas

- **No hydration, no client state.** Components render only on the server, so hooks like `useState` and `useEffect` never run in the browser. Keep interactivity in htmx attributes, or add small scripts by hand.
- **Fragments don't need `<HTMLTemplate>`.** Wrap only full-page responses in it. Fragment responses should contain just the HTML that htmx swaps in.
- **Content Security Policy.** The app templates set a strict CSP in `server.tsx`. Features that evaluate code from attributes, like `hx-on`, need `'unsafe-eval'` in your script sources. Alternatively, set `htmx.config.allowEval = false` and avoid those features.

## Next steps

- Learn more about [Hono in Quilt](./hono.md), including middleware and route ordering.
- Read about controlling [HTTP responses](../features/http.md) and the [HTML document](../features/html.md) from components.
- Browse the [htmx reference](https://htmx.org/reference/) for every attribute, header, and event.
