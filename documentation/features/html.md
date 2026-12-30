# HTML document

Set the page title, meta tags, favicons, and other parts of the HTML document from any component, and pass data from the server to the browser.

Browsers and search engines expose many powerful capabilities to websites through special HTML elements and attributes:

- You can update the contents of the browser’s tab for your page using the [`<title>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title) and [`<link rel="icon">`](https://developer.mozilla.org/en-US/docs/Glossary/Favicon) elements.
- You can control the way search engines index your pages using the [`robots` `<meta>` tag](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag).
- You can serialize non-HTML content into the HTML document for use in the browser, which is often used to send the data your app needs to start up.

Quilt provides a collection of hooks and components for managing these special parts of the HTML document, which work during both [server-side rendering](./server-rendering.md) and in the browser.

## Getting started

The HTML APIs in this guide come from two entry points:

- `@quilted/quilt/browser` exports APIs that work on both the server and in the browser, like `<Title>`, `<Meta>`, and `<Favicon>`. They re-export [`@quilted/preact-browser`](/packages/preact-browser).
- `@quilted/quilt/server` exports APIs that only affect the server-rendered HTML, like `<Viewport>` and `<SearchRobots>`. In browser builds, these are replaced with versions that do nothing, so they don’t add to your bundle size.

During server rendering, `renderAppToHTMLResponse()` collects everything your components declare and writes it into the `<head>` of the HTML document. See [server rendering](./server-rendering.md) to set up your server.

In the browser, these APIs read from Quilt’s browser context, which keeps the document up to date as your app re-renders. Your [browser entry](../projects/apps/browser.md#browser-entrypoint) provides this context when it renders your app with `hydrate()` or `BrowserApp` from `@quilted/quilt/browser`:

```tsx title="browser.tsx"
import {hydrate} from '@quilted/quilt/browser';

import App from './App.tsx';

hydrate(<App />);
```

The “basics” app template already includes this setup, and a `Head` component (in `foundation/html/Head.tsx`) that sets the app’s default `<head>` tags.

## Adding content to the document head

You often need to add elements to the `<head>` of your page. Many aspects of the browser’s behavior can be influenced through `<meta>` tags, and metadata for search engine optimization (SEO) is commonly placed in this part of the document. You can use these hooks and components in any component of your app.

### Page title

To set the [document title](https://developer.mozilla.org/en-US/docs/Web/API/Document/title), use the `useTitle` hook, or the `Title` component:

```tsx
import {useTitle, Title} from '@quilted/quilt/browser';

export function Welcome({user}: {user: string}) {
  useTitle(`Welcome, ${user}!`);

  // or...

  return <Title>{`Welcome, ${user}!`}</Title>;
}
```

When more than one title is rendered, the one rendered most deeply in your component tree wins. This lets you set a default title near the root of your app, and override it from individual pages.

### Meta tags

To add [`<meta>` tags](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta) to the `<head>`, use the `useMeta` hook, or the `Meta` component:

```tsx
import {useMeta, Meta} from '@quilted/quilt/browser';

export function About() {
  useMeta({name: 'description', content: 'An app for doing fun stuff!'});

  // or...

  return <Meta name="description" content="An app for doing fun stuff!" />;
}
```

During server rendering, Quilt only keeps one `<meta>` tag for each `name`: if several components add a tag with the same name, the last one rendered wins.

Quilt also comes with components that provide more tailored APIs for common `<meta>` tags.

The `ThemeColor` component (or the `useThemeColor` hook) sets the [`theme-color` `<meta>` tag](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta/name/theme-color). You can pass `prefersColorScheme` to limit the color to the `light` or `dark` color scheme:

```tsx
import {ThemeColor} from '@quilted/quilt/browser';

export function Theme() {
  return (
    <>
      <ThemeColor value="#ffffff" prefersColorScheme="light" />
      <ThemeColor value="#1a1a1a" prefersColorScheme="dark" />
    </>
  );
}
```

The `Viewport` component (or the `useViewport` hook) from `@quilted/quilt/server` sets the [viewport `<meta>` tag](https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag). By default, it sets a responsive viewport with `viewport-fit=cover`. You can pass `cover={false}` to remove `viewport-fit=cover`, and `interactiveWidget` to control how the [on-screen keyboard resizes the page](https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag#interactive-widget):

```tsx
import {Viewport} from '@quilted/quilt/server';

export function Head() {
  return <Viewport cover interactiveWidget="resizes-content" />;
}
```

The `SearchRobots` component (or the `useSearchRobots` hook) from `@quilted/quilt/server` sets the [`robots` `<meta>` tag](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag), which controls how search engines index your page:

```tsx
import {SearchRobots} from '@quilted/quilt/server';

export function Head() {
  return (
    <SearchRobots
      index={false}
      follow={false}
      translate={false}
      snippet={{maxLength: 20}}
    />
  );
}
```

`SearchRobots` accepts `index`, `indexImages`, `follow`, `archive`, `translate`, `snippet`, `imagePreviews`, `videoPreviews`, and `unavailableAfter` props. Setting a boolean prop to `false` adds the matching `no*` directive, like `noindex`.

The `OpenGraph` component (or the `useOpenGraph` hook) from `@quilted/quilt/server` adds [Open Graph](https://ogp.me) `<meta>` tags, which control how your page looks when it’s shared on social media:

```tsx
import {OpenGraph} from '@quilted/quilt/server';

export function ProductHead({product}: {product: Product}) {
  return (
    <OpenGraph
      type="website"
      title={product.title}
      description={product.description}
      image={product.imageURL}
      // `true` uses the URL of the current request.
      url
    />
  );
}
```

### Link tags

To add [`<link>` tags](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link) to the `<head>`, use the `useLink` hook, or the `Link` component:

```tsx
import {useLink, Link} from '@quilted/quilt/browser';

export function Head() {
  useLink({rel: 'manifest', href: '/manifest.webmanifest'});

  // or...

  return <Link rel="manifest" href="/manifest.webmanifest" />;
}
```

> [!WARNING]
> The `Link` component from `@quilted/quilt/browser` renders a `<link>` tag in the document’s `<head>`. To render a navigation link (an `<a>` element) for your app’s routes, use the `Link` component from [`@quilted/quilt/navigation`](./routing.md#navigating-between-routes) instead.

### Favicons

Use the `Favicon` component (or the `useFavicon` hook) to set the [favicon](https://developer.mozilla.org/en-US/docs/Glossary/Favicon):

```tsx
import {useFavicon, Favicon} from '@quilted/quilt/browser';

export function Head() {
  useFavicon('/favicon.png', {type: 'image/png'});

  // or...

  return <Favicon source="/favicon.png" type="image/png" />;
}
```

The `Favicon` component comes with a few useful shortcuts:

```tsx
import {Favicon} from '@quilted/quilt/browser';

export function BlankFavicon() {
  // Provides a completely empty image, which prevents browsers from
  // requesting a `/favicon.ico` file from your server.
  return <Favicon blank />;
}

export function EmojiFavicon() {
  // Uses the emoji as a favicon by providing it as an inline SVG image.
  // Hat tip to Lea Verou! https://twitter.com/LeaVerou/status/1241619866475474946
  return <Favicon emoji="🌈" />;
}
```

If you use either of these shortcuts, you **must** include the `data:` source in your [content security policy’s `img-src`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/img-src) directive, because they use an inline image provided as a data URI. The app templates’ `server.tsx` does this for you.

To manage a whole set of icons (several favicon sizes, or an `apple-touch-icon`), pass them to `Favicon` as `icons`, or use the `useFavicons` hook. The set is swapped as a unit: when any icon changes, every link from the old set is removed before the new set is inserted, which is what browsers (Safari in particular) need to pick up the change. You can also pass a signal of icons.

```tsx
import {Favicon} from '@quilted/quilt/browser';

export function Icons() {
  return (
    <Favicon
      icons={[
        {source: '/favicon-32.png', sizes: '32x32', type: 'image/png'},
        {source: '/favicon-16.png', sizes: '16x16', type: 'image/png'},
        {source: '/apple-touch-icon.png', rel: 'apple-touch-icon'},
      ]}
    />
  );
}
```

Icon links and `theme-color` meta tags are always replaced with a fresh element when their attributes change (rather than updated in place), because WebKit only reads them when they are inserted. Server-rendered icon links and meta tags that the client does not render again are removed after hydration, so a stale server-rendered favicon can’t outlive the first client render.

### Using signals

`useTitle`, `useMeta`, `useLink`, `useHTMLAttributes`, `useBodyAttributes`, `useThemeColor`, and `useFavicons` all accept a [signal](../integrations/preact-signals.md) in place of a value. When the signal changes, Quilt updates the document without re-rendering your component:

```tsx
import {useSignal, useComputed} from '@quilted/quilt/signals';
import {useTitle} from '@quilted/quilt/browser';

export function Inbox() {
  const unread = useSignal(0);
  const title = useComputed(() => `Inbox (${unread.value})`);

  useTitle(title);

  // ...
}
```

## Setting attributes on the HTML and body elements

Some libraries require you to put attributes on “special” elements in the DOM, most commonly the root `<html>` element, or the `<body>` element. Quilt provides an `<HTMLAttributes>` component and `useHTMLAttributes` hook for applying attributes to the `<html>` element from within your app, and `<BodyAttributes>` and `useBodyAttributes` for applying attributes to the `<body>` element:

```tsx
import {
  BodyAttributes,
  HTMLAttributes,
  useBodyAttributes,
  useHTMLAttributes,
} from '@quilted/quilt/browser';

export function Page() {
  useHTMLAttributes({'data-theme': 'dark'});
  useBodyAttributes({'data-page': 'my-page'});

  // or...

  return (
    <>
      <HTMLAttributes data-theme="dark" />
      <BodyAttributes data-page="my-page" />
    </>
  );
}
```

You don’t usually need to set the `lang` and `dir` attributes yourself: when you pass a `Localization` to `QuiltFrameworkContext`, Quilt sets them on the `<html>` element from its locale. See [localization](./localization.md).

## Serializing data from the server to the browser

A common need in web applications is to reference some data that exists on the server. This could be data loaded from a database, or retrieved with a network call. However it is fetched, you typically use that data to impact the content you render. If you render that content on the server, and then hydrate it in the browser, the data needs to be sent from the server to the browser, too.

Quilt solves this problem by rendering the data into your HTML document, in a process we call “serialization”. Each serialization has a name, and its value is written as JSON into a non-executing `<script>` tag in the document’s `<head>`.

You can add serializations from your server, with the `serializations` option of `renderAppToHTMLResponse()`:

```tsx title="server.tsx"
const user = await loadUser(request);

const response = await renderAppToHTMLResponse(<App />, {
  request,
  assets,
  serializations: [['app:user', user]],
});
```

Or from any component, using the `Serialization` component (or the `useResponseSerialization` hook) from `@quilted/quilt/server`:

```tsx
import {Serialization} from '@quilted/quilt/server';

export function UserSerialization({user}: {user: User}) {
  return <Serialization name="app:user" content={user} />;
}
```

Then, read the value with the `useSerialized` hook. It works during server rendering, too, so your component renders the same content on both sides:

```tsx
import {useSerialized} from '@quilted/quilt/browser';

export function UserGreeting() {
  const user = useSerialized<User | undefined>('app:user');
  return <p>Hello, {user?.name ?? 'stranger'}!</p>;
}
```

> [!WARNING]
> Serialized data is visible to anyone who can view the page’s HTML. Never serialize secrets.

Quilt uses serialization itself to send the results of [async data fetching](./async.md#data-fetching), [route loaders](./routing.md#loading-data-for-a-route), and [GraphQL queries](./graphql.md) to the browser, so you may not need to use it directly.
