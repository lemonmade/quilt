---
'@quilted/deno': patch
---

Fix the `deno()` runtime: it can now be called without any options, a string `port` is correctly quoted and parsed in the generated server entry, and server builds now resolve packages using the `deno` export condition.
