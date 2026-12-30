---
'@quilted/trpc': patch
---

Fix `directLink()` and `createDirectClient()` corrupting results for routers that use a data transformer (like `superjson`). The result of a direct call is never serialized, so it is no longer passed through the transformer’s deserialization step. The `@trpc/client` and `@trpc/server` peer dependency ranges are narrowed to `^11.0.0`, since this package relies on tRPC v11 APIs.
