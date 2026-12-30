# @quilted/cli-kit

## 0.2.3

### Patch Changes

- [#1004](https://github.com/lemonmade/quilt/pull/1004) [`c2331ae`](https://github.com/lemonmade/quilt/commit/c2331aef2022b385c21022fddb5cb053d013ac7a) Thanks [@lemonmade](https://github.com/lemonmade)! - Add a full README to every package that was missing one (or had only a title), and fix stale READMEs that described APIs which no longer exist: the `@quilted/threads` examples, `@quilted/graphql-tools` (now covering the `quilt-graphql-typescript` CLI, `graphql.config.ts`, and the Rollup plugin), and `@quilted/cloudflare` (no more Craft or `@quilted/request-router`). Each package’s `package.json` `description` now matches the first paragraph of its README. No code changes.

  <!-- no-docs: this change is the documentation -->

## 0.2.2

### Patch Changes

- [#989](https://github.com/lemonmade/quilt/pull/989) [`40e077c`](https://github.com/lemonmade/quilt/commit/40e077c3efed34853339f86c6e64c8c658e6c781) Thanks [@lemonmade](https://github.com/lemonmade)! - Raise dependency range floors onto patched versions.

  These ranges already permitted a fixed version, so a consumer with a fresh
  lockfile was fine — but one with an older resolution stayed on a vulnerable copy
  with nothing in the manifest to stop it. Raising the floor makes the patched
  version the worst case a consumer can resolve rather than the best case:

  - `@quilted/rollup`: `glob` to `^10.5.0`, `@babel/core` to `^7.29.7`
  - `@quilted/vite`: `@babel/core` to `^7.29.7`
  - `@quilted/browser`: `js-cookie` to `^3.0.8`
  - `@quilted/create`: `minimatch` to `^5.1.9`, `yaml` to `^2.9.0`
  - `@quilted/cli-kit`: `glob` to `^8.1.0`

  The `glob` floor also lifts the `minimatch` / `brace-expansion` / `picomatch`
  chain that sits underneath it, which accounted for most of the high-severity
  advisories reaching downstream consumers.

## 0.2.1

### Patch Changes

- [`903575a`](https://github.com/lemonmade/quilt/commit/903575a220b72095a8ed5bffd43ad5f1a44f40a8) Thanks [@lemonmade](https://github.com/lemonmade)! - Update development dependencies

- Updated dependencies [[`3fe12c7`](https://github.com/lemonmade/quilt/commit/3fe12c79055882debdbcacf44da90f99d82cfef1)]:
  - @quilted/events@2.1.2

## 0.2.0

### Minor Changes

- [#645](https://github.com/lemonmade/quilt/pull/645) [`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca) Thanks [@lemonmade](https://github.com/lemonmade)! - Removed CommonJS support

  The `require` export condition is no longer provided by any package. Quilt only supports ESModules, so if you need to use the CommonJS version, you will need to pre-process Quilt’s output code on your own.

### Patch Changes

- Updated dependencies [[`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca)]:
  - @quilted/events@2.0.0

## 0.1.12

### Patch Changes

- [`9987ad87`](https://github.com/lemonmade/quilt/commit/9987ad87eb24c2505e8bf6ceb48fbfdd9d7fa2cf) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix create `corepack use` running in wrong directory

## 0.1.11

### Patch Changes

- [`17a4aa36`](https://github.com/lemonmade/quilt/commit/17a4aa36883e05c711894ed5e211f5cf32877a31) Thanks [@lemonmade](https://github.com/lemonmade)! - Use corepack to manage package manager version

## 0.1.10

### Patch Changes

- [#587](https://github.com/lemonmade/quilt/pull/587) [`1180dde2`](https://github.com/lemonmade/quilt/commit/1180dde278793006b8ae153804130cad6dab36c2) Thanks [@lemonmade](https://github.com/lemonmade)! - First major version for `@quilted/events`

- Updated dependencies [[`1180dde2`](https://github.com/lemonmade/quilt/commit/1180dde278793006b8ae153804130cad6dab36c2)]:
  - @quilted/events@1.0.0

## 0.1.9

### Patch Changes

- [#536](https://github.com/lemonmade/quilt/pull/536) [`cf6e2de1`](https://github.com/lemonmade/quilt/commit/cf6e2de186d8644fad9afcedda85c05002e909e1) Thanks [@lemonmade](https://github.com/lemonmade)! - Update to TypeScript 5.0

## 0.1.8

### Patch Changes

- [`8f1d275b`](https://github.com/lemonmade/quilt/commit/8f1d275b6de0abbc6f61bcd5401555f6480eb474) Thanks [@lemonmade](https://github.com/lemonmade)! - Remove need for @babel/runtime peer dependency

## 0.1.7

### Patch Changes

- [`6b307aac`](https://github.com/lemonmade/quilt/commit/6b307aac84423e17286ecc8ace2170673919e6d8) Thanks [@lemonmade](https://github.com/lemonmade)! - Show package installation logs

## 0.1.6

### Patch Changes

- [`00830710`](https://github.com/lemonmade/quilt/commit/00830710c2369087457ba4e877ed767946f34c04) Thanks [@lemonmade](https://github.com/lemonmade)! - Try fixing CLI kit version

## 0.1.3

### Patch Changes

- [`20390858`](https://github.com/lemonmade/quilt/commit/2039085884e75951ff020f63a4fcc94f6d06d135) Thanks [@lemonmade](https://github.com/lemonmade)! - Add package manager running utilities to cli-kit

## 0.1.2

### Patch Changes

- [`92c2be0b`](https://github.com/lemonmade/quilt/commit/92c2be0b730ab7e31554526ec54d1eb809678162) Thanks [@lemonmade](https://github.com/lemonmade)! - Default to copying files

## 0.1.1

### Patch Changes

- [`933cbf52`](https://github.com/lemonmade/quilt/commit/933cbf52e248ccd47e9d57a50141fb888e51cbf0) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve package templates utility
