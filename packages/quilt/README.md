# `@quilted/quilt`

The main entry point for Quilt apps: one package that gathers Quilt’s small, focused Preact libraries for routing, HTML, data fetching, localization and more.

## Installation

```bash
# npm
npm install @quilted/quilt --save
# pnpm
pnpm add @quilted/quilt
# yarn
yarn add @quilted/quilt
```

The quickest way to get a project that uses this package is to create one from a template:

```bash
pnpm create @quilted app
```

See the [getting started guide](../../documentation/getting-started.md) for details.

## Usage

`@quilted/quilt` has no meaningful root export. Instead, each feature lives in its own entry point, and each entry point re-exports one of Quilt’s smaller packages. Import from the entry point for the feature you need, so bundlers only include what you use.

| Entry point                                       | What it provides                                                                   | Re-exports                                                                       |
| ------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `@quilted/quilt/context`                          | `QuiltFrameworkContext`, `useQuiltContext()`, `createOptionalContext()`            | [`@quilted/preact-context`](../preact-context)                                   |
| `@quilted/quilt/browser`                          | `BrowserApp`, `<Title>`, `<Meta>`, `<Favicon>`, `useSerialized()`, cookies         | [`@quilted/preact-browser`](../preact-browser)                                   |
| `@quilted/quilt/server`                           | `renderAppToHTMLResponse()`, response headers, `<NotFound>`, asset helpers         | `@quilted/preact-browser/server`, `@quilted/assets`                              |
| `@quilted/quilt/navigation`                       | `Navigation`, `<Routes>`, `<Link>`, `useNavigate()`, `useRouteData()`              | [`@quilted/preact-router`](../preact-router)                                     |
| `@quilted/quilt/localize`                         | `Localization`, `useLocale()`, `useLocalizedFormatting()`, localized routing       | [`@quilted/preact-localize`](../preact-localize)                                 |
| `@quilted/quilt/async`                            | `useAsync()`, async components and modules                                         | [`@quilted/preact-async`](../preact-async)                                       |
| `@quilted/quilt/graphql`                          | `GraphQLClient`, `useGraphQLQuery()`, `useGraphQLMutation()`                       | [`@quilted/preact-graphql`](../preact-graphql)                                   |
| `@quilted/quilt/signals`                          | `signal()`, `useSignal()`, `useComputed()`, `eventTargetSignal()`                  | [`@quilted/preact-signals`](../preact-signals), `@quilted/events/signals`        |
| `@quilted/quilt/performance`                      | `createPerformance()`, `usePerformanceNavigation()`                                | [`@quilted/preact-performance`](../preact-performance)                           |
| `@quilted/quilt/threads`                          | `createWorker()`, `ThreadWebWorker`, `useThreadWorker()`                           | [`@quilted/threads`](../threads), [`@quilted/preact-workers`](../preact-workers) |
| `@quilted/quilt/events`                           | `EventEmitter`, `on()`, `once()`, abort helpers                                    | [`@quilted/events`](../events)                                                   |
| `@quilted/quilt/assets`                           | `BrowserAssets` types and asset helpers                                            | [`@quilted/assets`](../assets)                                                   |
| `@quilted/quilt/hono`, `@quilted/quilt/hono/node` | Helpers for serving Quilt apps with Hono                                           | [`@quilted/hono`](../hono)                                                       |
| `@quilted/quilt/graphql/server`                   | `createGraphQLSchema()`, `createGraphQLResolverBuilder()`                          | `@quilted/graphql/server`                                                        |
| `@quilted/quilt/env`                              | The `EnvironmentVariables` interface, for typing `quilt:module/env`                | —                                                                                |
| `@quilted/quilt/modules`                          | Type declarations for `quilt:module/*` and imported asset files (`*.png`, `*.css`) | —                                                                                |

### Providing context to your app

Wrap your app in `QuiltFrameworkContext`, passing the app-wide objects that Quilt’s hooks read:

```tsx
import {QuiltFrameworkContext} from '@quilted/quilt/context';
import {Routes} from '@quilted/quilt/navigation';

export function App({context}: {context: AppContext}) {
  return (
    <QuiltFrameworkContext
      navigation={context.navigation}
      localization={context.localization}
      graphql={context.graphql}
    >
      <Routes list={routes} context={context} />
    </QuiltFrameworkContext>
  );
}
```

`QuiltFrameworkContext` accepts `navigation`, `localization`, `browser`, `assets`, `performance`, `async` and `graphql` props. It sets the `lang` and `dir` attributes on `<html>` from the `Localization`, and serializes the navigation, async and GraphQL caches during server rendering so the browser can reuse them. Pass `serialize={false}` to handle that yourself.

### Rendering in the browser and on the server

```tsx title="browser.tsx"
import {BrowserApp} from '@quilted/quilt/browser';

const context = new BrowserAppContext();
const app = new BrowserApp(<App context={context} />, {context});

await app.hydrate();
```

```tsx title="server.tsx"
import {renderAppToHTMLResponse} from '@quilted/quilt/server';
import {BrowserAssets} from 'quilt:module/assets';

const assets = new BrowserAssets();

export async function handle(request: Request) {
  return renderAppToHTMLResponse(
    <App context={new ServerAppContext(request)} />,
    {
      request,
      assets,
    },
  );
}
```

### Testing

The testing entry points install Quilt’s Vitest matchers when you import them:

- `@quilted/quilt/testing` re-exports [`@quilted/preact-testing`](../preact-testing) and registers matchers like `toContainPreactComponent()`.
- `@quilted/quilt/context/testing` provides `QuiltFrameworkTestContext`, which supplies a test navigation, localization and browser.
- `@quilted/quilt/navigation/testing` provides `TestNavigation`, and `@quilted/quilt/browser/testing` provides `TestBrowser`.
- `@quilted/quilt/graphql/testing` provides `GraphQLController`, `createGraphQLFiller()` and `GraphQLTesting`, and registers GraphQL matchers.

```tsx
import {render} from '@quilted/quilt/testing';
import {QuiltFrameworkTestContext} from '@quilted/quilt/context/testing';
import {TestNavigation} from '@quilted/quilt/navigation/testing';

const navigation = new TestNavigation('https://example.com/products');

const page = render(
  <QuiltFrameworkTestContext navigation={navigation}>
    <Products />
  </QuiltFrameworkTestContext>,
);
```

## Learn more

- [Getting started](../../documentation/getting-started.md)
- [App conventions](../../documentation/projects/apps/conventions.md)
- [Routing](../../documentation/features/routing.md), [HTML document](../../documentation/features/html.md) and [server rendering](../../documentation/features/server-rendering.md)
- [Testing with Vitest](../../documentation/build-tools/vitest.md)
