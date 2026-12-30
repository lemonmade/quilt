---
'@quilted/preact-graphql': patch
---

`useGraphQLQuery()` now uses a `GraphQLCache` instance passed as the `cache` option, instead of ignoring it and falling back to the cache from context. The query is also recreated when its `tags` change.
