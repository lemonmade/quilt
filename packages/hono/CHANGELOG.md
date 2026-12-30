# @quilted/http-handlers

## 0.2.3

### Patch Changes

- [#1004](https://github.com/lemonmade/quilt/pull/1004) [`c2331ae`](https://github.com/lemonmade/quilt/commit/c2331aef2022b385c21022fddb5cb053d013ac7a) Thanks [@lemonmade](https://github.com/lemonmade)! - Add a full README to every package that was missing one (or had only a title), and fix stale READMEs that described APIs which no longer exist: the `@quilted/threads` examples, `@quilted/graphql-tools` (now covering the `quilt-graphql-typescript` CLI, `graphql.config.ts`, and the Rollup plugin), and `@quilted/cloudflare` (no more Craft or `@quilted/request-router`). Each package’s `package.json` `description` now matches the first paragraph of its README. No code changes.

  <!-- no-docs: this change is the documentation -->

- Updated dependencies [[`c2331ae`](https://github.com/lemonmade/quilt/commit/c2331aef2022b385c21022fddb5cb053d013ac7a)]:
  - @quilted/routing@0.4.6

## 0.2.2

### Patch Changes

- [#989](https://github.com/lemonmade/quilt/pull/989) [`40e077c`](https://github.com/lemonmade/quilt/commit/40e077c3efed34853339f86c6e64c8c658e6c781) Thanks [@lemonmade](https://github.com/lemonmade)! - Remove two dependencies that were declared but never imported.

  `@quilted/cloudflare` declared `miniflare@^2.4.0`. Miniflare 2 is deprecated, and
  nothing in the package imports it — the only remaining references are a comment
  URL and a line of README prose. The declaration alone pulled a large tree
  (`undici@5`, `node-forge`, `ws`, `tmp`) into every consumer's lockfile, and was
  the single largest source of security advisories reaching downstream projects.

  `@quilted/hono` declared `send@^0.17.0` (and `@types/send`). Static file serving
  goes through `@hono/node-server/serve-static`; `send` is never imported. The
  `^0.17.0` range also could not reach `send@0.19.0`, where a low-severity
  advisory is patched, so consumers had no way to resolve a clean version.

## 0.2.1

### Patch Changes

- [#950](https://github.com/lemonmade/quilt/pull/950) [`2267309`](https://github.com/lemonmade/quilt/commit/226730924331208b252a128299f445f80150f9d3) Thanks [@lemonmade](https://github.com/lemonmade)! - Upgraded the Preact and Hono dependency ecosystems to their current releases: preact 10.29.2, preact-render-to-string 6.7.0, @preact/signals 2.9, @preact/signals-core 1.14.2, @prefresh/vite 3, hono 4.12, and @hono/node-server 2. These are bumped together, and pinned to a single version tree-wide (via pnpm overrides), because mixing Preact copies crashes server rendering.

## 0.2.0

### Minor Changes

- [#872](https://github.com/lemonmade/quilt/pull/872) [`8bf65e7`](https://github.com/lemonmade/quilt/commit/8bf65e797f929ee95730323426c229409e65c9a4) Thanks [@lemonmade](https://github.com/lemonmade)! - Replace @quilted/request-router with Hono

## 0.3.2

### Patch Changes

- [`a2f9cbd`](https://github.com/lemonmade/quilt/commit/a2f9cbdee1f81b1fbc32d832c96511a194084a4b) Thanks [@lemonmade](https://github.com/lemonmade)! - More development dependency updates

## 0.3.1

### Patch Changes

- [#845](https://github.com/lemonmade/quilt/pull/845) [`1e0eda6`](https://github.com/lemonmade/quilt/commit/1e0eda6d035fd6f883d25b5064413adfe80c76ea) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve server rendering utilities

## 0.3.0

### Minor Changes

- [#757](https://github.com/lemonmade/quilt/pull/757) [`00cac4b`](https://github.com/lemonmade/quilt/commit/00cac4b4d01831ba654e94152d7a67a0ef75043b) Thanks [@lemonmade](https://github.com/lemonmade)! - Simplify routing library

### Patch Changes

- Updated dependencies [[`00cac4b`](https://github.com/lemonmade/quilt/commit/00cac4b4d01831ba654e94152d7a67a0ef75043b)]:
  - @quilted/routing@0.4.0

## 0.2.0

### Minor Changes

- [#645](https://github.com/lemonmade/quilt/pull/645) [`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca) Thanks [@lemonmade](https://github.com/lemonmade)! - Removed CommonJS support

  The `require` export condition is no longer provided by any package. Quilt only supports ESModules, so if you need to use the CommonJS version, you will need to pre-process Quilt’s output code on your own.

### Patch Changes

- Updated dependencies [[`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca)]:
  - @quilted/http@0.3.0
  - @quilted/routing@0.3.0

## 0.1.8

### Patch Changes

- [#612](https://github.com/lemonmade/quilt/pull/612) [`bc849bc7`](https://github.com/lemonmade/quilt/commit/bc849bc740318936656162fde851b784ed6ef78f) Thanks [@lemonmade](https://github.com/lemonmade)! - Simplify app template APIs

## 0.1.7

### Patch Changes

- [`401e4764`](https://github.com/lemonmade/quilt/commit/401e47648312e7003dfb057e028167f7c864dcef) Thanks [@lemonmade](https://github.com/lemonmade)! - Simplify required type for request-router handler

## 0.1.6

### Patch Changes

- [`2e21f396`](https://github.com/lemonmade/quilt/commit/2e21f3968629afd6217ca8b1deeaa72bdb166e09) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix Node request creation for newer node versions

- [`5ae2b585`](https://github.com/lemonmade/quilt/commit/5ae2b585c587e4bbf27188e119f8756a8413a4f8) Thanks [@lemonmade](https://github.com/lemonmade)! - Support throwing to redirect in request handlers

## 0.1.5

### Patch Changes

- [`1a22a1c5`](https://github.com/lemonmade/quilt/commit/1a22a1c572c3d37d2564eb9eb908904a6d254201) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix node cookies for modern Node versions

## 0.1.4

### Patch Changes

- [#536](https://github.com/lemonmade/quilt/pull/536) [`cf6e2de1`](https://github.com/lemonmade/quilt/commit/cf6e2de186d8644fad9afcedda85c05002e909e1) Thanks [@lemonmade](https://github.com/lemonmade)! - Update to TypeScript 5.0

## 0.1.3

### Patch Changes

- [`8f1d275b`](https://github.com/lemonmade/quilt/commit/8f1d275b6de0abbc6f61bcd5401555f6480eb474) Thanks [@lemonmade](https://github.com/lemonmade)! - Remove need for @babel/runtime peer dependency

## 0.1.2

### Patch Changes

- [`783e6417`](https://github.com/lemonmade/quilt/commit/783e6417373de0a60137aa02d0c9bfcf353f38c4) Thanks [@lemonmade](https://github.com/lemonmade)! - Update request-router to use `fetch` instead of `run`

## 0.1.1

### Patch Changes

- [#436](https://github.com/lemonmade/quilt/pull/436) [`3171fcee`](https://github.com/lemonmade/quilt/commit/3171fceeddfb14c253ac45e34e1e2f9ab6e3f6c0) Thanks [@lemonmade](https://github.com/lemonmade)! - Rename http-handlers to request-router

## 0.2.45

### Patch Changes

- [`299abb47`](https://github.com/lemonmade/quilt/commit/299abb4782c05fa6d49d279787e66348027abef4) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix missing http-handler version

## 0.2.44

### Patch Changes

- [#370](https://github.com/lemonmade/quilt/pull/370) [`c7adecdf`](https://github.com/lemonmade/quilt/commit/c7adecdf5830dad00f1c071aa92469b922f68123) Thanks [@lemonmade](https://github.com/lemonmade)! - Allow simpler http handlers

## 0.2.43

### Patch Changes

- [`a12c3576`](https://github.com/lemonmade/quilt/commit/a12c357693b173461f51a35fb7efdd0a9267e471) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix more build issues

## 0.2.42

### Patch Changes

- [`0629288e`](https://github.com/lemonmade/quilt/commit/0629288ee4ba2e2ccfd73fbb216c3559e1a5c77e) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix missing package builds

## 0.2.41

### Patch Changes

- [#364](https://github.com/lemonmade/quilt/pull/364) [`4dc1808a`](https://github.com/lemonmade/quilt/commit/4dc1808a86d15e821b218b528617430cbd8b5b48) Thanks [@lemonmade](https://github.com/lemonmade)! - Update to simplified Quilt config

## 0.2.40

### Patch Changes

- [`6bc139e7`](https://github.com/lemonmade/quilt/commit/6bc139e76c02c3dfc9452b22a4cc88e50678683d) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix typing of http handler request

## 0.2.39

### Patch Changes

- [`0494abe6`](https://github.com/lemonmade/quilt/commit/0494abe622462b540747b969e5f69b0757b8b1b1) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix writing cookies in dev server responses

## 0.2.38

### Patch Changes

- [#359](https://github.com/lemonmade/quilt/pull/359) [`2eceac54`](https://github.com/lemonmade/quilt/commit/2eceac546fa3ee3e2c4d2887ab4a6a021acb52cd) Thanks [@lemonmade](https://github.com/lemonmade)! - Update TypeScript and ESLint to latest versions

* [#361](https://github.com/lemonmade/quilt/pull/361) [`47065859`](https://github.com/lemonmade/quilt/commit/47065859c330e2da23d8758fb165ae84a4f1af4f) Thanks [@lemonmade](https://github.com/lemonmade)! - Move to native Request and Response objects

## 0.2.37

### Patch Changes

- [`20754f33`](https://github.com/lemonmade/quilt/commit/20754f33cb83f529949e0f86ded5720e89e4c066) Thanks [@lemonmade](https://github.com/lemonmade)! - Allow more HTTP methods in http-handlers

## 0.2.36

### Patch Changes

- [`25d0bdff`](https://github.com/lemonmade/quilt/commit/25d0bdff66212700d99770ecfbb5875f418f96bb) Thanks [@lemonmade](https://github.com/lemonmade)! - Make it easier to do custom transformations for node http-handlers

## 0.2.35

### Patch Changes

- [#331](https://github.com/lemonmade/quilt/pull/331) [`efc54f75`](https://github.com/lemonmade/quilt/commit/efc54f75cb29ec4143a8e52f577edff518014a6b) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix React types in stricter package managers

## 0.2.34

### Patch Changes

- [`1c994ae3`](https://github.com/lemonmade/quilt/commit/1c994ae394f03e3b5660fd86f5166a26d2125ab8) Thanks [@lemonmade](https://github.com/lemonmade)! - Add Node HTTP handler context

## 0.2.33

### Patch Changes

- [#302](https://github.com/lemonmade/quilt/pull/302) [`b8940174`](https://github.com/lemonmade/quilt/commit/b894017459fa8e4e6d1a4fc918816356d36c8765) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve service outputs

## 0.2.32

### Patch Changes

- [#287](https://github.com/lemonmade/quilt/pull/287) [`ba876cbe`](https://github.com/lemonmade/quilt/commit/ba876cbe4ddc313966dce0550349319a50490ba6) Thanks [@lemonmade](https://github.com/lemonmade)! - Add request context

## 0.2.31

### Patch Changes

- [`78fe1682`](https://github.com/lemonmade/quilt/commit/78fe1682e3f258ffca719c7eaaeeac05031dfa80) Thanks [@lemonmade](https://github.com/lemonmade)! - Simplify craft and sewing-kit

## 0.2.30

### Patch Changes

- [`65db3731`](https://github.com/lemonmade/quilt/commit/65db37312192507643bafa672a29d8e63cce823f) Thanks [@lemonmade](https://github.com/lemonmade)! - Force another version bump

## 0.2.29

### Patch Changes

- [`0735184`](https://github.com/lemonmade/quilt/commit/073518430d0fcabab7a2db9c76f8a69dac1fdea5) Thanks [@lemonmade](https://github.com/lemonmade)! - Publish new latest versions

## 0.2.28

### Patch Changes

- [#203](https://github.com/lemonmade/quilt/pull/203) [`2a5063f`](https://github.com/lemonmade/quilt/commit/2a5063fe8e949eaa7829dd5685901b67a06c09c8) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix test files being included in TypeScript output

## 0.2.27

### Patch Changes

- [`937a890`](https://github.com/lemonmade/quilt/commit/937a89009924a7b1d9e2a102028efd97928396e3) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve base TypeScript preset

## 0.2.26

### Patch Changes

- [`07cbe74`](https://github.com/lemonmade/quilt/commit/07cbe7406d2667ae7c0303836038a3f760f8ab68) Thanks [@lemonmade](https://github.com/lemonmade)! - Add inexact matches to http-handlers package

## 0.2.25

### Patch Changes

- [`33c1a59`](https://github.com/lemonmade/quilt/commit/33c1a59c89fd9aeae81cb6072b4100d706268985) Thanks [@lemonmade](https://github.com/lemonmade)! - Add ability to nest http handlers

* [`4d3d0fa`](https://github.com/lemonmade/quilt/commit/4d3d0fadd1dc4eedd88198506d4f05f446180430) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix some type errors

## 0.2.24

### Patch Changes

- [#185](https://github.com/lemonmade/quilt/pull/185) [`3b9a758`](https://github.com/lemonmade/quilt/commit/3b9a758c5703aa63b93a736e33f88a3bfa393fb8) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve package entry declarations

## 0.2.23

### Patch Changes

- [#168](https://github.com/lemonmade/quilt/pull/168) [`ce60ec7`](https://github.com/lemonmade/quilt/commit/ce60ec7d864eb3b7c20a1f6cfe8839652bd8e3db) Thanks [@lemonmade](https://github.com/lemonmade)! - Add own utilities for handling cookie strings

* [#168](https://github.com/lemonmade/quilt/pull/168) [`ce60ec7`](https://github.com/lemonmade/quilt/commit/ce60ec7d864eb3b7c20a1f6cfe8839652bd8e3db) Thanks [@lemonmade](https://github.com/lemonmade)! - Add additional node utility functions to http-handlers package

- [#168](https://github.com/lemonmade/quilt/pull/168) [`ce60ec7`](https://github.com/lemonmade/quilt/commit/ce60ec7d864eb3b7c20a1f6cfe8839652bd8e3db) Thanks [@lemonmade](https://github.com/lemonmade)! - Fixed fallback behavior for http-handlers to continue through additional listeners

## 0.2.22

### Patch Changes

- [`b81aafb`](https://github.com/lemonmade/quilt/commit/b81aafb38a1d69154c32940d0283acd708f43d77) Thanks [@lemonmade](https://github.com/lemonmade)! - Fixed default redirection to use 308 status code

## 0.2.21

### Patch Changes

- [`917ea19`](https://github.com/lemonmade/quilt/commit/917ea19edbd8ad210675b11ef7f2ebe0c33e0b3e) Thanks [@lemonmade](https://github.com/lemonmade)! - Fixed dependencies to support stricter pnpm-based project
