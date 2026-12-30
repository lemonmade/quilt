# `@quilted/preact-performance`

Tiny Preact hooks for measuring how long navigations in your app take, and reporting them to your analytics service.

## Installation

```bash
# npm
npm install @quilted/preact-performance --save
# pnpm
pnpm add @quilted/preact-performance
# yarn
yarn add @quilted/preact-performance
```

Most apps use this package through `@quilted/quilt/performance`, which re-exports everything here. It builds on [`@quilted/performance`](../performance), and re-exports its `createPerformance()` function and `Performance` types.

## Usage

### Providing a `Performance` object

Create a `Performance` object with `createPerformance()`, and provide it through `QuiltFrameworkContext`:

```tsx
import {createPerformance} from '@quilted/preact-performance';
import {QuiltFrameworkContext} from '@quilted/quilt/context';

const performance = createPerformance();

export function App() {
  return (
    <QuiltFrameworkContext performance={performance}>
      <Home />
    </QuiltFrameworkContext>
  );
}
```

The `PerformanceContext` component does the same thing on its own, creating a `Performance` object for you if you don’t pass one. `usePerformance()` reads the object from context (pass `{optional: true}` to get `undefined` instead of an error when it’s missing).

### Recording navigations

Quilt doesn’t start navigations for you. Call `performance.start()` wherever a navigation begins, like on initial load:

```ts
performance.start({target: new URL(window.location.href)});
```

Then call `usePerformanceNavigation()` in the component that renders each page. By default, it completes the current navigation when the component mounts. Pass `{state: 'loading'}` while the page is still loading data, and `{state: 'complete', metadata}` once it’s ready:

```tsx
import {usePerformanceNavigation} from '@quilted/preact-performance';

export function Product({product}: {product?: {id: string}}) {
  usePerformanceNavigation(
    product
      ? {state: 'complete', metadata: {product: product.id}}
      : {state: 'loading'},
  );

  return product ? <h1>Product {product.id}</h1> : <p>Loading…</p>;
}
```

### Reporting navigations

`usePerformanceNavigationEvent()` calls a listener for each finished navigation, including those that finished before the component mounted:

```tsx
import {usePerformanceNavigationEvent} from '@quilted/preact-performance';

const reported = new Set<number>();

export function Metrics() {
  usePerformanceNavigationEvent((navigation) => {
    if (reported.has(navigation.index)) return;
    reported.add(navigation.index);

    navigator.sendBeacon('/metrics', JSON.stringify(navigation));
  });

  return null;
}
```

The hook subscribes again, and replays earlier navigations, each time the component re-renders, so track `navigation.index` (as above) to report each navigation once.

## Learn more

- [Performance](../../documentation/features/performance.md)
- [Core Web Vitals](../../documentation/integrations/web-vitals.md)
