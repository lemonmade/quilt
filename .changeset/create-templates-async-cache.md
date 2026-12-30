---
'@quilted/create': patch
---

The `app-basic`, `app-graphql`, and `app-trpc` templates now create an `AsyncActionCache` for each request on the server and once in the browser, and pass it to `QuiltFrameworkContext` with `async={{cache}}`. Async actions resolved during server rendering (like `useAsync()` calls) are serialized into the page and restored in the browser, so they no longer run again on hydration. The cache is available as `context.asyncCache`.
