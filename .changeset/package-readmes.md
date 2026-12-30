---
'@quilted/assets': patch
'@quilted/async': patch
'@quilted/babel': patch
'@quilted/browser': patch
'@quilted/cli-kit': patch
'@quilted/cloudflare': patch
'@quilted/deno': patch
'@quilted/graphql-tools': patch
'@quilted/hono': patch
'@quilted/localize': patch
'@quilted/performance': patch
'@quilted/preact-async': patch
'@quilted/preact-browser': patch
'@quilted/preact-context': patch
'@quilted/preact-email': patch
'@quilted/preact-graphql': patch
'@quilted/preact-localize': patch
'@quilted/preact-performance': patch
'@quilted/preact-router': patch
'@quilted/preact-signals': patch
'@quilted/preact-testing': patch
'@quilted/preact-workers': patch
'@quilted/prettier': patch
'@quilted/quilt': patch
'@quilted/react': patch
'@quilted/react-dom': patch
'@quilted/react-testing': patch
'@quilted/rollup': patch
'@quilted/routing': patch
'@quilted/signals': patch
'@quilted/threads': patch
'@quilted/trpc': patch
'@quilted/typescript': patch
'@quilted/vite': patch
'@quilted/workers': patch
---

Add a full README to every package that was missing one (or had only a title), and fix stale READMEs that described APIs which no longer exist: the `@quilted/threads` examples, `@quilted/graphql-tools` (now covering the `quilt-graphql-typescript` CLI, `graphql.config.ts`, and the Rollup plugin), and `@quilted/cloudflare` (no more Craft or `@quilted/request-router`). Each package’s `package.json` `description` now matches the first paragraph of its README. No code changes.

<!-- no-docs: this change is the documentation -->
