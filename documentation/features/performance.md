# Performance

Quilt is designed to ship as little JavaScript as possible, and it gives you tools to find out what you ship and how fast your app feels.

Performance is [Quilt's top priority](../priorities.md#performance). Many of the optimizations below happen automatically when you build an app. The rest are opt-in.

## Builds for each group of browsers

Quilt can build your app's JavaScript and CSS several times, once for each group of browsers you support. Modern browsers then get smaller bundles with less transpiled code, and older browsers still get code that works for them.

You define browser groups with named [browserslist](https://github.com/browserslist/browserslist) queries in your app's `package.json`. The app templates include three:

```json title="package.json"
{
  "browserslist": {
    "defaults": ["defaults and not dead"],
    "modules": ["defaults and fully supports es6-module-dynamic-import"],
    "evergreen": [
      "last 1 firefox version",
      "last 1 safari version",
      "last 1 edge version",
      "last 1 chrome version"
    ]
  }
}
```

During [server rendering](./server-rendering.md), Quilt compares each request's `User-Agent` header against these groups and renders the script tags for the best matching build. If no group matches, it uses the build with the widest browser support. Builds for browsers without native ES module support use [SystemJS](https://github.com/systemjs/systemjs) to load the code.

The [browser builds guide](../projects/apps/browser.md#browser-targets) covers browser targets in more detail.

## Polyfills

Quilt doesn't add polyfills automatically. Instead, you choose a polyfill library, and Quilt trims it down for each browser build.

Browser builds use [Babel's `preset-env`](https://babeljs.io/docs/babel-preset-env) with `useBuiltIns: 'entry'` and [core-js](https://github.com/zloirock/core-js) version 3. To add polyfills, install `core-js` and import it at the top of your browser entry:

```bash
pnpm add --save-dev core-js
```

```tsx title="browser.tsx"
import 'core-js/stable';

// ...the rest of your browser entry
```

When Quilt builds each browser group, Babel swaps that import for only the core-js modules the group's browsers actually need. Your `evergreen` build might include almost nothing, while your `defaults` build gets more.

Code from `core-js`, `whatwg-fetch`, `regenerator-runtime`, and `abort-controller` is placed in a separate `polyfills` chunk. That chunk is cached on its own, so changes to your app code don't invalidate it.

## Code splitting and caching

Production browser builds split your code into chunks that change at different rates, so returning visitors download less:

- A `framework` chunk holds Preact, Quilt, and related runtime packages.
- A `polyfills` chunk holds polyfills (see above).
- `vendor-*` chunks hold your other dependencies from `node_modules`.
- Your app code is split along its dynamic imports.

All asset file names include a content hash, so you can serve them with long-lived cache headers. The `serveStaticAppAssets()` middleware from `@quilted/quilt/hono/node` does this for you with `Cache-Control: public, max-age=31536000, immutable`.

To load less code up front, split rarely used parts of your app into [async modules and components](./async.md#asynchronous-modules). When an async component renders on the server, Quilt adds its scripts as `modulepreload` links and its styles as stylesheets in the HTML, so the browser can fetch them before your app hydrates. [Routes can preload their code and data](./routing.md#route-based-preloading) too.

## Analyzing your bundles

Every production build writes interactive treemap reports (made with [rollup-plugin-visualizer](https://github.com/btd/rollup-plugin-visualizer)) to your app's `build/reports` directory:

- `bundle-visualizer.html` for your browser build. When you have several browser groups, you get one report per group, like `bundle-visualizer.modules.html`.
- `bundle-visualizer.server.html` for your server build.

Open a report in your browser to see which modules take up space in each chunk, with minified and Brotli-compressed sizes.

## Measuring navigation performance

### Navigation

[`@quilted/performance`](/packages/performance) and [`@quilted/preact-performance`](/packages/preact-performance) (both re-exported from `@quilted/quilt/performance`) let you record how long navigations in your app take.

Create a `Performance` object with `createPerformance()` and pass it to `QuiltFrameworkContext` near the root of your app:

```tsx title="App.tsx"
import {QuiltFrameworkContext} from '@quilted/quilt/context';
import {createPerformance} from '@quilted/quilt/performance';

const performance = createPerformance();

export function App() {
  return (
    <QuiltFrameworkContext performance={performance}>
      {/* ...your app */}
    </QuiltFrameworkContext>
  );
}
```

A navigation begins when you call `performance.start({target})` with the URL being loaded. Quilt doesn't start navigations for you, so call it wherever navigations begin in your app, such as on initial load in your browser entry:

```ts
performance.start({target: new URL(window.location.href)});
```

A navigation ends when a page reports that it's ready. Call the `usePerformanceNavigation()` hook in the component that renders each page. By default, it completes the current navigation when the component mounts:

```tsx title="features/home/Home.tsx"
import {usePerformanceNavigation} from '@quilted/quilt/performance';

export function Home() {
  usePerformanceNavigation();
  return <div>Home</div>;
}
```

If the page has to load data first, pass `{state: 'loading'}` while it's loading and `{state: 'complete'}` once it's ready. The complete state also accepts a `metadata` object that is attached to the recorded navigation.

Starting a new navigation before the current one completes marks the earlier one as `cancelled`.

### Reporting navigations

Use `usePerformanceNavigationEvent()` to send finished navigations to your analytics service. The listener is called for navigations that finished before the component mounted, as well as for each new one:

```tsx title="foundation/Metrics.tsx"
import {usePerformanceNavigationEvent} from '@quilted/quilt/performance';

const reported = new Set<number>();

export function Metrics() {
  usePerformanceNavigationEvent((navigation) => {
    if (reported.has(navigation.index)) return;
    reported.add(navigation.index);

    // `toJSON()` includes the target URL, status, start, end, duration, and metadata.
    navigator.sendBeacon('/metrics', JSON.stringify(navigation));
  });

  return null;
}
```

> [!NOTE]
> The hook subscribes again each time the component re-renders, and replays earlier navigations when it does. Track `navigation.index`, as above, so you report each navigation only once.

You can also read `performance.navigations` directly, or listen with `performance.on('navigation', listener)`.

Navigation timing tells you how fast in-app navigations feel. To measure the initial page load the way search engines do, use [Core Web Vitals](../integrations/web-vitals.md) as well.
