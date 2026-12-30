---
'@quilted/cloudflare': patch
---

Fix the Cloudflare Workers runtime so that server builds bundle all of their dependencies (previously, production and peer dependencies were left as external imports), while still leaving `cloudflare:*` modules and Node.js built-ins external. The `_headers` file written by `cloudflareWorkersApp()` is now placed in the `build/public` directory of your project root, instead of being resolved relative to the current working directory.
