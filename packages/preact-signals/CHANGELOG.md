# @quilted/preact-signals

## 0.1.8

### Patch Changes

- [#1004](https://github.com/lemonmade/quilt/pull/1004) [`c2331ae`](https://github.com/lemonmade/quilt/commit/c2331aef2022b385c21022fddb5cb053d013ac7a) Thanks [@lemonmade](https://github.com/lemonmade)! - Add a full README to every package that was missing one (or had only a title), and fix stale READMEs that described APIs which no longer exist: the `@quilted/threads` examples, `@quilted/graphql-tools` (now covering the `quilt-graphql-typescript` CLI, `graphql.config.ts`, and the Rollup plugin), and `@quilted/cloudflare` (no more Craft or `@quilted/request-router`). Each package’s `package.json` `description` now matches the first paragraph of its README. No code changes.

  <!-- no-docs: this change is the documentation -->

- Updated dependencies [[`c2331ae`](https://github.com/lemonmade/quilt/commit/c2331aef2022b385c21022fddb5cb053d013ac7a)]:
  - @quilted/signals@0.2.6

## 0.1.7

### Patch Changes

- [#1001](https://github.com/lemonmade/quilt/pull/1001) [`835e2fd`](https://github.com/lemonmade/quilt/commit/835e2fdf062bf79d4f2030dbbd0062a9aa973186) Thanks [@lemonmade](https://github.com/lemonmade)! - `useComputed()` now always calls the callback from the latest render, so non-signal values it reads (props, state) are no longer frozen at their first-render value. Recomputation is still driven by signals; pass `args` to recreate the computed signal when a plain value changes.

## 0.1.6

### Patch Changes

- [#950](https://github.com/lemonmade/quilt/pull/950) [`2267309`](https://github.com/lemonmade/quilt/commit/226730924331208b252a128299f445f80150f9d3) Thanks [@lemonmade](https://github.com/lemonmade)! - Upgraded the Preact and Hono dependency ecosystems to their current releases: preact 10.29.2, preact-render-to-string 6.7.0, @preact/signals 2.9, @preact/signals-core 1.14.2, @prefresh/vite 3, hono 4.12, and @hono/node-server 2. These are bumped together, and pinned to a single version tree-wide (via pnpm overrides), because mixing Preact copies crashes server rendering.

- Updated dependencies [[`2267309`](https://github.com/lemonmade/quilt/commit/226730924331208b252a128299f445f80150f9d3)]:
  - @quilted/signals@0.2.5

## 0.1.5

### Patch Changes

- [`02b63ac`](https://github.com/lemonmade/quilt/commit/02b63aca91633babbf9cb5902c27fb584ac4a0ed) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix re-export of Preact Signal utils

## 0.1.4

### Patch Changes

- [`1419c1b`](https://github.com/lemonmade/quilt/commit/1419c1b70e080d470946ce7ec88f1c0ec4455a41) Thanks [@lemonmade](https://github.com/lemonmade)! - Add For with readonly array type override

## 0.1.3

### Patch Changes

- [`e6fa47e`](https://github.com/lemonmade/quilt/commit/e6fa47e93981ce0eaebbe1546659aaa08cc22689) Thanks [@lemonmade](https://github.com/lemonmade)! - Update Preact and Signal dependencies

- Updated dependencies [[`e6fa47e`](https://github.com/lemonmade/quilt/commit/e6fa47e93981ce0eaebbe1546659aaa08cc22689)]:
  - @quilted/signals@0.2.4

## 0.1.2

### Patch Changes

- [`f098594`](https://github.com/lemonmade/quilt/commit/f0985948408fa592773548d201bf9bc7e2bcdeda) Thanks [@lemonmade](https://github.com/lemonmade)! - Update signal dependencies

- Updated dependencies [[`f098594`](https://github.com/lemonmade/quilt/commit/f0985948408fa592773548d201bf9bc7e2bcdeda)]:
  - @quilted/signals@0.2.3

## 0.1.1

### Patch Changes

- [`96016f1`](https://github.com/lemonmade/quilt/commit/96016f1102276bdae3ef4ff0fae7656c9f118d59) Thanks [@lemonmade](https://github.com/lemonmade)! - Update Preact dependencies
