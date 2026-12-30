# @quilted/deno

## 0.7.1

### Patch Changes

- [#1004](https://github.com/lemonmade/quilt/pull/1004) [`c2331ae`](https://github.com/lemonmade/quilt/commit/c2331aef2022b385c21022fddb5cb053d013ac7a) Thanks [@lemonmade](https://github.com/lemonmade)! - Add a full README to every package that was missing one (or had only a title), and fix stale READMEs that described APIs which no longer exist: the `@quilted/threads` examples, `@quilted/graphql-tools` (now covering the `quilt-graphql-typescript` CLI, `graphql.config.ts`, and the Rollup plugin), and `@quilted/cloudflare` (no more Craft or `@quilted/request-router`). Each package’s `package.json` `description` now matches the first paragraph of its README. No code changes.

  <!-- no-docs: this change is the documentation -->

- Updated dependencies [[`c2331ae`](https://github.com/lemonmade/quilt/commit/c2331aef2022b385c21022fddb5cb053d013ac7a)]:
  - @quilted/quilt@0.10.6
  - @quilted/rollup@0.6.2

## 0.7.0

### Patch Changes

- Updated dependencies [[`7f4a42d`](https://github.com/lemonmade/quilt/commit/7f4a42df646df777e3cdeb36f1664aec0b183102)]:
  - @quilted/rollup@0.6.0
  - @quilted/quilt@0.10.0

## 0.6.0

### Patch Changes

- Updated dependencies [[`ffc7101`](https://github.com/lemonmade/quilt/commit/ffc7101a4f25bcc9cae0151124c99aa5e46e5525), [`2267309`](https://github.com/lemonmade/quilt/commit/226730924331208b252a128299f445f80150f9d3), [`2267309`](https://github.com/lemonmade/quilt/commit/226730924331208b252a128299f445f80150f9d3), [`e69a08f`](https://github.com/lemonmade/quilt/commit/e69a08f939040f7526ad95db88a2b2522e317d94)]:
  - @quilted/rollup@0.5.0
  - @quilted/quilt@0.9.8

## 0.5.0

### Minor Changes

- [#872](https://github.com/lemonmade/quilt/pull/872) [`8bf65e7`](https://github.com/lemonmade/quilt/commit/8bf65e797f929ee95730323426c229409e65c9a4) Thanks [@lemonmade](https://github.com/lemonmade)! - Replace @quilted/request-router with Hono

### Patch Changes

- Updated dependencies [[`8bf65e7`](https://github.com/lemonmade/quilt/commit/8bf65e797f929ee95730323426c229409e65c9a4)]:
  - @quilted/rollup@0.4.0
  - @quilted/quilt@0.9.0

## 0.4.0

### Patch Changes

- [`903575a`](https://github.com/lemonmade/quilt/commit/903575a220b72095a8ed5bffd43ad5f1a44f40a8) Thanks [@lemonmade](https://github.com/lemonmade)! - Update development dependencies

- Updated dependencies [[`b5846ec`](https://github.com/lemonmade/quilt/commit/b5846ecea4cdf275c3d6837c3bd5c7ce7c6d990c), [`96016f1`](https://github.com/lemonmade/quilt/commit/96016f1102276bdae3ef4ff0fae7656c9f118d59), [`c90ebb7`](https://github.com/lemonmade/quilt/commit/c90ebb7fc1ad1c7de7b384bfe06102879de3c1f5)]:
  - @quilted/quilt@0.8.9
  - @quilted/rollup@0.3.0

## 0.3.1

### Patch Changes

- Updated dependencies [[`ecd7322`](https://github.com/lemonmade/quilt/commit/ecd7322637e54b5f34dfa310249d819e944c9171), [`40c2d71`](https://github.com/lemonmade/quilt/commit/40c2d71ec583c92266d2a7b5adec9cee8880b4ab), [`8669216`](https://github.com/lemonmade/quilt/commit/8669216a28c6d8b5b62d4f297ece8f44b8f9f3ae)]:
  - @quilted/quilt@0.8.0

## 0.3.0

### Patch Changes

- Updated dependencies [[`87598dc`](https://github.com/lemonmade/quilt/commit/87598dcca4d97835caed7152f646e9989c75d73b)]:
  - @quilted/quilt@0.7.0

## 0.2.2

### Patch Changes

- [`d9cb157`](https://github.com/lemonmade/quilt/commit/d9cb157784982ff32739d3d6284bc547186da250) Thanks [@lemonmade](https://github.com/lemonmade)! - Remove `@quilted/craft` package

- Updated dependencies [[`2c7c614`](https://github.com/lemonmade/quilt/commit/2c7c61486018b4192ef8d1f85ccd27ed7889f118)]:
  - @quilted/quilt@0.6.16

## 0.2.1

### Patch Changes

- [`5c372458`](https://github.com/lemonmade/quilt/commit/5c372458cb2db671ea40e1af29d3c49ca63d78ab) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix peer dependencies for Deno and Cloudflare integrations

- [`24ed767c`](https://github.com/lemonmade/quilt/commit/24ed767c3e5b8617ab1a6db0ffd648bb2aabfda6) Thanks [@lemonmade](https://github.com/lemonmade)! - Add Deno server runtime

## 0.2.0

### Minor Changes

- [#645](https://github.com/lemonmade/quilt/pull/645) [`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca) Thanks [@lemonmade](https://github.com/lemonmade)! - Removed CommonJS support

  The `require` export condition is no longer provided by any package. Quilt only supports ESModules, so if you need to use the CommonJS version, you will need to pre-process Quilt’s output code on your own.

- [#645](https://github.com/lemonmade/quilt/pull/645) [`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca) Thanks [@lemonmade](https://github.com/lemonmade)! - Refactor `@quilted/craft` to be just a thin layer over Rollup and Vite

### Patch Changes

- Updated dependencies [[`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca)]:
  - @quilted/quilt@0.6.0

## 0.1.2

### Patch Changes

- [#612](https://github.com/lemonmade/quilt/pull/612) [`bc849bc7`](https://github.com/lemonmade/quilt/commit/bc849bc740318936656162fde851b784ed6ef78f) Thanks [@lemonmade](https://github.com/lemonmade)! - Simplify app template APIs

- Updated dependencies [[`bc849bc7`](https://github.com/lemonmade/quilt/commit/bc849bc740318936656162fde851b784ed6ef78f)]:
  - @quilted/craft@0.1.233
  - @quilted/quilt@0.5.153

## 0.1.1

### Patch Changes

- [`788c606b`](https://github.com/lemonmade/quilt/commit/788c606b4993cf8136d5743600a4ba52143d6738) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix name of request router export in deno plugin

- Updated dependencies []:
  - @quilted/craft@0.1.231
