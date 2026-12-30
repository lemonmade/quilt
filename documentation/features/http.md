# HTTP

Read request details like cookies, and set status codes, headers, cookies, and redirects on the server-rendered response from your components.

In web applications, it’s fairly common to need to interact with HTTP primitives:

- You may want to set a custom HTTP status code on your HTML response, like a `404` code for a page where no resource was found.
- You’ll often need to read from HTTP headers, especially the `Cookie` header, which gives you the cookies for this user, in order to authenticate or customize the application.
- You may want to set additional HTTP headers on the HTML response, like a [`Content-Security-Policy` header](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP) to control what sources the app can connect to, or a `Location` header to perform an [HTTP redirect](https://developer.mozilla.org/en-US/docs/Web/HTTP/Redirections).

Quilt strongly encourages [server rendering your application](./server-rendering.md), so it gives you access to all these features of HTTP. Because Quilt is a [component-first framework](../priorities.md#component-first), it puts a component-friendly spin on these concepts: you read HTTP details with hooks, and you write them with hooks or components.

## Getting started

The APIs in this guide come from two entry points:

- `@quilted/quilt/server` exports the APIs that change the response, like `<ResponseStatus>` and `<ResponseHeader>`. They only do anything during server rendering. In browser builds, they are replaced with versions that do nothing, so they don’t add to your bundle size.
- `@quilted/quilt/browser` exports the APIs that read request details, like `useCookie()`, which work during server rendering and in the browser.

These APIs need the server rendering setup described in the [server rendering guide](./server-rendering.md): during server rendering, `renderAppToHTMLResponse()` provides the request to your components, and applies the status code, headers, and cookies they set to the response it returns. In the browser, `useCookie()` and `useCookies()` need the browser context that `hydrate()` and `BrowserApp` from `@quilted/quilt/browser` provide (see the [browser entry](../projects/apps/browser.md#browser-entrypoint)).

> [!TIP]
> Headers that apply to every page, like a content security policy, are easiest to set in your server entry, with the `headers` option of `renderAppToHTMLResponse()`. See [rendering options](./server-rendering.md#rendering-options). The components in this guide are best for headers that depend on what your app renders.

## Setting a status code on the response

You can set the status code on the response using the `useResponseStatus` hook, or the `ResponseStatus` component:

```tsx
import {useResponseStatus, ResponseStatus} from '@quilted/quilt/server';

export function NotFoundPage() {
  useResponseStatus(404);

  // or...

  return <ResponseStatus code={404} />;
}
```

If several components set a status code, Quilt uses the highest one. For example, a `500` set by an error boundary wins over a `404` set by a page.

Because setting a `404` status code is fairly common, there is a dedicated `NotFound` component that is equivalent to the example above. The app templates render it for any URL that doesn’t match one of their routes:

```tsx
import {NotFound} from '@quilted/quilt/server';

export function NotFoundPage() {
  return (
    <>
      <NotFound />
      <p>We couldn’t find that page.</p>
    </>
  );
}
```

## Performing HTTP redirects

> [!NOTE]
> In general, we recommend implementing redirects somewhere earlier in the network stack, before your application is rendered at all, like in a route of your Hono server. While Quilt supports redirects during rendering, rendering your application is a slow way to discover a redirect. We only recommend the features described below when the redirect depends on the data you fetch for the rest of your application.

To redirect from a route in your app to another URL, render the `Redirect` component from `@quilted/quilt/navigation`:

```tsx
import {Redirect} from '@quilted/quilt/navigation';

export function LegacyProducts() {
  return <Redirect to="/products" />;
}
```

When `Redirect` renders on the server, Quilt stops rendering, and responds with a `302` status code and a `Location` header pointing at the resolved `to` URL. The `to` prop accepts the same values as the [`Link` component](./routing.md#navigating-between-routes). If you’re redirecting a whole route, you can also use the route’s [`redirect` option](./routing.md#redirecting-from-one-route-to-another).

To redirect with a different status code, like a permanent `301` redirect, use the `useResponseRedirect` hook from `@quilted/quilt/server`:

```tsx
import {useResponseRedirect} from '@quilted/quilt/server';

export function MovedPermanently() {
  useResponseRedirect('/new-location', 301);
  return null;
}
```

> [!WARNING]
> Both of these redirects only work during server rendering. `Redirect` works by throwing a `Response` object, which `renderAppToHTMLResponse()` catches and returns. Nothing catches it in the browser, so don’t render `Redirect` for a page your users can reach with a client-side navigation. To redirect in the browser, call [`navigate()`](./routing.md#navigating-programmatically) with `{replace: true}` instead. `useResponseRedirect` does nothing in the browser.

## Reading cookies and other request headers

You can read a cookie with the `useCookie` hook:

```tsx
import type {RenderableProps} from 'preact';
import {useCookie} from '@quilted/quilt/browser';

export function GuardWithAuth({children}: RenderableProps<{}>) {
  const authCookie = useCookie('Auth');

  if (authCookie == null) {
    return <p>Please log in.</p>;
  }

  return <>{children}</>;
}
```

On the server, cookies are parsed from the `Cookie` request header. In the browser, they are parsed from `document.cookie`.

To read other details of the request, like its URL or headers, use the `useBrowserRequest` hook. It returns a standard [`Request`](https://developer.mozilla.org/en-US/docs/Web/API/Request) object. During server rendering, it’s the request your server received. In the browser, it’s a `Request` for the current page’s URL, without the original request’s headers.

```tsx
import {useBrowserRequest} from '@quilted/quilt/browser';

export function UserAgent() {
  const request = useBrowserRequest();
  return <p>Your browser: {request.headers.get('User-Agent') ?? 'unknown'}</p>;
}
```

> [!TIP]
> Because the browser doesn’t have access to the original request headers, a component that renders content from a header will render something different during hydration. If you need a header value in the browser, read it on the server and [serialize it](./html.md#serializing-data-from-the-server-to-the-browser).

## Setting cookies and other response headers

You can set a cookie on the response with the `useResponseCookie` hook or the `ResponseCookie` component. Both accept the cookie name, value, and [other cookie options](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies), like `path`, `domain`, `maxAge`, `expires`, `secure`, `httpOnly`, and `sameSite`:

```tsx
import {useResponseCookie, ResponseCookie} from '@quilted/quilt/server';

export function StoreCurrentUser({user}: {user: string}) {
  useResponseCookie('user', user, {path: '/profile'});

  // or...

  return <ResponseCookie name="user" value={user} path="/profile" />;
}
```

To delete a cookie, use the `useDeleteResponseCookie` hook, or pass `delete` to `ResponseCookie`:

```tsx
import {useDeleteResponseCookie, ResponseCookie} from '@quilted/quilt/server';

export function ClearCurrentUser() {
  useDeleteResponseCookie('user', {path: '/profile'});

  // or...

  return <ResponseCookie name="user" delete path="/profile" />;
}
```

To set other response headers, use the `ResponseHeader` component or the `useResponseHeader` hook:

```tsx
import {useResponseHeader, ResponseHeader} from '@quilted/quilt/server';

export function Headers() {
  useResponseHeader('X-Frame-Options', 'DENY');

  // or...

  return <ResponseHeader name="X-Frame-Options" value="DENY" />;
}
```

Quilt also provides dedicated components and hooks for a few common HTTP headers:

- [`Cache-Control`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control) with `useCacheControl` or `<CacheControl />`
- [`Content-Security-Policy`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy) with `useContentSecurityPolicy` or `<ContentSecurityPolicy />` (pass `reportOnly` to set `Content-Security-Policy-Report-Only` instead)
- [`Cross-Origin-Embedder-Policy`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Embedder-Policy) with `useCrossOriginEmbedderPolicy` or `<CrossOriginEmbedderPolicy />`
- [`Cross-Origin-Opener-Policy`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Opener-Policy) with `useCrossOriginOpenerPolicy` or `<CrossOriginOpenerPolicy />`
- [`Cross-Origin-Resource-Policy`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Resource-Policy) with `useCrossOriginResourcePolicy` or `<CrossOriginResourcePolicy />`
- [`Permissions-Policy`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Permissions-Policy) with `usePermissionsPolicy` or `<PermissionsPolicy />`
- [`Strict-Transport-Security`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security) with `useStrictTransportSecurity` or `<StrictTransportSecurity />`

```tsx
import {
  useCacheControl,
  useContentSecurityPolicy,
  useCrossOriginEmbedderPolicy,
  useCrossOriginOpenerPolicy,
  useCrossOriginResourcePolicy,
  usePermissionsPolicy,
  useStrictTransportSecurity,
  CacheControl,
  ContentSecurityPolicy,
  CrossOriginEmbedderPolicy,
  CrossOriginOpenerPolicy,
  CrossOriginResourcePolicy,
  PermissionsPolicy,
  StrictTransportSecurity,
} from '@quilted/quilt/server';

export function Headers() {
  useCacheControl({maxAge: 60, revalidate: true});
  useContentSecurityPolicy({
    defaultSources: ["'self'"],
    frameAncestors: false,
    upgradeInsecureRequests: true,
  });
  useCrossOriginEmbedderPolicy('require-corp');
  useCrossOriginOpenerPolicy('same-origin');
  useCrossOriginResourcePolicy('same-origin');
  usePermissionsPolicy({camera: false, geolocation: false});
  useStrictTransportSecurity();

  // or...

  return (
    <>
      <CacheControl maxAge={60} revalidate />
      <ContentSecurityPolicy
        defaultSources={["'self'"]}
        frameAncestors={false}
        upgradeInsecureRequests
      />
      <CrossOriginEmbedderPolicy value="require-corp" />
      <CrossOriginOpenerPolicy value="same-origin" />
      <CrossOriginResourcePolicy value="same-origin" />
      <PermissionsPolicy camera={false} geolocation={false} />
      <StrictTransportSecurity />
    </>
  );
}
```

Each of these also accepts the raw header value as a string, like `useCacheControl('no-store')` or `<CacheControl value="no-store" />`.

The same option objects work outside of components, too. `@quilted/quilt/server` exports `CacheControlHeader`, `ContentSecurityPolicyHeader`, `PermissionsPolicyHeader`, and `StrictTransportSecurityHeader` classes, whose `stringify()` methods turn options into header values. The app templates use them to set default headers in `server.tsx`.

## Setting cookies in the browser

If you want to set cookies imperatively in the browser, use the `useCookies` hook to get the cookie store, and call its `set()` or `delete()` methods. Components that read the cookie with `useCookie()` update automatically:

```tsx
import {useCookie, useCookies} from '@quilted/quilt/browser';

export function SwitchUser({users}: {users: string[]}) {
  const cookies = useCookies();
  const currentUser = useCookie('user');

  return (
    <select
      value={currentUser}
      onChange={(event) => {
        cookies.set('user', event.currentTarget.value, {path: '/'});
      }}
    >
      {users.map((user) => (
        <option key={user} value={user}>
          {user}
        </option>
      ))}
    </select>
  );
}
```

During server rendering, `useCookies()` returns a store that reads cookies from the request. Calling its `set()` method there adds a `Set-Cookie` header to the response, but setting response cookies with `useResponseCookie` or `ResponseCookie` makes that intent clearer.
