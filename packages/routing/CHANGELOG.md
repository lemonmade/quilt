# @quilted/routing

## 0.4.6

### Patch Changes

- [#1004](https://github.com/lemonmade/quilt/pull/1004) [`c2331ae`](https://github.com/lemonmade/quilt/commit/c2331aef2022b385c21022fddb5cb053d013ac7a) Thanks [@lemonmade](https://github.com/lemonmade)! - Add a full README to every package that was missing one (or had only a title), and fix stale READMEs that described APIs which no longer exist: the `@quilted/threads` examples, `@quilted/graphql-tools` (now covering the `quilt-graphql-typescript` CLI, `graphql.config.ts`, and the Rollup plugin), and `@quilted/cloudflare` (no more Craft or `@quilted/request-router`). Each package’s `package.json` `description` now matches the first paragraph of its README. No code changes.

  <!-- no-docs: this change is the documentation -->

## 0.4.5

### Patch Changes

- [#992](https://github.com/lemonmade/quilt/pull/992) [`00c3a3e`](https://github.com/lemonmade/quilt/commit/00c3a3e73d0e2890b74b7b2c4c9d4934f75995a4) Thanks [@lemonmade](https://github.com/lemonmade)! - Resolve a fragment-only or search-only `to` against the current URL.

  `resolveURL` handled three shapes of string: one starting with `/` (an absolute
  path, prefixed with the base), one that parses as a full URL, and everything
  else as a **relative path**, joined onto the current pathname. A bare `#section`
  or `?page=2` fell into that last case, so an in-page link resolved to
  `/privacy/#section` — a different path than the page it was on — and dropped the
  search params along the way.

  Neither `#` nor `?` can begin a relative path, so both are unambiguous: they name
  a place on the page you are already on. They now resolve against the current URL
  with the URL parser, which keeps everything to the left untouched — the path, and
  for a fragment the search params too. The base prefix is not re-applied, since
  the pathname isn't changing.

  This makes `<Link to="#section">` and `navigate('#section')` work as written.

## 0.4.4

### Patch Changes

- [#907](https://github.com/lemonmade/quilt/pull/907) [`9c538be`](https://github.com/lemonmade/quilt/commit/9c538be81a306e70f6d9839a08d2ae1f013cecb4) Thanks [@lemonmade](https://github.com/lemonmade)! - Fixed `resolveURL()` to not double-apply the base prefix when using the object form (`{search}`) without a `path`. When `path` is omitted, the pathname is taken from the current URL which already includes the base prefix — passing `base` to the recursive call caused it to be prepended again on each navigation.

## 0.4.3

### Patch Changes

- [`a4c5660`](https://github.com/lemonmade/quilt/commit/a4c566082d6257b93420e55c70da89053e81c03e) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix resolving fully qualified URLs as strings

## 0.4.2

### Patch Changes

- [`5fe9550`](https://github.com/lemonmade/quilt/commit/5fe955005179d1734201d9a91e191d21f6f187d8) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix relative route resolution with custom base URLs

## 0.4.1

### Patch Changes

- [`c6f2a50`](https://github.com/lemonmade/quilt/commit/c6f2a5073952a8490494ea3b13aa4ca2f896e668) Thanks [@lemonmade](https://github.com/lemonmade)! - Add support for absolute param matchers

## 0.4.0

### Minor Changes

- [#757](https://github.com/lemonmade/quilt/pull/757) [`00cac4b`](https://github.com/lemonmade/quilt/commit/00cac4b4d01831ba654e94152d7a67a0ef75043b) Thanks [@lemonmade](https://github.com/lemonmade)! - Simplify routing library

## 0.3.0

### Minor Changes

- [#645](https://github.com/lemonmade/quilt/pull/645) [`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca) Thanks [@lemonmade](https://github.com/lemonmade)! - Removed CommonJS support

  The `require` export condition is no longer provided by any package. Quilt only supports ESModules, so if you need to use the CommonJS version, you will need to pre-process Quilt’s output code on your own.

## 0.2.25

### Patch Changes

- [#536](https://github.com/lemonmade/quilt/pull/536) [`cf6e2de1`](https://github.com/lemonmade/quilt/commit/cf6e2de186d8644fad9afcedda85c05002e909e1) Thanks [@lemonmade](https://github.com/lemonmade)! - Update to TypeScript 5.0

## 0.2.24

### Patch Changes

- [`8f1d275b`](https://github.com/lemonmade/quilt/commit/8f1d275b6de0abbc6f61bcd5401555f6480eb474) Thanks [@lemonmade](https://github.com/lemonmade)! - Remove need for @babel/runtime peer dependency

## 0.2.23

### Patch Changes

- [`a12c3576`](https://github.com/lemonmade/quilt/commit/a12c357693b173461f51a35fb7efdd0a9267e471) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix more build issues

## 0.2.22

### Patch Changes

- [`0629288e`](https://github.com/lemonmade/quilt/commit/0629288ee4ba2e2ccfd73fbb216c3559e1a5c77e) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix missing package builds

## 0.2.21

### Patch Changes

- [#364](https://github.com/lemonmade/quilt/pull/364) [`4dc1808a`](https://github.com/lemonmade/quilt/commit/4dc1808a86d15e821b218b528617430cbd8b5b48) Thanks [@lemonmade](https://github.com/lemonmade)! - Update to simplified Quilt config

## 0.2.20

### Patch Changes

- [#359](https://github.com/lemonmade/quilt/pull/359) [`2eceac54`](https://github.com/lemonmade/quilt/commit/2eceac546fa3ee3e2c4d2887ab4a6a021acb52cd) Thanks [@lemonmade](https://github.com/lemonmade)! - Update TypeScript and ESLint to latest versions

## 0.2.19

### Patch Changes

- [#331](https://github.com/lemonmade/quilt/pull/331) [`efc54f75`](https://github.com/lemonmade/quilt/commit/efc54f75cb29ec4143a8e52f577edff518014a6b) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix React types in stricter package managers

## 0.2.18

### Patch Changes

- [`d32ae753`](https://github.com/lemonmade/quilt/commit/d32ae7533182faa4d632237e9c0664f16eae47c9) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix resolving root URL with a prefix

## 0.2.17

### Patch Changes

- [`33519735`](https://github.com/lemonmade/quilt/commit/335197356fe7e5adcd51ed04d7483a38e2eccd26) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix some routing types

## 0.2.16

### Patch Changes

- [#228](https://github.com/lemonmade/quilt/pull/228) [`c7afc048`](https://github.com/lemonmade/quilt/commit/c7afc0486d37bc54da704c46cda1166690dda152) Thanks [@lemonmade](https://github.com/lemonmade)! - Upgrade to stricter typescript options

## 0.2.15

### Patch Changes

- [`78fe1682`](https://github.com/lemonmade/quilt/commit/78fe1682e3f258ffca719c7eaaeeac05031dfa80) Thanks [@lemonmade](https://github.com/lemonmade)! - Simplify craft and sewing-kit

## 0.2.14

### Patch Changes

- [`65db3731`](https://github.com/lemonmade/quilt/commit/65db37312192507643bafa672a29d8e63cce823f) Thanks [@lemonmade](https://github.com/lemonmade)! - Force another version bump

## 0.2.13

### Patch Changes

- [`0735184`](https://github.com/lemonmade/quilt/commit/073518430d0fcabab7a2db9c76f8a69dac1fdea5) Thanks [@lemonmade](https://github.com/lemonmade)! - Publish new latest versions

## 0.2.12

### Patch Changes

- [#203](https://github.com/lemonmade/quilt/pull/203) [`2a5063f`](https://github.com/lemonmade/quilt/commit/2a5063fe8e949eaa7829dd5685901b67a06c09c8) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix test files being included in TypeScript output

## 0.2.11

### Patch Changes

- [`937a890`](https://github.com/lemonmade/quilt/commit/937a89009924a7b1d9e2a102028efd97928396e3) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve base TypeScript preset

## 0.2.10

### Patch Changes

- [`33c1a59`](https://github.com/lemonmade/quilt/commit/33c1a59c89fd9aeae81cb6072b4100d706268985) Thanks [@lemonmade](https://github.com/lemonmade)! - Add ability to nest http handlers

* [`4d3d0fa`](https://github.com/lemonmade/quilt/commit/4d3d0fadd1dc4eedd88198506d4f05f446180430) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix some type errors

## 0.2.9

### Patch Changes

- [#185](https://github.com/lemonmade/quilt/pull/185) [`3b9a758`](https://github.com/lemonmade/quilt/commit/3b9a758c5703aa63b93a736e33f88a3bfa393fb8) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve package entry declarations

## 0.2.8

### Patch Changes

- [`917ea19`](https://github.com/lemonmade/quilt/commit/917ea19edbd8ad210675b11ef7f2ebe0c33e0b3e) Thanks [@lemonmade](https://github.com/lemonmade)! - Fixed dependencies to support stricter pnpm-based project
