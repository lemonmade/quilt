# Core Web Vitals

Measure real-user [Core Web Vitals](https://web.dev/articles/vitals) (LCP, INP, and CLS) in a Quilt app with Google's [`web-vitals`](https://github.com/GoogleChrome/web-vitals) library, and report them to your own server or analytics service.

Core Web Vitals measure how your app feels to real users. **Largest Contentful Paint** (LCP) covers loading, **Interaction to Next Paint** (INP) covers responsiveness, and **Cumulative Layout Shift** (CLS) covers visual stability. They mostly describe the initial page load, which makes them a good complement to Quilt's own [performance tracking](../features/performance.md) of client-side navigations.

## Install

```bash
pnpm add web-vitals
```

## Report metrics from the browser entry

Web Vitals only exist in the browser, so the simplest place to collect them is your app's browser entry. In Quilt's templates that's `browser.tsx`, which never runs during server rendering:

```tsx title="browser.tsx"
import './browser.css';

import {onCLS, onINP, onLCP, onFCP, onTTFB, type Metric} from 'web-vitals';
import {BrowserApp} from '@quilted/quilt/browser';

import {BrowserAppContext} from '~/context/browser.ts';
import {App} from './App.tsx';

const context = new BrowserAppContext();
const app = new BrowserApp(<App context={context} />, {context});

await app.hydrate();

// Start measuring once the app is interactive.
onLCP(reportMetric);
onINP(reportMetric);
onCLS(reportMetric);
onFCP(reportMetric);
onTTFB(reportMetric);

function reportMetric(metric: Metric) {
  const body = JSON.stringify({
    name: metric.name,
    value: metric.value,
    rating: metric.rating,
    id: metric.id,
    page: location.pathname,
  });

  // `sendBeacon()` survives the page being closed. Fall back to `fetch()` with `keepalive`.
  if (!navigator.sendBeacon?.('/api/vitals', body)) {
    fetch('/api/vitals', {body, method: 'POST', keepalive: true});
  }
}
```

Each callback can fire more than once, or only when the page is hidden. CLS and INP, for example, report their final values when the user leaves the page. Report each value as it arrives, and deduplicate on your server by `metric.id`.

## Collect metrics on your server

Add an endpoint to your app's [Hono server](./hono.md), before the catch-all route that renders your app:

```tsx title="server.tsx"
app.post('/api/vitals', async (c) => {
  const metric = await c.req.json();

  // Forward to your analytics or observability tool of choice.
  console.log('[web-vitals]', metric);

  return c.body(null, 204);
});
```

`navigator.sendBeacon()` sends its body with a `text/plain` content type, so `c.req.json()` (which parses the body as JSON no matter what the header says) is a better fit than a middleware that checks `Content-Type`.

## Sending metrics to a third-party service

If you'd rather send metrics straight to an analytics provider from the browser, update the `Content-Security-Policy` in your template's `server.tsx`. It only allows connections to your own origin by default. Add the provider's origin to `connectSources`:

```tsx title="server.tsx"
'Content-Security-Policy': ContentSecurityPolicyHeader.stringify({
  defaultSources: ["'self'"],
  connectSources: ["'self'", 'https://analytics.example.com'],
  // ...the rest of the template's directives
}),
```

## Gotchas

- **Don't measure during server rendering.** `web-vitals` relies on browser performance APIs. If you measure from inside a component instead of the browser entry, start it in a `useEffect()` so it never runs on the server.
- **Measure production builds.** Development builds are unminified and served by Vite, so their numbers don't reflect what users experience. Run `pnpm build` and test the production server.
- **FID is gone.** First Input Delay was replaced by INP as a Core Web Vital, and recent versions of `web-vitals` removed `onFID()`. Use `onINP()` instead.

## Next steps

- Track client-side navigation timing with Quilt's [performance utilities](../features/performance.md).
- Learn about [async components](../features/async.md) and route preloading to improve LCP.
- Read web.dev's guides to optimizing [LCP](https://web.dev/articles/optimize-lcp), [INP](https://web.dev/articles/optimize-inp), and [CLS](https://web.dev/articles/optimize-cls).
