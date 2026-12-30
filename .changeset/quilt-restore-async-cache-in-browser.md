---
'@quilted/quilt': patch
---

Fix `<QuiltFrameworkContext async={{cache}}>` never restoring the async action cache in the browser. The cache was serialized during server rendering, but the browser never read it back, so every `useAsync()` result fetched on the server was fetched again during hydration. The browser now restores the `quilt:async` serialization into the cache before the app renders. The top-level `serialize={false}` prop now also disables async cache serialization, as documented.
