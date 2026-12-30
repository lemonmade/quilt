---
'@quilted/rollup': patch
---

Fix the port that generated Node servers listen on:

- The Node runtime for services (`nodeServerRuntime()`) now passes the resolved `port` and `host` to `serve()`. Previously, generated services ignored the `PORT` and `HOST` environment variables (and any `port`/`host` options) and always listened on port 3000.
- Generated Node app and service servers now fall back to port 3000 when `PORT` is not set, instead of trying to listen on `NaN`.
