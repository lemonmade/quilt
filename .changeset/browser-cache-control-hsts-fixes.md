---
'@quilted/browser': patch
---

Fix `CacheControlHeader` and `StrictTransportSecurityHeader` output.

- `CacheControlHeader` no longer adds `no-store` unless you explicitly pass `cache: false`. Previously, `CacheControlHeader.stringify({maxAge: 60})` produced the contradictory `public, no-store, max-age=60`; it now produces `public, max-age=60`. The `cache` property on the instance is now `true` unless caching was explicitly disabled.
- `StrictTransportSecurityHeader` now includes the required `max-age=` directive name. Previously it produced `63072000; includeSubDomains; preload`, which browsers ignore; it now produces `max-age=63072000; includeSubDomains; preload`.
- Removed an unused, unexported `wait-for-element` source file.
