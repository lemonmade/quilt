# Quilt application conventions

The entry files, top-level directories, and import aliases that Quilt’s app templates use, and why they’re organized that way.

None of these conventions are required: Quilt finds your entry files by name or from your `package.json`, and you can organize the rest of your code however you like. Following them makes it easier to move between Quilt projects, and some of them, like the `shared` directory, get special treatment in [browser builds](./browser.md#dependency-bundles).

## Entry files

A Quilt app created from the “basics” [template](../../getting-started.md#app-templates) has these files at its root:

| File               | Purpose                                                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `App.tsx`          | The root `App` component, which provides app-wide context and declares your routes. It’s rendered on both sides.                 |
| `browser.tsx`      | The [browser entry](./browser.md#browser-entrypoint), which hydrates the server-rendered HTML.                                   |
| `browser.css`      | Global styles, imported by `browser.tsx`.                                                                                        |
| `server.tsx`       | The [server entry](./server.md): a Hono app that server-renders `App`, and where you add API routes.                             |
| `vite.config.js`   | Configures the [development server](../../features/developing/apps.md) and tests with `quiltApp()` from `@quilted/vite/app`.     |
| `rollup.config.js` | Configures the production build with `quiltApp()` from `@quilted/rollup/app`.                                                    |
| `tsconfig.json`    | Extends Quilt’s shared TypeScript configuration, and declares the `~/` [import aliases](#import-aliases).                        |
| `package.json`     | Points to the browser and server entries in its `exports` field, and lists your [browser targets](./browser.md#browser-targets). |

Typically, only these entry files import from the [`features`](#features) and [`foundation`](#foundation) directories: `App.tsx` sets up the pages of your app, and `server.tsx` sets up its backend routes.

## Top-level directories

The app templates organize the rest of their code into a few top-level directories:

- [`context/`](#context) contains the app-wide context shared by the browser and server.
- [`features/`](#features) contains the code that renders individual pages of your application.
- [`foundation/`](#foundation) contains global code used to render the overall HTML page.
- [`tests/`](#tests) contains code used across your application’s tests.

Two more directories are useful as your app grows:

- [`shared/`](#shared) contains code used across many parts of your application.
- [`server/`](#server) contains server-only code.

Inside these directories, the templates group code by “domain”. Each domain has a TypeScript file that exports what the rest of the app needs, next to a directory that holds the implementation:

```
features/
├── home.ts
└── home/
    ├── Home.tsx
    ├── Home.module.css
    └── tests/
        └── Home.test.tsx
```

### `context/`

The `context` directory defines the object that holds your app’s global state, like its [`Navigation`](../../features/routing.md) and [`Localization`](../../features/localization.md) instances. The templates split it into a few files:

- `types.ts` declares the `AppContext` interface.
- `browser.ts` and `server.ts` create the context for each environment. For example, the server version reads the locale from the request’s `Accept-Language` header.
- `preact.ts` creates the Preact context that provides it to your components, and a `useAppContext()` hook to read it.
- `navigation.ts` creates a `route()` function that knows the type of your context, so your [route loaders](../../features/routing.md#loading-data-for-a-route) get a typed `context` argument.

```ts title="context/browser.ts"
import {Navigation} from '@quilted/quilt/navigation';
import {Localization} from '@quilted/quilt/localize';

import type {AppContext} from './types.ts';

export class BrowserAppContext implements AppContext {
  readonly navigation: Navigation;
  readonly localization: Localization;

  constructor() {
    this.navigation = new Navigation();
    this.localization = new Localization(navigator.language);
  }
}
```

Files in this directory are available under the `~/context/` [import alias](#import-aliases).

### `features/`

The `features` directory contains the one-off components and utilities used to render individual pages of your application. Most of the code that makes your application special will likely be in this directory.

Group your features by the important domains your application operates on, with a TypeScript file at the root of the directory for each one. For example, you might group all the pages related to user accounts into an `accounts` domain:

```
features/
├── accounts.ts
└── accounts/
    ├── AccountHome.tsx
    ├── LogIn.tsx
    └── Settings.tsx
```

The domain’s root file usually exports [async components](../../features/async.md#asynchronous-components), so each page’s code is only loaded when it’s needed:

```ts title="features/accounts.ts"
import {AsyncComponent} from '@quilted/quilt/async';

export const AccountHome = AsyncComponent.from(
  () => import('./accounts/AccountHome.tsx'),
);

export const LogIn = AsyncComponent.from(() => import('./accounts/LogIn.tsx'));

export const Settings = AsyncComponent.from(
  () => import('./accounts/Settings.tsx'),
);
```

Each page component is the default export of its file. `App.tsx` imports these async components to declare its routes.

### `foundation/`

The `foundation` directory contains components that aren’t related to any one page. The templates use it for:

- `foundation/html.ts`, which exports a `Head` component that sets the default [title, favicon, and other `<head>` tags](../../features/html.md).
- `foundation/frame.ts`, which exports a `Frame` component: the UI that wraps every page, including a `Suspense` boundary for async pages.

Because only `App.tsx` is expected to import this code, there is no import alias for `foundation`.

### `tests/`

The `tests` directory contains test utilities shared across your application. The templates use it to export a `renderApp()` function, which renders a component with test versions of your app’s context, like a `TestNavigation` and a `TestBrowser`:

```tsx title="features/home/tests/Home.test.tsx"
import {describe, it, expect} from 'vitest';

import {renderApp} from '~/tests/render.ts';

import Home from '../Home.tsx';

describe('<Home />', () => {
  it('includes a welcome message', async () => {
    const home = await renderApp(<Home />);
    expect(home).toContainPreactText('Hello world!');
  });
});
```

Files in this directory are available under the `~/tests/` [import alias](#import-aliases). The tests themselves live next to the code they test, either in a nested `tests` directory or as a `.test.tsx` file alongside it.

### `shared/`

`shared` is a directory for components and utilities used by many parts of your application. Group shared code by its broad domain, and try to keep the number of domains small. Each domain can export everything the rest of your app needs to work with it: types, helper functions, constants, components, and more.

```
shared/
├── cart.ts
└── cart/
    ├── add-to-cart.ts
    ├── add-to-cart.test.ts
    ├── remove-from-cart.ts
    └── types.ts
```

```ts title="shared/cart.ts"
export * from './cart/types.ts';
export {addToCart} from './cart/add-to-cart.ts';
export {removeFromCart} from './cart/remove-from-cart.ts';
```

Quilt’s browser build gives each domain in `shared` its own [bundle](./browser.md#dependency-bundles), so code that many pages depend on can be cached separately from the pages themselves.

The templates don’t include a `shared` directory. When you add one, add a `~/shared/*` [import alias](#import-aliases) for it too.

### `server/`

The `server` directory holds server-only code, like API handlers or database access, that your `server.tsx` imports. For example, the GraphQL template keeps its GraphQL resolvers in `server/graphql.ts`. There is no prescribed structure for this directory, and because only `server.tsx` is expected to import it, there is no import alias for it.

## Import aliases

The templates declare import aliases in their `tsconfig.json`, so you can import shared code without long relative paths:

```json title="tsconfig.json"
{
  "extends": "@quilted/typescript/tsconfig.project.json",
  "compilerOptions": {
    "jsxImportSource": "preact",
    "paths": {
      "~/context/*": ["./context/*"],
      "~/tests/*": ["./tests/*"]
    }
  }
}
```

Quilt’s Vite and Rollup plugins read the `paths` in your `tsconfig.json`, so these aliases work in development, tests, and production builds without any other configuration. To add an alias for a `shared` directory, add another entry:

```json title="tsconfig.json"
{
  "compilerOptions": {
    "paths": {
      "~/context/*": ["./context/*"],
      "~/shared/*": ["./shared/*"],
      "~/tests/*": ["./tests/*"]
    }
  }
}
```

Then import from it anywhere in your app:

```ts
import {addToCart, type Cart} from '~/shared/cart.ts';
```

## Common file names

- **Components** use `PascalCase` file names that match the component they export, like `Home.tsx` or `Frame.tsx`.
- **Styles** for a component use [CSS modules](../../features/styles.md) named after it, like `Home.module.css`.
- **Domain entry files** use `kebab-case` names, like `features/home.ts` or `shared/cart.ts`, and re-export from a directory with the same name.
- **Tests** end in `.test.ts` or `.test.tsx`.
