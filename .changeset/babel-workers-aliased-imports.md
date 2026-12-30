---
'@quilted/babel': patch
---

Fix the `@quilted/babel/workers` plugin for aliased imports (for example, `import {createWorker as create} from '@quilted/workers'`), which were previously left untransformed. With `noop: true`, every worker in a file is now replaced, instead of only the first one.
