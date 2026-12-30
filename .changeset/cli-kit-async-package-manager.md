---
'@quilted/cli-kit': patch
---

`PackageManagerRunner.install()` and `run()` now spawn the package manager asynchronously instead of blocking the event loop with `execSync`. Output is still streamed to the current terminal, and the returned promise rejects if the command exits unsuccessfully.
