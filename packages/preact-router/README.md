# `@quilted/preact-router`

A small, fast router for Preact, built on the standard `URL` object, with route data loading, preloading and server rendering support.

## Installation

```bash
# npm
npm install @quilted/preact-router --save
# pnpm
pnpm add @quilted/preact-router
# yarn
yarn add @quilted/preact-router
```

Most apps use this package through `@quilted/quilt/navigation`, which re-exports everything here. The testing helpers are available from `@quilted/quilt/navigation/testing`.

## Usage

### Declaring routes

Create a `Navigation` to track the current URL, provide it through context, and render a list of routes with `Routes` (or the `useRoutes()` hook):

```tsx
import {useMemo} from 'preact/hooks';
import {Navigation, Routes} from '@quilted/preact-router';
import {QuiltFrameworkContext} from '@quilted/quilt/context';

const routes = [
  {match: '/', render: <Home />},
  {match: 'products', render: <Products />},
  {match: ':id', render: (_, {matched}) => <Product id={matched} />},
  {match: '*', render: <NotFound />},
];

export function App({url}: {url?: string}) {
  // On the server, pass the request URL. In the browser, omit it to read the current URL.
  const navigation = useMemo(() => new Navigation(url), []);

  return (
    <QuiltFrameworkContext navigation={navigation}>
      <Routes list={routes} />
    </QuiltFrameworkContext>
  );
}
```

Routes can match strings, regular expressions, or arrays of either, and can nest with `children`. The `route()`, `fallbackRoute()` and `createContextRouteFunction()` helpers give you better type inference when declaring them.

### Loading data for a route

A route’s `load` function runs as soon as the route matches. Quilt suspends the route until it resolves, caches the result, and serializes it into server-rendered HTML so the browser doesn’t load it again:

```tsx
import {useRouteData} from '@quilted/preact-router';

const routes = [
  {
    match: ':handle',
    async load({matched}) {
      const response = await fetch(`/api/products/${matched}`);
      return (await response.json()) as {title: string};
    },
    render: <Product />,
  },
];

function Product() {
  const product = useRouteData<{title: string}>();
  return <h1>{product.title}</h1>;
}
```

`useRouteNavigationEntry()` returns the full entry for the closest matched route, including `matched`, `consumed`, `request` and `data`.

### Navigating

```tsx
import {Link, useNavigate, useCurrentURL} from '@quilted/preact-router';

export function Nav() {
  const url = useCurrentURL();
  const navigate = useNavigate();

  return (
    <nav>
      <Link to="/products">Products</Link>
      <Link to={{path: '/search', search: {q: 'socks'}}}>Search</Link>
      <button onClick={() => navigate('/cart', {replace: true})}>Cart</button>
      <p>You are on {url.pathname}</p>
    </nav>
  );
}
```

`Link` renders a regular `<a>` that navigates without a full page load, and falls back to normal links for external URLs. `Redirect` redirects to another URL when it renders, and `useNavigation()` returns the `Navigation` object itself, with methods like `navigate()`, `back()`, `forward()` and `resolve()`.

### Testing

The `@quilted/preact-router/testing` entry exports `TestNavigation`, a `Navigation` whose `navigate()`, `back()`, `forward()` and `go()` methods don’t change the URL, so you can spy on them:

```tsx
import {vi} from 'vitest';
import {TestNavigation} from '@quilted/preact-router/testing';

const navigation = new TestNavigation('https://example.com/products/1');
const navigate = vi.spyOn(navigation, 'navigate');
```

## Learn more

- [Routing](../../documentation/features/routing.md)
- [Static rendering](../../documentation/features/static-rendering.md)
