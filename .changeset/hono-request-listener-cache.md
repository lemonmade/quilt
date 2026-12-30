---
'@quilted/hono': patch
---

`handleRequest()` from `@quilted/hono/node` now reuses the Node request listener for each Hono app instead of creating a new one on every request, and the unused `@quilted/http` and `@quilted/routing` dependencies have been removed.
