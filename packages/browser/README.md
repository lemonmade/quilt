# `@quilted/browser`

A small, framework-agnostic API for the HTML document — title, head tags, cookies and serialized data — with matching versions for the browser, the server and tests.

## Installation

```bash
# npm
npm install @quilted/browser --save
# pnpm
pnpm add @quilted/browser
# yarn
yarn add @quilted/browser
```

In a Quilt app, use `@quilted/quilt/browser` (and `@quilted/quilt/server` and `@quilted/quilt/browser/testing`) instead. They re-export this package through `@quilted/preact-browser`, together with the Preact hooks and components (like `<Title>` and `useCookie()`) that use it.

## Usage

Every entry point exports an object that implements the `BrowserDetails` interface: `title`, `metas`, `links`, `htmlAttributes`, `bodyAttributes`, `cookies`, `serializations`, `locale` and `request`. Each `add()` method returns a function that undoes the change.

### In the browser

`Browser` (from the root entry) updates the live document. It adopts matching tags that server rendering already put in the `<head>`, and reads serialized data that the server embedded in the page:

```ts
import {Browser} from '@quilted/browser';

const browser = new Browser();

const removeTitle = browser.title.add('Checkout');
browser.metas.add({name: 'description', content: 'Complete your order'});
browser.htmlAttributes.add({lang: 'en'});

browser.cookies.get('session');
browser.cookies.set('theme', 'dark', {path: '/', maxAge: 60 * 60 * 24 * 365});

const user = browser.serializations.get<{id: string}>('user');
const config = await browser.serializations.waitFor('config');
```

Values passed to `add()` can also be [signals](https://github.com/preactjs/signals), which keeps the document in sync as they change.

### On the server

`@quilted/browser/server` exports `BrowserResponse`, which collects the same details while you render, so they can be written into the HTML response. It also reads cookies from the request and writes `Set-Cookie` headers:

```ts
import {BrowserResponse} from '@quilted/browser/server';

const browser = new BrowserResponse({request});

browser.title.add('Checkout');
browser.status.set(404);
browser.cookies.set('visited', 'true');
browser.serializations.set('user', {id: '123'});
browser.assets.use('./features/Checkout.tsx', {timing: 'preload'});

browser.title.value; // 'Checkout'
browser.headers; // includes the Set-Cookie header
```

The server entry also includes helpers for building security and caching headers: `CacheControlHeader`, `ContentSecurityPolicyHeader`, `PermissionsPolicyHeader` and `StrictTransportSecurityHeader`. Each has a static `stringify()` method:

```ts
import {
  CacheControlHeader,
  ContentSecurityPolicyHeader,
  StrictTransportSecurityHeader,
} from '@quilted/browser/server';

CacheControlHeader.stringify({maxAge: 60});
// 'public, max-age=60'
CacheControlHeader.stringify({cache: false});
// 'public, no-store'
StrictTransportSecurityHeader.stringify();
// 'max-age=63072000; includeSubDomains; preload'

response.headers.set(
  'Content-Security-Policy',
  ContentSecurityPolicyHeader.stringify({defaultSources: ["'self'"]}),
);
```

Only an explicit `cache: false` adds `no-store`.

When bundled for the browser, `@quilted/browser/server` resolves to empty placeholder classes, so server-only code doesn’t end up in your client bundle.

### In tests

`@quilted/browser/testing` exports `TestBrowser`, an in-memory implementation you can inspect in assertions:

```ts
import {TestBrowser} from '@quilted/browser/testing';

const browser = new TestBrowser({
  url: 'https://example.com/checkout',
  cookies: {session: 'abc'},
  locale: 'fr',
});
```

## Learn more

- [HTML document](../../documentation/features/html.md)
- [HTTP](../../documentation/features/http.md)
- [Server rendering](../../documentation/features/server-rendering.md)
