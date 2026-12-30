---
'@quilted/assets': patch
---

Fix asset attribute helpers (`scriptAssetAttributes()`, `styleAssetAttributes()`, and their preload variants) mangling relative sources when a `baseURL` is provided. Previously, a source like `assets/x.js` had `baseURL.origin.length` characters sliced off the front. Now, only full URLs on the same origin as `baseURL` are converted to origin-relative paths; relative paths and root-relative paths are left unchanged. Origin matching also now respects the origin boundary, so `https://example.com.evil.com` is no longer treated as the same origin as `https://example.com`.
