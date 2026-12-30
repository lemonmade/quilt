# `@quilted/preact-browser`

Small Preact components and hooks for the HTML document: titles, meta tags, favicons, cookies and serialized data, plus server rendering to a full HTML response.

## Installation

```bash
# npm
npm install @quilted/preact-browser --save
# pnpm
pnpm add @quilted/preact-browser
# yarn
yarn add @quilted/preact-browser
```

Most apps don’t install this package directly. Its APIs are re-exported from `@quilted/quilt/browser` (the root entry) and `@quilted/quilt/server` (the `/server` entry), which is how the app templates import them.

## Usage

### Rendering in the browser

`BrowserApp` waits for the `#app` element, then renders or hydrates your app with a `Browser` object in context:

```tsx
import {BrowserApp} from '@quilted/preact-browser';

const app = new BrowserApp(<App context={context} />, {context});

await app.hydrate(); // or `await app.render()`
```

If you need more control, the lower-level `render()` and `hydrate()` functions take an element (or selector, defaulting to `#app`) and any `QuiltContext` fields to provide:

```tsx
import {hydrate} from '@quilted/preact-browser';

hydrate(<App />, {element: '#app'});
```

### Managing the document head

Components and their matching hooks add content to `<head>`, during server rendering and in the browser. When several components set the same value, the most deeply rendered one wins. Most accept a signal as well as a plain value.

```tsx
import {
  Title,
  Meta,
  Favicon,
  ThemeColor,
  useTitle,
} from '@quilted/preact-browser';

export function Head() {
  return (
    <>
      <Title>My app</Title>
      <Meta name="description" content="A small, fast app." />
      <Favicon emoji="🧶" />
      <ThemeColor value="#5b21b6" />
    </>
  );
}

export function ProductPage({product}: {product: {title: string}}) {
  useTitle(product.title);
  return <h1>{product.title}</h1>;
}
```

Other exports in this group: `Link`/`useLink()`, `useMeta()`, `useFavicon()`/`useFavicons()`, `useThemeColor()`, `HTMLAttributes`/`useHTMLAttributes()`, `BodyAttributes`/`useBodyAttributes()`, and `useLocale()`, which sets the `lang` attribute on `<html>`.

### Reading browser details

```tsx
import {
  useBrowserDetails,
  useBrowserRequest,
  useCookie,
  useSerialized,
} from '@quilted/preact-browser';

export function Greeting() {
  // A `Request` for the current page, on the server and in the browser.
  const request = useBrowserRequest();
  const theme = useCookie('theme') ?? 'light';
  const user = useSerialized<{name: string} | undefined>('app:user');

  return (
    <p class={theme}>
      Hello, {user?.name ?? 'stranger'}! You’re viewing {request.url}.
    </p>
  );
}
```

`useBrowserDetails()` returns the whole `BrowserDetails` object (pass `{optional: true}` to get `undefined` instead of an error when it’s missing), and `useCookies()` returns the cookie manager for reading and writing cookies.

### Server rendering

The `@quilted/preact-browser/server` entry renders your app to a complete HTML document, including script and style assets, head content, and serialized data:

```tsx
import {renderAppToHTMLResponse} from '@quilted/preact-browser/server';

const response = await renderAppToHTMLResponse(<App />, {
  request,
  assets,
  serializations: [['app:user', user]],
  headers: {'Referrer-Policy': 'strict-origin-when-cross-origin'},
});
```

`renderAppToHTMLString()` returns the HTML as a string instead, and `renderToHTMLResponse()`/`renderToHTMLString()` render HTML that isn’t a Preact app. Pass `stream: true` to stream the response, or `template` to customize the document with `HTMLTemplate`.

This entry also exports components (and matching hooks) that set details of the HTTP response from anywhere in your app: `ResponseStatus`, `NotFound`, `useResponseRedirect()`, `ResponseHeader`, `ResponseCookie`, `CacheControl`, `ContentSecurityPolicy`, `PermissionsPolicy`, `StrictTransportSecurity`, the `CrossOrigin*Policy` components, `SearchRobots`, `Viewport`, `OpenGraph` and `Serialization`.

```tsx
import {NotFound, CacheControl} from '@quilted/preact-browser/server';

export function MissingProduct() {
  return (
    <>
      <NotFound />
      <CacheControl cache={false} />
      <p>We couldn’t find that product.</p>
    </>
  );
}
```

In browser builds, `/server` resolves to no-op versions of these APIs, so components that use them can render on both sides.

### Testing

The `@quilted/preact-browser/testing` entry exports `TestBrowser`, an in-memory `BrowserDetails` you can provide in tests.

## Learn more

- [HTML document](../../documentation/features/html.md)
- [HTTP headers and responses](../../documentation/features/http.md)
- [Server rendering](../../documentation/features/server-rendering.md)
