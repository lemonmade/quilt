---
'@quilted/create': patch
---

- `pnpm create @quilted service` now works: `service` is accepted as an alias for the `server` project kind, matching the help text. Unknown project kinds now print an error and the usage help instead of exiting silently.
- The empty app template’s browser entry now hydrates with Quilt’s `hydrate()`, so the app gets the same framework (browser) context it receives during server rendering.
- The workspace template’s `typescript:run` and `typescript:watch` scripts no longer pass `--experimental-transform-types`, which Node 26 rejects; Node’s built-in type stripping is used instead.
- The app templates’ development Content Security Policy now allows `wss://localhost:*` when served over HTTPS and `ws://localhost:*` over HTTP (the schemes were previously inverted, blocking hot-reload websockets).
