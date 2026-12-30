# `@quilted/routing`

Small, framework-agnostic utilities for resolving navigation targets into URLs and matching URLs against route patterns.

## Installation

```bash
# npm
npm install @quilted/routing --save
# pnpm
pnpm add @quilted/routing
# yarn
yarn add @quilted/routing
```

This package is the foundation of Quilt’s router. Most apps should use the components and hooks in `@quilted/quilt/navigation` (from `@quilted/preact-router`) instead, which re-exports this package’s types. Install it directly if you are building your own router or need the same matching rules outside of Preact.

## Usage

### Resolving URLs

`resolveURL(to, from?, base?)` turns any `NavigateTo` value into a full `URL`. `to` can be a string, a `URL`, an object with `path`, `search` and `hash`, or a function that receives the current URL:

```ts
import {resolveURL} from '@quilted/routing';

const current = new URL('https://example.com/products?sort=price');

resolveURL('/cart', current); // https://example.com/cart
resolveURL('reviews', current); // https://example.com/products/reviews
resolveURL('#details', current); // https://example.com/products?sort=price#details
resolveURL({search: {sort: 'name'}}, current); // https://example.com/products?sort=name
resolveURL({search: {q: 'red shoes', page: '2'}}, current); // https://example.com/products?q=red+shoes&page=2
resolveURL((url) => `${url.pathname}/new`, current); // https://example.com/products/new

// Search objects are encoded with `URLSearchParams`; empty values are dropped.

// Absolute paths are prefixed with the `base` path
resolveURL('/cart', 'https://example.com/shop/', '/shop'); // https://example.com/shop/cart
```

### Matching routes

`testMatch(url, match, consumed?, exact?, base?)` checks whether a URL matches a `RouteMatch`, and returns what was matched along with the path consumed so far (so nested routes can keep matching from there). It returns `undefined` when there is no match:

```ts
import {testMatch} from '@quilted/routing';

const url = new URL('https://example.com/products/123');

testMatch(url, '/products'); // undefined (exact matching is the default)
testMatch(url, '/products', undefined, false); // {matched: '/products', consumed: '/products'}
testMatch(url, ':id', '/products'); // {matched: '123', consumed: '/products/123'}
testMatch(url, /\d+/, '/products'); // {matched: ['123'], consumed: '/products/123'}
testMatch(url, '*'); // {matched: 'products/123'}
```

`testMatch()` accepts a string (a path, or a `:param` that matches one segment), a `RegExp`, or `true`, `'*'` or no match at all to match anything.

### Other exports

- `postfixSlash(path)` adds a trailing `/` to a path if it doesn’t already have one.
- Types: `NavigateTo`, `NavigateToLiteral`, `NavigateToSearch`, `RouteMatch`, `RouteMatcher` and `RouteMatchDetails`.

## Learn more

- [Routing](../../documentation/features/routing.md)
