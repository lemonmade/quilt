---
'@quilted/routing': patch
---

Fix search object serialization and function matchers.

- `resolveURL()` now serializes a `search` object with `URLSearchParams`, so parameters are separated by `&` and both keys and values are encoded. Previously, `{search: {x: '1', y: '2'}}` produced `?x=1y=2`. Empty and `undefined` values are still omitted.
- `testMatch()` now supports function matchers (`RouteMatcher`), which are part of the `RouteMatch` type but were previously ignored. A function matcher is called with the URL and matches (without consuming any of the path) when it returns `true`. `testMatch()` with `false` now explicitly never matches.
