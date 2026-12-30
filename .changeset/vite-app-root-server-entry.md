---
'@quilted/vite': patch
---

`quiltApp({root})` now uses `root` when locating the app’s server entry (both for the `quilt:module/hono` magic module and the development server), instead of always resolving it relative to `process.cwd()`.
