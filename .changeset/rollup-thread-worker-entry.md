---
'@quilted/rollup': patch
---

Fix the generated entry for workers created with `createThreadWorker()`. It imported `createThreadFromWebWorker`, which `@quilted/threads` no longer exports; it now uses `ThreadWebWorker.export(self, ...)` to expose the worker module’s exports. This also fixes thread workers in Vite development, which shares the same generated code.
