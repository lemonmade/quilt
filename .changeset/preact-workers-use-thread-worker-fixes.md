---
'@quilted/preact-workers': patch
---

Fix `useThreadWorker()` typing and lifecycle. The returned thread is now typed from the worker’s exports (previously `thread.imports` was typed as an empty object, because the type parameter was bound to this side’s exports). If the hook’s effect is cleaned up and run again, a fresh worker now replaces the terminated one instead of the hook continuing to return the terminated worker’s thread.
