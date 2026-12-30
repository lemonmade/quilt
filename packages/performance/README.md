# `@quilted/performance`

A tiny, framework-agnostic tracker for navigation timing: start a navigation, end or cancel it, and listen for the finished results.

## Installation

```bash
# npm
npm install @quilted/performance --save
# pnpm
pnpm add @quilted/performance
# yarn
yarn add @quilted/performance
```

In a Quilt app, import from `@quilted/quilt/performance` instead. It re-exports `createPerformance()` through `@quilted/preact-performance`, along with Preact hooks that connect it to your app’s router.

## Usage

`createPerformance()` returns a `Performance` object. Call `start()` with the URL being navigated to, then `end()` (or `cancel()`) on the returned in-flight navigation:

```ts
import {createPerformance} from '@quilted/performance';

const performance = createPerformance<{route?: string}>();

const navigation = performance.start({
  target: new URL('/products', location.href),
  metadata: {route: 'products'},
});

// ...once the new page has rendered
const finished = navigation.end();

finished.status; // 'completed'
finished.duration; // milliseconds between start() and end()
JSON.stringify(finished); // {index, target, status, start, end, duration, metadata}
```

Starting a new navigation automatically cancels the one in progress. Both `start()` and `end()` accept an `at` timestamp (in milliseconds since the [time origin](https://developer.mozilla.org/en-US/docs/Web/API/Performance/timeOrigin)) if you measured the time yourself, and `end()` can add more `metadata`.

The `Performance` object keeps a record of what has happened:

```ts
performance.currentNavigation; // the in-flight navigation, if any
performance.navigationCount; // how many navigations have started
performance.navigations; // every completed or cancelled navigation
```

It also has the `on()` and `once()` methods from [`@quilted/events`](../events/README.md), so you can report each navigation when it finishes:

```ts
for await (const navigation of performance.on('navigation')) {
  navigator.sendBeacon('/analytics/navigation', JSON.stringify(navigation));
}
```

## Learn more

- [Performance](../../documentation/features/performance.md)
- [Web Vitals](../../documentation/integrations/web-vitals.md)
