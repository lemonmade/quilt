# Routing

Declare your app’s routes as plain data, load data for each route, and navigate between them with Quilt’s component-based router.

Once your application has more than a single page, you need some way of declaring what pages should be visible. In web applications, we usually use the URL of the browser to control what pages are displayed with the help of a “router”. Quilt provides a powerful router, built on top of the [browser’s `URL` object](https://developer.mozilla.org/en-US/docs/Web/API/URL), that is designed to be composable and type-safe.

The routing APIs in this guide come from `@quilted/quilt/navigation`, which re-exports [`@quilted/preact-router`](/packages/preact-router).

## Getting started

Quilt’s router keeps track of the current URL in a `Navigation` object. You create one, and provide it to your app by passing it to `QuiltFrameworkContext`. Then, render a `Routes` component with the list of routes for your app:

```tsx title="App.tsx"
import {useMemo} from 'preact/hooks';
import {Navigation, Routes} from '@quilted/quilt/navigation';
import {QuiltFrameworkContext} from '@quilted/quilt/context';
import {useBrowserDetails} from '@quilted/quilt/browser';

const routes = [
  {match: '/', render: <Home />},
  {match: 'products', render: <Products />},
];

export default function App() {
  // During server rendering, this is the URL of the request. In the
  // browser, it's the URL of the current page.
  const browser = useBrowserDetails({optional: true});
  const navigation = useMemo(() => new Navigation(browser?.request.url), []);

  return (
    <QuiltFrameworkContext navigation={navigation}>
      <Routes list={routes} />
    </QuiltFrameworkContext>
  );
}

function Home() {
  return <div>Welcome!</div>;
}

function Products() {
  return <div>Products will be listed here.</div>;
}
```

The “basics” [app template](../getting-started.md#app-templates) sets this up for you. It creates its `Navigation` as part of the app context: on the server, with `new Navigation(request.url)`, and in the browser, with `new Navigation()`, which reads the current URL. See [conventions](../projects/apps/conventions.md#context) for details.

To keep things short, the rest of the examples in this guide only show the list of routes. Assume they are rendered with `<Routes list={routes} />`, inside a `QuiltFrameworkContext` that provides a `Navigation`.

## Components instead of file-based routing

Frameworks like [Next.js](https://nextjs.org/docs/app/building-your-application/routing), [Remix](https://remix.run), [Astro](https://docs.astro.build/en/guides/routing/), and others use a technique called “file-based routing”. In this technique, there is a special directory in your application (usually `pages` or `app`), and the framework expects you to use a specific file naming system to describe what files are rendered for what paths. This technique is very popular, and can reduce a lot of boilerplate for applications that follow a conventional routing scheme.

Quilt **does not** implement file-based routing; there is no special routing-related directory. Routes are plain objects that you declare in code, and render with the `Routes` component or the `useRoutes()` hook.

File-based routing has several benefits that you do not get with Quilt’s approach:

- Developers do not need to edit any centralized file to add new routes. Just add a new file and you’re done!
- Because file-based routing frameworks know up-front what routes you have in your application, they can optimize some runtime behaviors automatically, like loading the data for all matched routes as early as possible.
- Your application’s asset bundles can be split on route boundaries automatically.

Quilt’s component-based routing makes a different set of tradeoffs:

- Quilt is a [“component-first” framework](../priorities.md#component-first), which means all components in the app have the same capabilities, and can be freely composed. In most file-based routing setups, route components are in some way “special”, and you need extra conventions or configuration for common composition patterns, like layouts that wrap some of your routes.
- It is usually impossible to use file-based routing to build an application where the routing scheme is dynamic, based on the data fetched by the application. For example, Shopify’s checkout has a variable number of pages, and different content on each page, depending on the items in a buyer’s cart and the shop’s checkout configuration. When routes are declared in application code, you can make them as dynamic as you like.
- Declaring routes in code lets you attach additional behavior to them, like [loading data](#loading-data-for-a-route) and [preloading code](#route-based-preloading), right next to the route.
- You do not need to follow any file naming conventions for routes or other routing-related components, like layouts.

If you want to use file-based routing, you should use a framework that provides first-class support for it instead of Quilt.

## Declaring routes

To declare routes for your application, you create a list of route definitions that indicate when a route should match, and what it should render when it matches. Then, pass the list to the `Routes` component:

```tsx
import {Routes} from '@quilted/quilt/navigation';

const routes = [
  {match: '/', render: <Home />},
  {match: 'products', render: <Products />},
];

function MyRoutes() {
  return <Routes list={routes} />;
}
```

You can also use the `useRoutes()` hook, which returns the rendered element for the matching route. This is handy when you want to render the routes inside other UI, like a frame that is visible on every page:

```tsx
import type {RenderableProps} from 'preact';
import {Link, useRoutes} from '@quilted/quilt/navigation';

function App() {
  const routes = useRoutes([
    {match: '/', render: <Home />},
    {match: 'products', render: <Products />},
  ]);

  return <Frame>{routes}</Frame>;
}

function Frame({children}: RenderableProps<{}>) {
  return (
    <div>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/products">Products</Link>
      </nav>
      <main>{children}</main>
    </div>
  );
}
```

Quilt also exports a `route()` helper. It returns the same object you would write by hand, but gives TypeScript more information about the route, like the type of its `matched` value:

```tsx
import {route} from '@quilted/quilt/navigation';

const routes = [
  route('/', {render: <Home />}),
  route('products', {render: <Products />}),
];
```

Define your list of routes outside of your components when you can. When you pass a new array on every render, Quilt matches the URL against the new list each time. This is how you make routes that change based on data, like whether a user is logged in:

```tsx
import {useRoutes} from '@quilted/quilt/navigation';
import {useCookie} from '@quilted/quilt/browser';

function AppRoutes() {
  const user = useCookie('user');

  return useRoutes([
    {
      match: 'me',
      render: user ? <AccountWithUser user={user} /> : <AccountWithoutUser />,
    },
  ]);
}
```

You can also pass a [signal](../integrations/preact-signals.md) of routes to `Routes` or `useRoutes()`. When the signal changes, Quilt matches the URL against the new list without re-rendering the component that declared them.

### Controlling when routes match

The `match` property describes whether a given route matches the current URL. Quilt loops through the list of route definitions, and picks the first one that matches. Matches can be defined in a number of different formats:

- **Strings**, which must match the entire pathname, ignoring any trailing slash (see [pathname normalization](#pathname-normalization)). A leading slash is optional: `'products'` and `'/products'` match the same URLs. A string can include multiple path segments, like `'products/featured'`. Use `'/'` to match the root of your app.

  ```tsx
  const routes = [
    {match: '/', render: <Home />},
    {match: 'products', render: <Products />},
    // You could also have provided this match with the leading slash:
    // {match: '/products', render: <Products />},
  ];
  ```

- **A single segment pattern**, a string that starts with `:` (or `/:`), like `':handle'`. It matches exactly one path segment, whatever its value. The name after the `:` is only for readability; the matched segment is available as the route’s `matched` value (see [rendering matched routes](#rendering-matched-routes)).

  ```tsx
  const routes = [
    {match: '/', render: <ProductList />},
    // Matches `/my-product`, but not `/my-product/variants`
    {match: ':handle', render: (_, {matched}) => <Product handle={matched} />},
  ];
  ```

- **Regular expressions**, which must match the entire pathname. Regular expressions let you define “dynamic routes”, which can match many different URLs. As with strings, your regular expressions can omit the leading slash.

  ```tsx
  const routes = [
    {match: '/', render: <Home />},
    // This route matches paths like '/products/1', '/products/2', ...
    {match: /products\/\d+/, render: <Product />},
  ];
  ```

- **Arrays** of strings or regular expressions. The route matches if any of them match.

  ```tsx
  const routes = [{match: ['products', 'items'], render: <Products />}];
  ```

- **`'*'`, `true`, or no `match` at all**. These routes always match, no matter what the current URL is. This makes them ideal for [layouts](#child-routes) and for [fallback routes](#handling-urls-that-dont-match), like custom 404 pages. Because they always match, fallback routes should come _last_ in the list.

  ```tsx
  import {NotFound} from '@quilted/quilt/server';

  const routes = [
    {match: 'prize', render: <Prize />},
    {match: '*', render: <NoPrize />},
  ];

  function NoPrize() {
    return (
      <>
        <NotFound />
        <div>Better luck next time!</div>
      </>
    );
  }
  ```

### Rendering matched routes

So far, our routes have used a `render` key with a Preact element. When the route matches, Quilt renders this element.

`render` can also be a function. A `render` function is only called when the route matches, and should return a Preact element. Its first argument is the route’s rendered [child routes](#child-routes) (or `null`, if it has none), and the second is a navigation entry with details about the match:

- `matched` is the part of the pathname that this route matched. For a string match, it is a string, which includes the leading `/` only if your `match` did. For a regular expression, it is the [match array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/exec#return_value) returned by the regular expression, so you can read capture groups from it. For a fallback route, it is the rest of the pathname, without a leading slash.
- `consumed` is the part of the pathname that has been matched by this route and its parents.
- `request` is the current navigation request. `request.url` is the full current `URL`, and `request.state` is its [history state](#passing-state-between-routes).
- `data` and `input` are the route’s [loaded data](#loading-data-for-a-route) and [input](#loading-data-that-depends-on-the-url).

```tsx
import {NotFound} from '@quilted/quilt/server';

const routes = [
  {
    match: /\d+/,
    render: (_, {matched}) => <LuckyNumber number={matched[0]} />,
  },
  {
    match: '*',
    render: (_, {matched}) => <NoLuckyNumber path={matched} />,
  },
];

function LuckyNumber({number}: {number: string}) {
  return <div>Lucky number {number}!</div>;
}

function NoLuckyNumber({path}: {path: string}) {
  return (
    <>
      <NotFound />
      <div>
        There’s nothing lucky available at {path}. Try looking for numbers
        instead!
      </div>
    </>
  );
}
```

Routes re-render whenever the current URL changes, so you can read `request.url` in a `render` function to access other parts of the URL, like the search params, and pass them to your components as props.

### Allowing inexact matches

By default, a route without children is an “exact” match: it only renders if the `match` property matches the entire remaining pathname. You can make it so that the pathname only needs to _start_ with the `match` by passing `exact: false`. Inexact matches still need to end on a path separator (either the `/` character, or the end of the path).

```tsx
import {Link} from '@quilted/quilt/navigation';

const routes = [
  {
    // Because this match doesn't need to be exact, this route renders for
    // `/products`, `/products-legacy`, `/products/search`, and any other
    // sub-paths of `/products` or `/products-legacy`. It does **not** match
    // `/products-list`, because matches must end on a path separator.
    match: /products(-legacy)?/,
    exact: false,
    // `matched` only contains the part of the pathname that matched. There
    // could be more to the pathname than that, since we allow inexact matches!
    render: (_, {matched}) =>
      matched[0] === 'products-legacy' ? <ProductsLegacy /> : <Products />,
  },
];

function ProductsLegacy() {
  return (
    <div>
      We’ve built a <Link to="/products">new-and-improved product list</Link>{' '}
      that we’d love you to try!
    </div>
  );
}
```

When you allow inexact matches, the components you render for the route can themselves call `useRoutes()` to declare additional matches on the _rest_ of the pathname. This is one way to implement nested routes, which we’ll discuss next.

### Child routes

You can nest routes as deeply as you like by passing a `children` property on your route definition. This property is an array of route definitions, just like the one you pass to `Routes`. When a route has `children`:

- The route is an inexact match by default, as if you had set `exact: false`, so the child routes can match additional parts of the path.
- When the route matches, Quilt tests its child routes, in order, against the **remaining part** of the path. A leading slash in a child’s `match` is relative to the parent, too: a `'/b'` child of an `'a'` route matches `/a/b`.
- Each route’s `matched` value only includes the part of the pathname it matched, excluding the parts matched by parent routes. Use `consumed` for the full path matched so far.

These features are a key part of Quilt’s router. You can split your routes up into their individual parts, extract useful information out of the URL, and pass it to your components as props:

```tsx
const routes = [
  {
    match: 'shows',
    children: [
      // Renders for the “root” route, which in this case is `/shows`, since
      // we are nested under a `shows` match. You can also use `''` here.
      {match: '/', render: <ShowList />},
      {
        // Matches a single additional path segment, like `/shows/kims-convenience`
        // (in that case, `matched` is `'kims-convenience'`).
        match: ':handle',
        render: (_, {matched}) => <ShowDetails handle={matched} />,
      },
    ],
  },
];

function ShowList() {
  return <div>Let’s find you something to watch...</div>;
}

function ShowDetails({handle}: {handle: string}) {
  return <div>Here’s some information about {handle}...</div>;
}
```

When a route has `children` but no `render`, it just renders its matched child. To render some UI around the child routes, like a layout that persists across all of them, add a `render` function. Its first argument is the rendered child route, so make sure you include it in your output:

```tsx
import type {RenderableProps} from 'preact';
import {Link} from '@quilted/quilt/navigation';

const routes = [
  {
    match: 'shows',
    // `children` is either `ShowList` or `ShowDetails`, depending on the URL.
    // If no child matches, it is `null`.
    render: (children) => <ShowLayout>{children}</ShowLayout>,
    children: [
      {match: '/', render: <ShowList />},
      {
        match: ':handle',
        render: (_, {matched}) => <ShowDetails handle={matched} />,
      },
    ],
  },
];

function ShowLayout({children}: RenderableProps<{}>) {
  return (
    <div>
      <Link to="/shows">Shows</Link>
      <div>{children}</div>
    </div>
  );
}
```

If `render` is an element instead of a function, Quilt passes the matched child route to it as `children`, so `render: <ShowLayout />` would work the same way as the example above.

A route that always matches (`match: '*'`) doesn’t consume any of the pathname, which makes it a good way to wrap a layout around your whole app. The app templates do this to render a `Frame` around every page:

```tsx
const routes = [
  {
    match: '*',
    render: (children) => <Frame>{children}</Frame>,
    children: [
      {match: '/', render: <Home />},
      {match: '*', render: <NotFound />},
    ],
  },
];
```

#### Nesting routes across components

Instead of declaring child routes, you can split nested routes across components. When a component rendered by a route calls `useRoutes()`, its routes are only tested **against the part of the pathname its parent routes have not matched yet**.

Here’s the same routing structure as the earlier example, built with nested `useRoutes()` calls instead of child routes:

```tsx
import {useRoutes} from '@quilted/quilt/navigation';

const routes = [
  {
    match: 'shows',
    // Needs to allow inexact matches, so that we can match against the
    // rest of the path in our `Shows` component.
    exact: false,
    render: <Shows />,
  },
];

function Shows() {
  const routes = useRoutes([
    {match: '/', render: <ShowList />},
    {
      match: ':handle',
      render: (_, {matched}) => <ShowDetails handle={matched} />,
    },
  ]);

  return <ShowLayout>{routes}</ShowLayout>;
}
```

This approach is useful when nested routes live in a different bundle (using [async components](./async.md)), or depend on data in a complex way. However, Quilt can only start [loading data](#loading-data-for-a-route) for routes it knows about. Routes declared inside a component aren’t discovered until that component renders, so their data starts loading later than child routes declared up front.

### Redirecting from one route to another

> [!NOTE]
> In general, we recommend implementing redirects somewhere earlier in the network stack, before your application is rendered at all, like in your Hono server. While Quilt supports redirects during rendering, rendering your application is a slow way to discover that you need to redirect the user. We only recommend the features described below when redirects are tied to the data you fetch for the rest of your application.

Sometimes, you need to redirect the user from one route to another. Maybe you’ve changed the path a feature is available at, or you want to redirect common misspellings of a route to the correct spot. Use the route’s `redirect` property:

```tsx
const routes = [
  {match: 'products', render: <Products />},
  {match: 'product', redirect: '/products'},
];
```

You can also render the `Redirect` component, which is useful when the redirect depends on something your component knows, like data it loaded:

```tsx
import {Redirect} from '@quilted/quilt/navigation';

const routes = [
  {match: 'products', render: <Products />},
  {match: 'product', render: <Redirect to="/products" />},
];
```

When a redirect is rendered on the server, Quilt stops rendering, and responds with a `302` status code and a `Location` header pointing at the resolved URL. To use a different status code, see [performing HTTP redirects](./http.md#performing-http-redirects).

> [!WARNING]
> Redirects work by throwing a `Response` object, which only server rendering handles. If a client-side navigation reaches a route that redirects, the error isn’t caught. Make sure the links in your app point at the final URL, or redirect in the browser by calling [`navigate()`](#navigating-programmatically) with `{replace: true}`.

The `redirect` property and the `to` prop of `Redirect` accept the same values as the [`Link` component’s `to` prop](#navigating-between-routes): an absolute path, which is relative to the root of your app; a relative path (without a leading `/`), which is relative to the current URL; a `URL` object; an object with optional `path`, `search`, and `hash` keys; or a function that takes the current URL, and returns any of the above.

All of these redirects would go to `/redirected`:

```tsx
const routes = [
  {
    match: '/',
    redirect: '/redirected',
    // or redirect: 'redirected',
    // or redirect: {path: '/redirected'},
    // or redirect: (currentURL) => new URL('/redirected', currentURL),
  },
  {match: 'redirected', render: <div>Redirected!</div>},
];
```

### Handling URLs that don’t match

If no route matches the current URL, `Routes` renders nothing. To render a custom “not found” page, add a fallback route at the end of your list, and render the `NotFound` component from `@quilted/quilt/server` to set a `404` status code during server rendering:

```tsx
import {NotFound} from '@quilted/quilt/server';

const routes = [
  {match: 'prize', render: <Prize />},
  {match: '*', render: <NoPrize />},
];

function NoPrize() {
  return (
    <>
      <NotFound />
      <div>Better luck next time!</div>
    </>
  );
}
```

Fallback routes only apply to the list they are declared in. If a parent route matches, but none of its children do, Quilt does not go back “up the stack” to try the parent’s siblings. The parent renders with `null` as its children instead. To handle unmatched URLs under a parent route, add a fallback route to its children, too:

```tsx
const routes = [
  {
    match: 'shows',
    children: [
      {match: '/', render: <ShowList />},
      // Without this route, `/shows/abc` would render nothing.
      {match: '*', render: <NoPrize />},
    ],
  },
  {match: '*', render: <NoPrize />},
];
```

## Loading data for a route

Most pages need some data before they can render. A route’s `load` function loads that data as soon as the route matches. Quilt suspends rendering the route until `load` resolves, and then makes the result available to the route’s components:

```tsx
import {useRouteData} from '@quilted/quilt/navigation';

interface ProductData {
  title: string;
}

const routes = [
  {
    match: ':handle',
    async load({matched}): Promise<ProductData> {
      const response = await fetch(
        `https://example.com/api/products/${matched}`,
      );
      return response.json();
    },
    render: <Product />,
  },
];

function Product() {
  const product = useRouteData<ProductData>();
  return <h1>{product.title}</h1>;
}
```

Read the loaded data with the `useRouteData()` hook in any component rendered by the route, or from the `data` property of the navigation entry passed to a `render` function:

```tsx
const routes = [
  {
    match: '/',
    load: () => fetchGreeting(),
    render: (_, {data}) => <div>{data.greeting}</div>,
  },
];
```

When several nested routes match, Quilt starts all of their `load` functions in parallel, before rendering any of them.

Route loaders work with server rendering. On the server, Quilt waits for each matched route’s data before sending the HTML. When you pass your `Navigation` to `QuiltFrameworkContext`, it serializes the loaded data into the HTML document and restores it in the browser, so hydration doesn’t need to load it again. Quilt also caches loaded data by route, so navigating back to a route you’ve already visited reuses its data.

### Loading data that depends on the URL

Quilt caches each route’s loaded data by the route’s [key](#controlling-when-routes-remount), which defaults to the part of the pathname the route matched. If your data depends on other parts of the URL, like search params, include them in the route’s `key`, so each distinct value is loaded separately. You can also compute the details `load` needs with an `input` function. The result is available as `input` on the navigation entry passed to `load`:

```tsx
const routes = [
  {
    match: 'search',
    key: ({request}) => ['search', request.url.searchParams.get('q')],
    input: ({request}) => ({query: request.url.searchParams.get('q') ?? ''}),
    async load({input}) {
      return searchProducts(input.query);
    },
    render: <SearchResults />,
  },
];
```

Changing a route’s key also [remounts](#controlling-when-routes-remount) its components.

### Passing context to route loaders

`load` functions often need access to app-wide objects, like an API client. Pass a `context` to `Routes` (or as the `context` option of `useRoutes()`), and Quilt passes it as the second argument to each `load` function. Nested routes inherit the context of their parents:

```tsx
import {Routes} from '@quilted/quilt/navigation';

const routes = [
  {
    match: 'account',
    load: (_, context) => (context as AppContext).api.fetchAccount(),
    render: <Account />,
  },
];

function AppRoutes({context}: {context: AppContext}) {
  return <Routes list={routes} context={context} />;
}
```

To get the type of the context everywhere without annotating each `load` function, use `createContextRouteFunction()` to create a `route()` helper for your context. The app templates do this in `context/navigation.ts`:

```ts title="context/navigation.ts"
import {createContextRouteFunction} from '@quilted/quilt/navigation';

import type {AppContext} from './types.ts';

export const routeWithAppContext = createContextRouteFunction<AppContext>();
```

```tsx title="App.tsx"
import {routeWithAppContext} from './context/navigation.ts';

const routes = [
  routeWithAppContext('account', {
    // `context` is typed as `AppContext`
    load: (_, context) => context.api.fetchAccount(),
    render: <Account />,
  }),
];
```

### Route-based preloading

An important performance technique for JavaScript applications is [code splitting](https://developer.mozilla.org/en-US/docs/Glossary/Code_splitting): only loading the code for the features on the screen. Routes are an ideal place to split code, because users only see one route at a time. With Quilt, you split code on routes by rendering [async components](./async.md#asynchronous-components) for them:

```tsx
import {AsyncComponent} from '@quilted/quilt/async';

const Home = AsyncComponent.from(() => import('./Home.tsx'));
const Products = AsyncComponent.from(() => import('./Products.tsx'));

const routes = [
  // If `/` is rendered, only the code for `Home` is loaded; if `/products`
  // is rendered, only the code for `Products` is loaded.
  {match: '/', render: <Home />},
  {match: 'products', render: <Products />},
];
```

There’s a catch: in the browser, an async component’s code only starts loading when the component renders. If the route also loads data, the data loads first, and the code loads after, creating a network “waterfall”.

To avoid it, load the component’s code from the route’s `load` function. Quilt runs `load` as soon as the route matches, so the code and data load in parallel. The app templates do this for every page:

```tsx
import {AsyncComponent} from '@quilted/quilt/async';

const Product = AsyncComponent.from(() => import('./Product.tsx'));

const routes = [
  {
    match: ':handle',
    async load({matched}) {
      const [, product] = await Promise.all([
        Product.load(),
        fetchProduct(matched),
      ]);

      return product;
    },
    render: <Product />,
  },
];
```

To start loading the code for a page _before_ the user navigates to it, render the async component’s `Preload` component, like `<Product.Preload />`, somewhere on the current page. See [deferring asynchronous components](./async.md#deferring-asynchronous-components).

### Controlling when routes remount

Each matched route has a `key`. When you navigate, a route keeps its component state if its key stays the same, and remounts if its key changes. By default, the key is the part of the pathname the route consumed, so navigating from `/shows/a` to `/shows/b` remounts a `':handle'` route, while a layout route above it keeps its state.

To control this yourself, pass a `key`. It can be a string, an array, or a function that receives the navigation entry and returns a value. Route data is cached by key, too:

```tsx
const routes = [
  {
    match: /activity\/(?<id>[\w-]+)/,
    // Remount only when the activity ID changes
    key: ({matched}) => matched.groups?.id,
    render: (_, {matched}) => <Activity id={matched.groups!.id!} />,
  },
];
```

## Reading the current URL

It’s very common to read the current URL in application code. You may want to know the [query string parameters](https://developer.mozilla.org/en-US/docs/Web/API/URL/searchParams) that are currently set, or you may need to report changes in the URL to an analytics service. The `useCurrentURL()` hook gives components access to the current URL, and re-renders your component whenever it changes:

```tsx
import {useCurrentURL} from '@quilted/quilt/navigation';

export function CurrentSearch() {
  const currentURL = useCurrentURL();

  return <div>Current search: {currentURL.searchParams.get('search')}</div>;
}
```

`useCurrentURL()` returns a standard [`URL` object](https://developer.mozilla.org/en-US/docs/Web/API/URL). Treat it as read-only: changing its properties does not navigate. To change the URL, [navigate](#navigating-between-routes) instead.

For more details about the current navigation, use the `useNavigation()` hook to get the `Navigation` object. Its `currentRequest` property has the current `url`, the history `state`, and a unique `id` for the current entry in the browser’s history.

Inside a route, `useRouteNavigationEntry()` returns the navigation entry for the closest matched route, with the same `matched`, `consumed`, `request`, and `data` properties that are passed to `render` functions.

### Reading parts of the pathname as parameters

In many other routing systems, routes are declared using a special syntax that collects parts of the path into named “params”. For example, in [React Router](https://reactrouter.com), you might declare a `/:id` route, and read the `id` param in your component with a `useParams()` hook.

In Quilt, there are no named URL parameters. Instead, each route’s `matched` value contains the part of the URL it matched, and you pass the information your components need as props:

```tsx
import {Link} from '@quilted/quilt/navigation';

const routes = [
  {match: '/', render: <List />},
  {match: ':id', render: (_, {matched}) => <Detail id={matched} />},
];

function List() {
  // You would probably fetch this from a server, maybe with a route loader.
  const items = ['1', '2'];

  return (
    <ul>
      {items.map((item) => (
        <li key={item}>
          <Link to={item}>Go to item {item}</Link>
        </li>
      ))}
    </ul>
  );
}

function Detail({id}: {id: string}) {
  return <p>ID: {id}</p>;
}
```

For more complex patterns, use a regular expression with [named capture groups](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Named_capturing_group), and read them from `matched.groups`:

```tsx
const routes = [
  {
    match: /(?<year>\d{4})\/(?<slug>[\w-]+)/,
    render: (_, {matched}) => (
      <BlogPost year={matched.groups!.year!} slug={matched.groups!.slug!} />
    ),
  },
];
```

Not everyone will prefer Quilt’s approach, since a special syntax for extracting information from the path can be convenient. Quilt prefers this more explicit approach because it keeps your components’ props [type-safe](../priorities.md#type-safety).

## Navigating between routes

Declaring routes isn’t very useful if you can’t navigate between them. The most important way to navigate in a Quilt app is the `Link` component. It renders an HTML [anchor (`<a>`) element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a) that points at the URL you pass as the `to` prop. Because it renders a real link, `Link` works whether JavaScript has loaded on the page or not, which makes it ideal for any piece of UI that triggers navigation.

```tsx
import {Link} from '@quilted/quilt/navigation';

const routes = [
  {match: 'thing-one', render: <ThingOne />},
  {match: 'thing-two', render: <ThingTwo />},
];

function ThingOne() {
  return <Link to="/thing-two">Over to Thing Two!</Link>;
}

function ThingTwo() {
  return <Link to="/thing-one">Over to Thing One!</Link>;
}
```

> [!NOTE]
> Import `Link` from `@quilted/quilt/navigation`. The `Link` component from `@quilted/quilt/browser` is a different component, which adds a `<link>` tag to the document’s [`<head>`](./html.md#link-tags).

The `to` prop can be any of the following:

- A string. A string that starts with `/` is an absolute path, relative to the root of your app. A string that starts with `?` or `#` changes only the search or hash of the current URL. Any other string is a relative path, which is added to the end of the current URL’s pathname. A string with a protocol, like `https://example.com`, is used as-is.
- A `URL` object.
- An object with optional `path`, `search`, and `hash` fields. If `path` is omitted, the current URL’s pathname is used. `search` can be a string, a `URLSearchParams` object, or an object of search params.
- A function that accepts the current URL, and returns any of the other values above.

```tsx
import {Link} from '@quilted/quilt/navigation';

function MyComponent() {
  return (
    <>
      {/* Relative link, adds `/new` to the current path */}
      <Link to="new">To ./new</Link>

      {/* Absolute link, goes to /blog directly */}
      <Link to="/blog">To /blog</Link>

      {/* You can include the search and hash in relative and absolute strings */}
      <Link to="/blog?from=MyComponent#important-part">To /blog</Link>

      {/* Only changes the hash of the current URL */}
      <Link to="#comments">To the comments</Link>

      {/* You can also pass the URL parts as an object */}
      <Link
        to={{
          path: '/blog',
          hash: 'important-part',
          search: new URLSearchParams({from: 'MyComponent'}),
        }}
      >
        To /blog
      </Link>

      {/* A function that takes the current URL and returns any of the above */}
      <Link to={(currentURL) => new URL('new', currentURL)}>To ./new</Link>
    </>
  );
}
```

`Link` resolves the `to` prop into the `href` of the `<a>` element. When the user clicks it, `Link` navigates with the [History API](https://developer.mozilla.org/en-US/docs/Web/API/History_API), without a full-page reload. Quilt lets the browser handle the click instead when:

- The URL is on a different origin.
- The user holds a modifier key (<kbd>Shift</kbd>, <kbd>Ctrl</kbd>, or <kbd>Meta</kbd>).
- You pass a `target`, like `target="_blank"`.
- An `onClick` handler you passed calls `event.preventDefault()`.
- You pass the `external` prop. Use this to force a full-page navigation, like for a URL on the same domain that is served by a separate application.

```tsx
import {Link} from '@quilted/quilt/navigation';

function MyComponent() {
  return (
    <Link to="/a-page-served-by-a-separate-application" external>
      Learn more about shipping the org chart
    </Link>
  );
}
```

You can also pass any other prop (except `href`) that the `<a>` element supports to `Link`:

```tsx
import type {ComponentProps} from 'preact';
import {Link} from '@quilted/quilt/navigation';

function MyLink(props: ComponentProps<typeof Link>) {
  return <Link {...props} className="Link" data-custom-link />;
}
```

### Navigating programmatically

The `Link` component covers the common case for navigation: in response to user clicks and presses. Sometimes, you may want to navigate in response to other events. A common case is creating a resource: you make an API call to create it, and if that succeeds, navigate the user to a page for it.

The `useNavigate()` hook returns a function that navigates anywhere in your application. Its first argument accepts any of the values allowed in the `to` prop of `Link`:

```tsx
import {useNavigate} from '@quilted/quilt/navigation';

function CreateProduct() {
  const navigate = useNavigate();

  return (
    <ProductForm
      onSubmit={async (data) => {
        const result = await fetch('/api/products', {
          method: 'POST',
          body: JSON.stringify(data),
          headers: {'Content-Type': 'application/json'},
        });

        if (result.ok) {
          // Relative path, adds /success to the current path
          navigate('success');

          // or, an absolute path, goes directly to /success
          navigate('/success');

          // or, with a search string
          navigate('/success?from=Form');

          // or, as an object
          navigate({path: '/success', search: {from: 'Form'}});

          // or, a function that takes the current URL
          navigate((currentURL) => new URL('success', currentURL));
        }
      }}
    />
  );
}
```

`navigate()` returns the new navigation request. It can only be called in the browser, so call it from event handlers and effects, not while rendering.

To move through the browser’s history, use the `back()`, `forward()`, and `go()` methods of the `Navigation` object from `useNavigation()`:

```tsx
import {useNavigation} from '@quilted/quilt/navigation';

function BackButton() {
  const navigation = useNavigation();
  return <button onClick={() => navigation.back()}>Back</button>;
}
```

### Replacing the current URL

When you navigate between routes, Quilt adds the new page to the history stack. This means that the user can press the back and forward buttons in the browser to move through their history.

Sometimes, you may want a navigation to _replace_ the current entry in the history stack, so that users can’t navigate back to it. This is commonly needed when your application deletes a resource from its “show” page: you navigate the user back to the “list” page, and prevent them from accidentally getting back to the deleted resource.

Pass `{replace: true}` to the navigate function to replace the current URL:

```tsx
import {useNavigate} from '@quilted/quilt/navigation';

export function DeleteProductButton({id}: {id: string}) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={async () => {
        await deleteProduct(id);
        navigate('/products', {replace: true});
      }}
    >
      Delete product
    </button>
  );
}
```

### Passing state between routes

You sometimes need to pass state from one route to the next. Maybe you just created a resource and navigated to a page for it, and want to show a special message for the newly-created object. Or, maybe you want to know what route the user came from, so you can show a button to navigate back.

There are many ways to solve this problem. You could include search params in the URL, but they are visible to the user, which you might not want. You could also use browser storage (like `sessionStorage`), or save it to your own database and read it with an API call on the next page.

Quilt provides one more mechanism, which doesn’t put the content in the URL, and doesn’t need any storage. It uses the [browser’s `history.state` API](https://developer.mozilla.org/en-US/docs/Web/API/History/state) to attach state to individual navigations. Pass the state with the `state` option when navigating. It should be an object with only serializable values (so, no functions or class instances). The target route can read it from `currentRequest.state` on the `Navigation` object, or from `request.state` in a `render` function:

```tsx
import {useNavigate, useNavigation} from '@quilted/quilt/navigation';

const routes = [
  {match: 'start', render: <Start />},
  {match: 'destination', render: <Destination />},
];

function Start() {
  const navigate = useNavigate();

  return (
    <button onClick={() => navigate('/destination', {state: {from: 'start'}})}>
      Take a stroll to your destination!
    </button>
  );
}

function Destination() {
  const navigation = useNavigation();
  const state = navigation.currentRequest.state as {from?: string};

  return state.from === 'start' ? (
    <p>Way to take the easy path!</p>
  ) : (
    <p>Wow, how’d you even get here?</p>
  );
}
```

This feature only works for client-side navigations performed with JavaScript. If JavaScript hasn’t loaded, or during server rendering, the state is empty.

## Advanced routing features

### Pathname normalization

Quilt makes one simplification to “normal” URLs: trailing `/` characters are ignored when matching routes. `/me/` matches exactly the same routes as `/me`. When Quilt resolves a path string for `Link` or `navigate()`, it also removes the trailing slash.

Some applications can find creative uses for differentiating paths with and without trailing slashes. However, we believe most applications do not need this, and benefit from consistent URLs.

### Router base paths

Sometimes, all the routes in your application are nested under a particular path. This can happen when a single domain is powered by multiple web applications, each taking care of a discrete piece of functionality.

You can tell Quilt about this “base path” with the `base` option of `Navigation`. Your routes are then matched against the rest of the pathname, and links and navigations are resolved inside the base path:

```tsx
import {Navigation, Link} from '@quilted/quilt/navigation';

const navigation = new Navigation(url, {base: '/admin'});

const routes = [
  // Renders when the full path is `/admin`
  {match: '/', render: <Home />},
  // Renders when the full path is `/admin/account`
  {match: 'account', render: <Account />},
];

function Home() {
  // Links to `/admin/account`
  return <Link to="/account">Account</Link>;
}
```

The `base` option can also be a function, which receives the current URL and returns the base path. Quilt calls it again whenever the URL changes, which is useful for apps where the base path includes an identifier, like `/@shop-handle`:

```tsx
const navigation = new Navigation(url, {
  base: (url) => url.pathname.match(/^\/@[\w-]+/)?.[0] ?? '/',
});
```

To navigate outside of the base path, pass a different `base` to `navigate()`, like `navigate('/login', {base: '/'})`.

[Localized routing](./localization.md#localized-routing) uses base paths to put each locale under its own path prefix.

### External URLs

By default, Quilt treats a URL as external when it’s on a different origin than the current page, and navigates to it with a full-page load. To treat other URLs as external, like paths served by a different application on the same domain, pass an `isExternal` function to `Navigation`:

```tsx
const navigation = new Navigation(url, {
  isExternal: (url) => url.pathname.startsWith('/legacy'),
});
```

### Scroll restoration

When you use plain `<a>` elements to link between pages _without_ client-side routing, the browser manages the scroll position for you. If you are partway down a page, navigate to a new page, and then press the back button, the browser takes you back to where you were. When an app navigates with the `history.pushState()` API instead, the browser can’t do this reliably, because the previous page’s content may not have rendered yet when the browser tries to restore its position.

Quilt’s `Navigation` recreates this behavior for client-side navigations:

- Navigating to a new pathname or hash scrolls to the top of the page, or to the element targeted by the URL’s hash.
- Navigating to a URL that only changes the search params keeps the current scroll position, since these navigations usually change UI state, like a filter or a selected tab.
- Pressing the back or forward buttons restores the scroll position the page was last at.
- Reloading the page restores the scroll position, too. Quilt saves scroll positions to [`sessionStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage) so they survive reloads.

To override the default for a single navigation, pass the `scroll` option to `navigate()`, or the `scroll` prop to `Link`. `false` keeps the current scroll position, and `true` scrolls to the top (or the hash target):

```tsx
import {Link} from '@quilted/quilt/navigation';

function Tabs() {
  return (
    <Link to="/settings/notifications" scroll={false}>
      Notifications
    </Link>
  );
}
```

To turn off Quilt’s scroll management entirely, and leave scrolling to the browser or your own code, pass `scrollRestoration: false` when you create the `Navigation`:

```tsx
const navigation = new Navigation(url, {scrollRestoration: false});
```

### Static rendering

Quilt’s router doesn’t have a static rendering mode, and routes don’t declare which URLs to pre-render. To produce static HTML files, render the URLs you want from your production server. See [static rendering](./static-rendering.md).

## Testing

Quilt provides a `TestNavigation` class, from `@quilted/quilt/navigation/testing`, for testing components that use the router. It works like `Navigation`, but its `navigate()`, `back()`, `forward()`, and `go()` methods don’t change the URL, so you can spy on them to check that your components navigate when you expect:

```tsx
import {describe, it, expect, vi} from 'vitest';
import {TestNavigation} from '@quilted/quilt/navigation/testing';

import {renderApp} from '~/tests/render.ts';

import {BackToProducts} from './BackToProducts.tsx';

describe('<BackToProducts />', () => {
  it('navigates to the product list', async () => {
    const navigation = new TestNavigation('https://example.com/products/1');
    const navigate = vi.spyOn(navigation, 'navigate');

    const backToProducts = await renderApp(<BackToProducts />, {navigation});
    backToProducts.find('button')!.trigger('onClick');

    expect(navigate).toHaveBeenCalledWith('/products', {replace: true});
  });
});
```

The `renderApp()` function in the app templates accepts a `navigation` option, and creates a `TestNavigation` for you when you don’t pass one. See [conventions](../projects/apps/conventions.md#tests).
