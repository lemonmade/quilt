# @quilted/vite

## 0.4.3

### Patch Changes

- [#1004](https://github.com/lemonmade/quilt/pull/1004) [`c2331ae`](https://github.com/lemonmade/quilt/commit/c2331aef2022b385c21022fddb5cb053d013ac7a) Thanks [@lemonmade](https://github.com/lemonmade)! - Add a full README to every package that was missing one (or had only a title), and fix stale READMEs that described APIs which no longer exist: the `@quilted/threads` examples, `@quilted/graphql-tools` (now covering the `quilt-graphql-typescript` CLI, `graphql.config.ts`, and the Rollup plugin), and `@quilted/cloudflare` (no more Craft or `@quilted/request-router`). Each package’s `package.json` `description` now matches the first paragraph of its README. No code changes.

  <!-- no-docs: this change is the documentation -->

- Updated dependencies [[`c2331ae`](https://github.com/lemonmade/quilt/commit/c2331aef2022b385c21022fddb5cb053d013ac7a)]:
  - @quilted/babel@0.2.5
  - @quilted/hono@0.2.3
  - @quilted/rollup@0.6.2

## 0.4.2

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

- Updated dependencies [[`40e077c`](https://github.com/lemonmade/quilt/commit/40e077c3efed34853339f86c6e64c8c658e6c781), [`40e077c`](https://github.com/lemonmade/quilt/commit/40e077c3efed34853339f86c6e64c8c658e6c781)]:
  - @quilted/hono@0.2.2
  - @quilted/rollup@0.6.1

## 0.4.1

### Patch Changes

- Updated dependencies [[`7f4a42d`](https://github.com/lemonmade/quilt/commit/7f4a42df646df777e3cdeb36f1664aec0b183102)]:
  - @quilted/rollup@0.6.0

## 0.4.0

### Minor Changes

- [#947](https://github.com/lemonmade/quilt/pull/947) [`e69a08f`](https://github.com/lemonmade/quilt/commit/e69a08f939040f7526ad95db88a2b2522e317d94) Thanks [@lemonmade](https://github.com/lemonmade)! - Added support for Vite 8 (built on Rolldown). `@quilted/vite`'s plugins now type-check against Vite 8's rolldown-based plugin context, and the `vite`/`vitest` peer ranges accept 8.x / 4.x. `@quilted/quilt`'s `vitest` peer range also accepts Vitest 4. Vite 5–7 and Vitest 1–3 remain supported.

### Patch Changes

- [#950](https://github.com/lemonmade/quilt/pull/950) [`2267309`](https://github.com/lemonmade/quilt/commit/226730924331208b252a128299f445f80150f9d3) Thanks [@lemonmade](https://github.com/lemonmade)! - Upgraded the Preact and Hono dependency ecosystems to their current releases: preact 10.29.2, preact-render-to-string 6.7.0, @preact/signals 2.9, @preact/signals-core 1.14.2, @prefresh/vite 3, hono 4.12, and @hono/node-server 2. These are bumped together, and pinned to a single version tree-wide (via pnpm overrides), because mixing Preact copies crashes server rendering.

- Updated dependencies [[`ffc7101`](https://github.com/lemonmade/quilt/commit/ffc7101a4f25bcc9cae0151124c99aa5e46e5525), [`2267309`](https://github.com/lemonmade/quilt/commit/226730924331208b252a128299f445f80150f9d3)]:
  - @quilted/rollup@0.5.0
  - @quilted/hono@0.2.1

## 0.3.2

### Patch Changes

- [#890](https://github.com/lemonmade/quilt/pull/890) [`b0f2334`](https://github.com/lemonmade/quilt/commit/b0f23340945280c951998bf77b3be8b8df13338c) Thanks [@lemonmade](https://github.com/lemonmade)! - Redesign asset loading APIs for better performance and clearer structure.

  ## Breaking changes

  ### `@quilted/assets`: `BrowserAssetsEntry` redesigned

  The `BrowserAssetsEntry` type has been completely restructured. The previous flat `scripts` and `styles` arrays have been replaced with structured `script` and `style` objects that separate the entry asset from its dependencies:

  ```ts
  // Before
  interface BrowserAssetsEntry {
    scripts: Asset[];
    styles: Asset[];
  }

  // After
  interface BrowserAssetsEntry {
    script?: {
      asset: Asset;
      syncDependencies: readonly Asset[];
      asyncDependencies: readonly Asset[];
    };
    style?: {
      asset: Asset;
      syncDependencies: readonly Asset[];
      asyncDependencies: readonly Asset[];
    };
  }
  ```

  This separation enables the renderer to treat the entry script, its preloadable sync dependencies, and its async dependencies differently in the HTML output.

  ### `@quilted/assets`: `BrowserAssets.modules()` return type changed

  `modules()` now returns `readonly BrowserAssetsEntry[]` (one entry per module ID) instead of a single merged `BrowserAssetsEntry`:

  ```ts
  // Before
  modules(modules: Iterable<...>, options?): BrowserAssetsEntry;

  // After
  modules(modules: Iterable<string>, options?): readonly BrowserAssetsEntry[];
  ```

  ### `@quilted/assets`: `BrowserAssetModuleSelector` removed

  The `BrowserAssetModuleSelector` interface and the `modules` field on `BrowserAssetSelector` have been removed. If you want to get the asset details for modules in addition to the entrypoints, use `BrowserAssets.modules()` instead.

  ### `@quilted/assets`: `AssetBuildManifest` module entry format changed

  `AssetBuildManifest.modules` values changed from `number[]` to the new `AssetBuildModuleEntry` tuple type. The tuple uses positional slots for each asset category and is serialized in JSON as an object with numeric string keys (omitting empty positions):

  ```ts
  type AssetBuildModuleEntry = [
    script?: number, // [0] entry JS chunk
    style?: number, // [1] entry CSS file
    scriptSync?: number[], // [2] sync JS dependency indices
    styleSync?: number[], // [3] CSS from sync JS dependencies
    scriptAsync?: number[], // [4] dynamic JS dependency indices
    styleAsync?: number[], // [5] CSS from dynamic JS dependencies
  ];
  ```

  ### `@quilted/browser`: `BrowserResponseAssets.get()` return type changed

  `get()` now returns `string[]` (module IDs) instead of `BrowserAssetModuleSelector[]`.

  ## New features

  ### `@quilted/preact-browser`: `BrowserApp` class

  A new `BrowserApp` class simplifies constructing and running a browser app. It handles waiting for the `#app` DOM element via `MutationObserver`, which is necessary now that the entry script runs with the `async` attribute:

  ```ts
  import {BrowserApp} from '@quilted/quilt/browser';
  import {BrowserAppContext} from '~/context/browser.ts';
  import {App} from './App.tsx';

  const context = new BrowserAppContext();
  const app = new BrowserApp(<App context={context} />, {context});
  await app.hydrate();
  ```

  ## Render behavior changes

  ### Entry script rendered as `async` module

  The browser entry script is now rendered as `<script type="module" async>` instead of a blocking `<script type="module">`. This means the script no longer blocks HTML parsing, and does not wait for DOMContentLoaded. This change is meant to allow streaming HTML responses to begin executing JavaScript earlier.

  ### Sync dependencies rendered as `modulepreload` links

  Sync JS dependencies (previously rendered as additional `<script type="module">` tags) are now rendered as `<link rel="modulepreload">` hints. This tells the browser to fetch them eagerly without executing them, since the entry script will import them when it runs.

  ### Stylesheets rendered after all script references

  Entry and async stylesheets are now emitted from the `<HTMLTemplate.Assets async />` placeholder, after all script and modulepreload tags. This ensures the stylesheet `<link>` elements appear after all JS references in the HTML.

  ### Asset deduplication across streamed chunks

  Asset deduplication (preventing the same `src`/`href` from appearing more than once) now works across all streamed HTML chunks within a single response, not just within a single placeholder.

- Updated dependencies [[`b0f2334`](https://github.com/lemonmade/quilt/commit/b0f23340945280c951998bf77b3be8b8df13338c)]:
  - @quilted/rollup@0.4.6

## 0.3.1

### Patch Changes

- [`eef99d6`](https://github.com/lemonmade/quilt/commit/eef99d6c3daeffdc7b9bf7d48fb13d211ff96af0) Thanks [@lemonmade](https://github.com/lemonmade)! - Update template dependencies

- Updated dependencies [[`c0f15dd`](https://github.com/lemonmade/quilt/commit/c0f15dd195d9b5356e1a93cc155ef8dac8a59ce8)]:
  - @quilted/rollup@0.4.3

## 0.3.0

### Minor Changes

- [#872](https://github.com/lemonmade/quilt/pull/872) [`8bf65e7`](https://github.com/lemonmade/quilt/commit/8bf65e797f929ee95730323426c229409e65c9a4) Thanks [@lemonmade](https://github.com/lemonmade)! - Replace @quilted/request-router with Hono

### Patch Changes

- Updated dependencies [[`8bf65e7`](https://github.com/lemonmade/quilt/commit/8bf65e797f929ee95730323426c229409e65c9a4)]:
  - @quilted/rollup@0.4.0
  - @quilted/hono@0.2.0

## 0.2.2

### Patch Changes

- [#871](https://github.com/lemonmade/quilt/pull/871) [`c16b322`](https://github.com/lemonmade/quilt/commit/c16b3224d3c86bc3a3b6f6af44267650d1e8dc1d) Thanks [@lemonmade](https://github.com/lemonmade)! - Remove @quilt/quilt/globals module

- Updated dependencies [[`c16b322`](https://github.com/lemonmade/quilt/commit/c16b3224d3c86bc3a3b6f6af44267650d1e8dc1d)]:
  - @quilted/rollup@0.3.3
  - @quilted/babel@0.2.4

## 0.2.1

### Patch Changes

- [`a2f9cbd`](https://github.com/lemonmade/quilt/commit/a2f9cbdee1f81b1fbc32d832c96511a194084a4b) Thanks [@lemonmade](https://github.com/lemonmade)! - More development dependency updates

- Updated dependencies [[`a2f9cbd`](https://github.com/lemonmade/quilt/commit/a2f9cbdee1f81b1fbc32d832c96511a194084a4b)]:
  - @quilted/request-router@0.3.2
  - @quilted/rollup@0.3.1
  - @quilted/babel@0.2.3

## 0.2.0

### Minor Changes

- [`c90ebb7`](https://github.com/lemonmade/quilt/commit/c90ebb7fc1ad1c7de7b384bfe06102879de3c1f5) Thanks [@lemonmade](https://github.com/lemonmade)! - Update rollup, esbuild, vite, and vitest

### Patch Changes

- Updated dependencies [[`c90ebb7`](https://github.com/lemonmade/quilt/commit/c90ebb7fc1ad1c7de7b384bfe06102879de3c1f5)]:
  - @quilted/rollup@0.3.0

## 0.1.27

### Patch Changes

- [`8ffc744`](https://github.com/lemonmade/quilt/commit/8ffc744838f51198bd92363b4c3ba8dc7c49e7d0) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix Vite dev server not picking up routes matching asset names

## 0.1.26

### Patch Changes

- [`fa9a629`](https://github.com/lemonmade/quilt/commit/fa9a62986d5cdc1f120f9d98f70f6b94b9362b00) Thanks [@lemonmade](https://github.com/lemonmade)! - More asset manifest fixes

- Updated dependencies [[`fa9a629`](https://github.com/lemonmade/quilt/commit/fa9a62986d5cdc1f120f9d98f70f6b94b9362b00), [`539002b`](https://github.com/lemonmade/quilt/commit/539002bc51ae3767cd2178377a0bd6d9b060e7d5)]:
  - @quilted/rollup@0.2.41

## 0.1.25

### Patch Changes

- [`6a093e9`](https://github.com/lemonmade/quilt/commit/6a093e9f390461fc41c5c3291465ae8f3aae8836) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix Vite dev mode asset references

## 0.1.24

### Patch Changes

- [#805](https://github.com/lemonmade/quilt/pull/805) [`4995757`](https://github.com/lemonmade/quilt/commit/49957579a4811a1c310635f5dcdb4e67668ec22e) Thanks [@lemonmade](https://github.com/lemonmade)! - Allow server entry from `exports`

- Updated dependencies [[`4995757`](https://github.com/lemonmade/quilt/commit/49957579a4811a1c310635f5dcdb4e67668ec22e), [`4995757`](https://github.com/lemonmade/quilt/commit/49957579a4811a1c310635f5dcdb4e67668ec22e), [`4995757`](https://github.com/lemonmade/quilt/commit/49957579a4811a1c310635f5dcdb4e67668ec22e)]:
  - @quilted/rollup@0.2.40

## 0.1.23

### Patch Changes

- [`59aa752`](https://github.com/lemonmade/quilt/commit/59aa75292cbd11fd2cc07bde49ca426ad705304f) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix regular expression for transforming async and worker libraries in Vite

- [`759b46c`](https://github.com/lemonmade/quilt/commit/759b46c6b47efb14889b9ac80c416893bf90e83e) Thanks [@lemonmade](https://github.com/lemonmade)! - Upgrade Vite and Vitest dependencies

- Updated dependencies [[`759b46c`](https://github.com/lemonmade/quilt/commit/759b46c6b47efb14889b9ac80c416893bf90e83e)]:
  - @quilted/rollup@0.2.35

## 0.1.22

### Patch Changes

- Updated dependencies [[`00cac4b`](https://github.com/lemonmade/quilt/commit/00cac4b4d01831ba654e94152d7a67a0ef75043b)]:
  - @quilted/request-router@0.3.0

## 0.1.21

### Patch Changes

- [`b6db07e`](https://github.com/lemonmade/quilt/commit/b6db07e54ce2b9433eca6bf979d6ada1ee6efd37) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix app server hot reloading

- Updated dependencies [[`b6db07e`](https://github.com/lemonmade/quilt/commit/b6db07e54ce2b9433eca6bf979d6ada1ee6efd37)]:
  - @quilted/rollup@0.2.28

## 0.1.20

### Patch Changes

- [`473928a`](https://github.com/lemonmade/quilt/commit/473928a44115f8c27521d66cfe68cc5e213c5a54) Thanks [@lemonmade](https://github.com/lemonmade)! - Update development dependencies

- Updated dependencies [[`473928a`](https://github.com/lemonmade/quilt/commit/473928a44115f8c27521d66cfe68cc5e213c5a54)]:
  - @quilted/rollup@0.2.26

## 0.1.19

### Patch Changes

- [#699](https://github.com/lemonmade/quilt/pull/699) [`8335c47`](https://github.com/lemonmade/quilt/commit/8335c47fa1896ad65d5cd218fe068f22627815d9) Thanks [@lemonmade](https://github.com/lemonmade)! - Update async APIs

- Updated dependencies [[`8335c47`](https://github.com/lemonmade/quilt/commit/8335c47fa1896ad65d5cd218fe068f22627815d9)]:
  - @quilted/babel@0.2.2
  - @quilted/rollup@0.2.24

## 0.1.18

### Patch Changes

- [`f85e7a59`](https://github.com/lemonmade/quilt/commit/f85e7a59e266010b0623d403b9971a984937a768) Thanks [@lemonmade](https://github.com/lemonmade)! - Update Rollup, Vite, and ESBuild

## 0.1.17

### Patch Changes

- [`35296497`](https://github.com/lemonmade/quilt/commit/3529649750dc2f253162fd31bb0bd4d76906df7a) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve optimizeDeps setup for Preact

## 0.1.16

### Patch Changes

- [#680](https://github.com/lemonmade/quilt/pull/680) [`b5e95c5f`](https://github.com/lemonmade/quilt/commit/b5e95c5f512737741137a5babc07ca6114524294) Thanks [@lemonmade](https://github.com/lemonmade)! - Update vite and vitest dependencies

## 0.1.15

### Patch Changes

- [`dc8beaa8`](https://github.com/lemonmade/quilt/commit/dc8beaa822c0678848e4dfd230c9f62db32b32e2) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix Vite plugins when running monorepo tests

## 0.1.14

### Patch Changes

- [`f482e3d2`](https://github.com/lemonmade/quilt/commit/f482e3d2cefd2d273471c00c1bc721a228a1e98e) Thanks [@lemonmade](https://github.com/lemonmade)! - Add `react` option to Vite plugins

## 0.1.13

### Patch Changes

- [`ccfcb53c`](https://github.com/lemonmade/quilt/commit/ccfcb53ceb168423a8c687118703a5de53cd1d85) Thanks [@lemonmade](https://github.com/lemonmade)! - Read .env files from the workspace root by default

- [`ccfcb53c`](https://github.com/lemonmade/quilt/commit/ccfcb53ceb168423a8c687118703a5de53cd1d85) Thanks [@lemonmade](https://github.com/lemonmade)! - Support browser and server env module in development

## 0.1.12

### Patch Changes

- [`7649621c`](https://github.com/lemonmade/quilt/commit/7649621c8c11b8a68110f424bd6ec0058a473cae) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix Vite async module imports

## 0.1.11

### Patch Changes

- [`5a1a3343`](https://github.com/lemonmade/quilt/commit/5a1a33433e1a944bfbbc7562da5e6775585398d3) Thanks [@lemonmade](https://github.com/lemonmade)! - Add async rollup plugin to Vite builds

## 0.1.10

### Patch Changes

- [`ceb1549f`](https://github.com/lemonmade/quilt/commit/ceb1549f81d7ab451cfacca53c6d6d9664e72e42) Thanks [@lemonmade](https://github.com/lemonmade)! - More development worker tweaks

## 0.1.9

### Patch Changes

- [`0b116ab9`](https://github.com/lemonmade/quilt/commit/0b116ab9e7082c86724cd05d643b837dd0417220) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix Babel package reference

## 0.1.8

### Patch Changes

- [`7b3e9a9a`](https://github.com/lemonmade/quilt/commit/7b3e9a9a4b63e76ec4224cccc9a8449b83c93a4d) Thanks [@lemonmade](https://github.com/lemonmade)! - Update worker factories to return actual `Worker` classes

## 0.1.7

### Patch Changes

- [`e81fc8cb`](https://github.com/lemonmade/quilt/commit/e81fc8cb3fa3b429a91db83e30fcb56bdc7f776a) Thanks [@lemonmade](https://github.com/lemonmade)! - Upgrade Vite

## 0.1.6

### Patch Changes

- [`6c7371f7`](https://github.com/lemonmade/quilt/commit/6c7371f7a34ce89383adec9501ca31db5ce4d3c7) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix asset references during development

- [`137947ff`](https://github.com/lemonmade/quilt/commit/137947ff22f5b1f854b75f25f0195c00ba8dca53) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix browser entry in development asset manifest

## 0.1.5

### Patch Changes

- [`e77a644c`](https://github.com/lemonmade/quilt/commit/e77a644cfaf528cd635f4bc26814c7ccb654e515) Thanks [@lemonmade](https://github.com/lemonmade)! - Add more development features to Vite plugin

## 0.1.4

### Patch Changes

- [`465883e1`](https://github.com/lemonmade/quilt/commit/465883e12571bee9d6e8c8d517ebf6da384687b2) Thanks [@lemonmade](https://github.com/lemonmade)! - Add support for automatic in-repo source aliases

## 0.1.3

### Patch Changes

- [`c56ac195`](https://github.com/lemonmade/quilt/commit/c56ac195d034fea1b6a699f76769e937b3a90f90) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix vite app develop command

## 0.1.2

### Patch Changes

- [`533e7d76`](https://github.com/lemonmade/quilt/commit/533e7d766fb1a0d023c3aabf60cadb59cadecd73) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve Vite and Rollup plugins

## 0.1.1

### Patch Changes

- Updated dependencies [[`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca), [`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca), [`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca)]:
  - @quilted/rollup@0.2.0
