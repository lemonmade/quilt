---
'@quilted/workers': patch
---

Fix cross-origin module workers. When a worker script is served from another origin, `createWorker()` and `createThreadWorker()` wrap it in a same-origin `blob:` script; for module workers (`type: 'module'`), this wrapper now uses an `import` statement instead of `importScripts()`, which is not available in module workers. Also documents the `<Self, Target>` type parameter order of `createThreadWorker()`.
