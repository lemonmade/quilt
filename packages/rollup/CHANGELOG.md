# @quilted/rollup

## 0.6.2

### Patch Changes

- [#1004](https://github.com/lemonmade/quilt/pull/1004) [`c2331ae`](https://github.com/lemonmade/quilt/commit/c2331aef2022b385c21022fddb5cb053d013ac7a) Thanks [@lemonmade](https://github.com/lemonmade)! - Add a full README to every package that was missing one (or had only a title), and fix stale READMEs that described APIs which no longer exist: the `@quilted/threads` examples, `@quilted/graphql-tools` (now covering the `quilt-graphql-typescript` CLI, `graphql.config.ts`, and the Rollup plugin), and `@quilted/cloudflare` (no more Craft or `@quilted/request-router`). Each package’s `package.json` `description` now matches the first paragraph of its README. No code changes.

  <!-- no-docs: this change is the documentation -->

- Updated dependencies [[`c2331ae`](https://github.com/lemonmade/quilt/commit/c2331aef2022b385c21022fddb5cb053d013ac7a)]:
  - @quilted/assets@0.1.12
  - @quilted/babel@0.2.5
  - @quilted/graphql@3.5.1

## 0.6.1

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

## 0.6.0

### Minor Changes

- [#962](https://github.com/lemonmade/quilt/pull/962) [`7f4a42d`](https://github.com/lemonmade/quilt/commit/7f4a42df646df777e3cdeb36f1664aec0b183102) Thanks [@lemonmade](https://github.com/lemonmade)! - Support `graphql@17`

  - Widen the `graphql` version range to `^16.8.0 || ^17.0.0` (`^16.14.0 || ^17.0.0` for `@quilted/quilt`'s peer dependency) so consumers can adopt graphql-js 17.
  - Fix custom scalar coercion under graphql 17: `createGraphQLSchema` now also assigns the renamed `coerceOutputValue` / `coerceInputValue` / `coerceInputLiteral` methods, not only the legacy `serialize` / `parseValue` / `parseLiteral`. graphql-js 17 reads the new names at execution and fixes them at construction, so without this a custom scalar's input validation silently stopped running (e.g. a bad value passed through a variable was accepted). No effect on graphql 16, where the extra properties are ignored.

### Patch Changes

- Updated dependencies [[`7f4a42d`](https://github.com/lemonmade/quilt/commit/7f4a42df646df777e3cdeb36f1664aec0b183102)]:
  - @quilted/graphql@3.5.0

## 0.5.0

### Minor Changes

- [#942](https://github.com/lemonmade/quilt/pull/942) [`ffc7101`](https://github.com/lemonmade/quilt/commit/ffc7101a4f25bcc9cae0151124c99aa5e46e5525) Thanks [@lemonmade](https://github.com/lemonmade)! - Added a `source` option to the `graphql()` build feature. Setting `source: false` omits the operation source from the transformed `.graphql` modules — each module then contains only the operation's `id`, `type`, and `name`, keeping query text out of your JavaScript bundles entirely. This is designed for "persisted" GraphQL operations: pair it with the existing `manifest` option (which still receives the full source for every operation, so a server can map `id` back to the executable document) and with the `source` option of `createGraphQLFetch()` (which omits the missing source from requests). Fragment-only documents keep their source regardless, since they only exist at runtime to be inlined into the operations that `#import` them.

## 0.4.6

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
  - @quilted/assets@0.1.10

## 0.4.5

### Patch Changes

- [`3c4a5ac`](https://github.com/lemonmade/quilt/commit/3c4a5ac934e1648be6843f8cd880a53f7c29aeb4) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve asset output for Cloudflare plugin

## 0.4.4

### Patch Changes

- [`5d76abd`](https://github.com/lemonmade/quilt/commit/5d76abd1d5aae776b41af46cc60b9055ad4934bb) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix incorrect import for @quilted/quilt/hono

## 0.4.3

### Patch Changes

- [`c0f15dd`](https://github.com/lemonmade/quilt/commit/c0f15dd195d9b5356e1a93cc155ef8dac8a59ce8) Thanks [@lemonmade](https://github.com/lemonmade)! - Allow namespace props in Babel

## 0.4.2

### Patch Changes

- [#879](https://github.com/lemonmade/quilt/pull/879) [`46af050`](https://github.com/lemonmade/quilt/commit/46af050759eb1113e97b1f1aeca1e76a7dde7af9) Thanks [@lemonmade](https://github.com/lemonmade)! - More HTML template and asset inlining improvements

## 0.4.1

### Patch Changes

- [`3a59596`](https://github.com/lemonmade/quilt/commit/3a59596ce09e373cb48da20fa55f360fe815351a) Thanks [@lemonmade](https://github.com/lemonmade)! - Add support for additional Rollup plugins in runtimes

## 0.4.0

### Minor Changes

- [#872](https://github.com/lemonmade/quilt/pull/872) [`8bf65e7`](https://github.com/lemonmade/quilt/commit/8bf65e797f929ee95730323426c229409e65c9a4) Thanks [@lemonmade](https://github.com/lemonmade)! - Replace @quilted/request-router with Hono

## 0.3.3

### Patch Changes

- [#871](https://github.com/lemonmade/quilt/pull/871) [`c16b322`](https://github.com/lemonmade/quilt/commit/c16b3224d3c86bc3a3b6f6af44267650d1e8dc1d) Thanks [@lemonmade](https://github.com/lemonmade)! - Remove @quilt/quilt/globals module

- Updated dependencies [[`c16b322`](https://github.com/lemonmade/quilt/commit/c16b3224d3c86bc3a3b6f6af44267650d1e8dc1d)]:
  - @quilted/babel@0.2.4
  - @quilted/graphql@3.3.9

## 0.3.2

### Patch Changes

- [#863](https://github.com/lemonmade/quilt/pull/863) [`3e3e030`](https://github.com/lemonmade/quilt/commit/3e3e030d4e55c24efa79698c3dd18c8b627a864c) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix asset inlining for the default entry

## 0.3.1

### Patch Changes

- [`a2f9cbd`](https://github.com/lemonmade/quilt/commit/a2f9cbdee1f81b1fbc32d832c96511a194084a4b) Thanks [@lemonmade](https://github.com/lemonmade)! - More development dependency updates

- Updated dependencies [[`0312ff0`](https://github.com/lemonmade/quilt/commit/0312ff034b94605abc80c5b343a49c688c0ba618), [`a2f9cbd`](https://github.com/lemonmade/quilt/commit/a2f9cbdee1f81b1fbc32d832c96511a194084a4b)]:
  - @quilted/assets@0.1.9
  - @quilted/babel@0.2.3

## 0.3.0

### Minor Changes

- [`c90ebb7`](https://github.com/lemonmade/quilt/commit/c90ebb7fc1ad1c7de7b384bfe06102879de3c1f5) Thanks [@lemonmade](https://github.com/lemonmade)! - Update rollup, esbuild, vite, and vitest

## 0.2.48

### Patch Changes

- [`b1744f5`](https://github.com/lemonmade/quilt/commit/b1744f5277102f82663f1423cc3ee0e0bdecb865) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix import assertions by requiring Node 20.10+ for Rollup plugin

## 0.2.47

### Patch Changes

- [#855](https://github.com/lemonmade/quilt/pull/855) [`56b1ee6`](https://github.com/lemonmade/quilt/commit/56b1ee684e2ebf08d5f09ea3ec45bfb37716f78f) Thanks [@robin-drexler](https://github.com/robin-drexler)! - add import attribute to support node >=22

## 0.2.46

### Patch Changes

- [`c421ad9`](https://github.com/lemonmade/quilt/commit/c421ad92ce5554d2b6b9c0b44f24378759dce5ab) Thanks [@lemonmade](https://github.com/lemonmade)! - Allow additional entries to be marked as inlined to include their content in the browser asset manifest

- Updated dependencies [[`c421ad9`](https://github.com/lemonmade/quilt/commit/c421ad92ce5554d2b6b9c0b44f24378759dce5ab)]:
  - @quilted/assets@0.1.8

## 0.2.45

### Patch Changes

- [`3a20ff9`](https://github.com/lemonmade/quilt/commit/3a20ff9101119d07bad8ddfbf414be4d3833c3b1) Thanks [@lemonmade](https://github.com/lemonmade)! - Simplify default async input equality check, and remove `dequal` as a framework dependency

- Updated dependencies []:
  - @quilted/graphql@3.3.7

## 0.2.44

### Patch Changes

- [`c473811`](https://github.com/lemonmade/quilt/commit/c4738114a35673a172754154c989900cee56e03f) Thanks [@lemonmade](https://github.com/lemonmade)! - Remove default typename in Rollup GraphQL plugin

## 0.2.43

### Patch Changes

- [`b830bab`](https://github.com/lemonmade/quilt/commit/b830bab9fb4cf2bd51aa665c4750ddf114312887) Thanks [@lemonmade](https://github.com/lemonmade)! - Add GraphQL operation type to Rollup output

## 0.2.42

### Patch Changes

- [`f779435`](https://github.com/lemonmade/quilt/commit/f779435d9b943d342c058bcf2e3049696c1a512e) Thanks [@lemonmade](https://github.com/lemonmade)! - Add basic support for SRI hashes

- Updated dependencies [[`f779435`](https://github.com/lemonmade/quilt/commit/f779435d9b943d342c058bcf2e3049696c1a512e)]:
  - @quilted/assets@0.1.4

## 0.2.41

### Patch Changes

- [`fa9a629`](https://github.com/lemonmade/quilt/commit/fa9a62986d5cdc1f120f9d98f70f6b94b9362b00) Thanks [@lemonmade](https://github.com/lemonmade)! - More asset manifest fixes

- [`539002b`](https://github.com/lemonmade/quilt/commit/539002bc51ae3767cd2178377a0bd6d9b060e7d5) Thanks [@lemonmade](https://github.com/lemonmade)! - Omit worker entry from asset manifests

## 0.2.40

### Patch Changes

- [#805](https://github.com/lemonmade/quilt/pull/805) [`4995757`](https://github.com/lemonmade/quilt/commit/49957579a4811a1c310635f5dcdb4e67668ec22e) Thanks [@lemonmade](https://github.com/lemonmade)! - Allow server entry from `exports`

- [#805](https://github.com/lemonmade/quilt/pull/805) [`4995757`](https://github.com/lemonmade/quilt/commit/49957579a4811a1c310635f5dcdb4e67668ec22e) Thanks [@lemonmade](https://github.com/lemonmade)! - Compress built asset manifest and allow multiple named entries

- [#805](https://github.com/lemonmade/quilt/pull/805) [`4995757`](https://github.com/lemonmade/quilt/commit/49957579a4811a1c310635f5dcdb4e67668ec22e) Thanks [@lemonmade](https://github.com/lemonmade)! - Use more `package.json` for browser entrypoint

- Updated dependencies [[`4995757`](https://github.com/lemonmade/quilt/commit/49957579a4811a1c310635f5dcdb4e67668ec22e)]:
  - @quilted/assets@0.1.3

## 0.2.39

### Patch Changes

- [#803](https://github.com/lemonmade/quilt/pull/803) [`3af36eb`](https://github.com/lemonmade/quilt/commit/3af36ebb90db5506d311d77c0621b79cc5485c9d) Thanks [@lemonmade](https://github.com/lemonmade)! - Add manifest entries for all async modules

## 0.2.38

### Patch Changes

- [`520a002`](https://github.com/lemonmade/quilt/commit/520a00204f5d2f7674f78c510109092a4b7648a3) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix `runtime.output.clean` in app server

- Updated dependencies []:
  - @quilted/graphql@3.3.4

## 0.2.37

### Patch Changes

- [`805faf3`](https://github.com/lemonmade/quilt/commit/805faf3201bf4ee97ddb078f97f7660f52fc296b) Thanks [@lemonmade](https://github.com/lemonmade)! - Make server build directory emptying configurable

## 0.2.36

### Patch Changes

- [`6e879a9`](https://github.com/lemonmade/quilt/commit/6e879a958ec57761a03a4c33bf482644fd78f6a8) Thanks [@lemonmade](https://github.com/lemonmade)! - Remove unnecessary imports in browser builds

## 0.2.35

### Patch Changes

- [`759b46c`](https://github.com/lemonmade/quilt/commit/759b46c6b47efb14889b9ac80c416893bf90e83e) Thanks [@lemonmade](https://github.com/lemonmade)! - Upgrade Vite and Vitest dependencies

## 0.2.34

### Patch Changes

- [`087943b`](https://github.com/lemonmade/quilt/commit/087943b0dc93ed23617711f1527a45772177b182) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix errors when `.esnext` dependencies have tsconfig files

## 0.2.33

### Patch Changes

- [`5ba0530`](https://github.com/lemonmade/quilt/commit/5ba053056ed3b8a0f012fbce74e86227468b60df) Thanks [@lemonmade](https://github.com/lemonmade)! - Add basic service worker plugin

## 0.2.32

### Patch Changes

- [`a1f03cc`](https://github.com/lemonmade/quilt/commit/a1f03ccea00a39d8300108f9f6728db3d5ddc9ff) Thanks [@lemonmade](https://github.com/lemonmade)! - Only include JavaScript source entries in Rollup plugin

## 0.2.31

### Patch Changes

- [`7e355e3`](https://github.com/lemonmade/quilt/commit/7e355e3b2eb0819af8ea4181d40f9462def0d1a0) Thanks [@lemonmade](https://github.com/lemonmade)! - Add `dequal` to framework bundle

- Updated dependencies []:
  - @quilted/graphql@3.1.2

## 0.2.30

### Patch Changes

- [`ace1145`](https://github.com/lemonmade/quilt/commit/ace1145130c7beed5edd0ce83cbdf071c6d40105) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix path resolution for explicitly specified entries

- [`d35b1dc`](https://github.com/lemonmade/quilt/commit/d35b1dcb739a815100917651bdf5409cc82a9328) Thanks [@lemonmade](https://github.com/lemonmade)! - Allow passing a function to `quiltPackage()` `entries` option

- [`c23b326`](https://github.com/lemonmade/quilt/commit/c23b32635d91198ec34efd61427521878d6df42c) Thanks [@lemonmade](https://github.com/lemonmade)! - Make default entries for project account for one layer of nested export conditions

## 0.2.29

### Patch Changes

- [`8011209`](https://github.com/lemonmade/quilt/commit/8011209b6a424dd39876615edd9642746cd37026) Thanks [@lemonmade](https://github.com/lemonmade)! - Noop server-only components in browser builds

- Updated dependencies [[`a3ccf09`](https://github.com/lemonmade/quilt/commit/a3ccf09dd02620985a33d850dfa28d3e817a4b20)]:
  - @quilted/graphql@3.1.1

## 0.2.28

### Patch Changes

- [`b6db07e`](https://github.com/lemonmade/quilt/commit/b6db07e54ce2b9433eca6bf979d6ada1ee6efd37) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix app server hot reloading

## 0.2.27

### Patch Changes

- [`4fac90a`](https://github.com/lemonmade/quilt/commit/4fac90a52b8efff96572b5f2ae93b40eac2fcf34) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix async module import resolution

- [`fb45f13`](https://github.com/lemonmade/quilt/commit/fb45f13ef3d4be82f7edde567ed3247931957701) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix usage of magic "env" module

## 0.2.26

### Patch Changes

- [`473928a`](https://github.com/lemonmade/quilt/commit/473928a44115f8c27521d66cfe68cc5e213c5a54) Thanks [@lemonmade](https://github.com/lemonmade)! - Update development dependencies

## 0.2.25

### Patch Changes

- [`2a59a4c`](https://github.com/lemonmade/quilt/commit/2a59a4c89141c42853f7afa5c3497eae97982a5b) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix server resolution for async components

## 0.2.24

### Patch Changes

- [#699](https://github.com/lemonmade/quilt/pull/699) [`8335c47`](https://github.com/lemonmade/quilt/commit/8335c47fa1896ad65d5cd218fe068f22627815d9) Thanks [@lemonmade](https://github.com/lemonmade)! - Update async APIs

- Updated dependencies [[`d4bda43`](https://github.com/lemonmade/quilt/commit/d4bda430900d0e4afd5ccecb04abe9ac81245486), [`8335c47`](https://github.com/lemonmade/quilt/commit/8335c47fa1896ad65d5cd218fe068f22627815d9)]:
  - @quilted/graphql@3.0.2
  - @quilted/babel@0.2.2

## 0.2.23

### Patch Changes

- [`f85e7a59`](https://github.com/lemonmade/quilt/commit/f85e7a59e266010b0623d403b9971a984937a768) Thanks [@lemonmade](https://github.com/lemonmade)! - Update Rollup, Vite, and ESBuild

## 0.2.22

### Patch Changes

- [`fd3760de`](https://github.com/lemonmade/quilt/commit/fd3760de3f26de96f4e6ec622416259a110dda3f) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix module entrypoint names

## 0.2.21

### Patch Changes

- [`704e17f0`](https://github.com/lemonmade/quilt/commit/704e17f0336e2cde642d5fd39badf23e9c072944) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve `runtime` build option

## 0.2.20

### Patch Changes

- [`545ec714`](https://github.com/lemonmade/quilt/commit/545ec714275700c550e6586c7a0490b1ee321b6d) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix server output directory

## 0.2.19

### Patch Changes

- [#675](https://github.com/lemonmade/quilt/pull/675) [`e7115258`](https://github.com/lemonmade/quilt/commit/e7115258241d9e049280224d205e2c40bb31d3ca) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve output directories and names

## 0.2.18

### Patch Changes

- [`4ddf0b91`](https://github.com/lemonmade/quilt/commit/4ddf0b9150024bed06e76ad1c126c0eba5d3366d) Thanks [@lemonmade](https://github.com/lemonmade)! - Allow server runtimes to declare a default `bundle` option

## 0.2.17

### Patch Changes

- [`24ed767c`](https://github.com/lemonmade/quilt/commit/24ed767c3e5b8617ab1a6db0ffd648bb2aabfda6) Thanks [@lemonmade](https://github.com/lemonmade)! - Add Deno server runtime

## 0.2.16

### Patch Changes

- [`ccfcb53c`](https://github.com/lemonmade/quilt/commit/ccfcb53ceb168423a8c687118703a5de53cd1d85) Thanks [@lemonmade](https://github.com/lemonmade)! - Read .env files from the workspace root by default

- [`b87efb0f`](https://github.com/lemonmade/quilt/commit/b87efb0f426e53ede2c5cb3e0b20d00140f2bf40) Thanks [@lemonmade](https://github.com/lemonmade)! - Make worker entries preserve side effects

- [`ccfcb53c`](https://github.com/lemonmade/quilt/commit/ccfcb53ceb168423a8c687118703a5de53cd1d85) Thanks [@lemonmade](https://github.com/lemonmade)! - Support browser and server env module in development

## 0.2.15

### Patch Changes

- [`b53acce3`](https://github.com/lemonmade/quilt/commit/b53acce3e2c5a4a1d10b72ee954808593f074bb4) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix TypeScript aliases plugin

## 0.2.14

### Patch Changes

- [#669](https://github.com/lemonmade/quilt/pull/669) [`73127e7f`](https://github.com/lemonmade/quilt/commit/73127e7f32d15ddcdf1ea025eabcb2830e5ba559) Thanks [@lemonmade](https://github.com/lemonmade)! - Add runtime overrides

- [`79845135`](https://github.com/lemonmade/quilt/commit/79845135aababc08b3a02b19a23c8b83d4dbdb82) Thanks [@lemonmade](https://github.com/lemonmade)! - Update rollup-plugin-visualizer to remove peer dependency error

## 0.2.13

### Patch Changes

- [`5a1a3343`](https://github.com/lemonmade/quilt/commit/5a1a33433e1a944bfbbc7562da5e6775585398d3) Thanks [@lemonmade](https://github.com/lemonmade)! - Add async rollup plugin to Vite builds

## 0.2.12

### Patch Changes

- [`c680fb6c`](https://github.com/lemonmade/quilt/commit/c680fb6cf997358892d1aac9189e561159067f8c) Thanks [@lemonmade](https://github.com/lemonmade)! - Output workers as ESModules when supported

## 0.2.11

### Patch Changes

- [`ceb1549f`](https://github.com/lemonmade/quilt/commit/ceb1549f81d7ab451cfacca53c6d6d9664e72e42) Thanks [@lemonmade](https://github.com/lemonmade)! - More development worker tweaks

## 0.2.10

### Patch Changes

- [`7b3e9a9a`](https://github.com/lemonmade/quilt/commit/7b3e9a9a4b63e76ec4224cccc9a8449b83c93a4d) Thanks [@lemonmade](https://github.com/lemonmade)! - Update worker factories to return actual `Worker` classes

## 0.2.9

### Patch Changes

- [`e81fc8cb`](https://github.com/lemonmade/quilt/commit/e81fc8cb3fa3b429a91db83e30fcb56bdc7f776a) Thanks [@lemonmade](https://github.com/lemonmade)! - Upgrade Vite

## 0.2.8

### Patch Changes

- [`8f5849b0`](https://github.com/lemonmade/quilt/commit/8f5849b0f9fae9f817d269ce763461f4d6ce409c) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix incorrect browser support for UC and QQ browsers

## 0.2.7

### Patch Changes

- [`6c7371f7`](https://github.com/lemonmade/quilt/commit/6c7371f7a34ce89383adec9501ca31db5ce4d3c7) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix asset references during development

- [`807b8e66`](https://github.com/lemonmade/quilt/commit/807b8e6644ef79d00dc631da4633647d119f0cd6) Thanks [@lemonmade](https://github.com/lemonmade)! - Add support for multi-entry modules

- [`274e09ea`](https://github.com/lemonmade/quilt/commit/274e09eaf9ecd0626298941a68a9984b6ca6f488) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix monorepo aliases plugin

- [`85c21b4f`](https://github.com/lemonmade/quilt/commit/85c21b4f35b1b7949fe445f25b25282f326d4833) Thanks [@lemonmade](https://github.com/lemonmade)! - Clean up internal imports in apps and packages

## 0.2.6

### Patch Changes

- [`e77a644c`](https://github.com/lemonmade/quilt/commit/e77a644cfaf528cd635f4bc26814c7ccb654e515) Thanks [@lemonmade](https://github.com/lemonmade)! - Add more development features to Vite plugin

## 0.2.5

### Patch Changes

- [`465883e1`](https://github.com/lemonmade/quilt/commit/465883e12571bee9d6e8c8d517ebf6da384687b2) Thanks [@lemonmade](https://github.com/lemonmade)! - Add support for automatic in-repo source aliases

## 0.2.4

### Patch Changes

- [`533e7d76`](https://github.com/lemonmade/quilt/commit/533e7d766fb1a0d023c3aabf60cadb59cadecd73) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve Vite and Rollup plugins

## 0.2.3

### Patch Changes

- [`c5f61853`](https://github.com/lemonmade/quilt/commit/c5f61853fe0692e98f735fa55218a96b1b3f75f7) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix root module resolution for app rollup plugins

- [`47103ea8`](https://github.com/lemonmade/quilt/commit/47103ea851be46d6203ebecdf0f73ef2c42f727a) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix .mjs extension preference during node resolution

## 0.2.2

### Patch Changes

- [`72f03357`](https://github.com/lemonmade/quilt/commit/72f03357570579ab4925fcc888903d63b2e388e7) Thanks [@lemonmade](https://github.com/lemonmade)! - Use file name of input to determine server output file name

## 0.2.1

### Patch Changes

- [`54b0f412`](https://github.com/lemonmade/quilt/commit/54b0f412081f1c795d54f06ec7c54ccdfeceb3b7) Thanks [@lemonmade](https://github.com/lemonmade)! - Use entry file name as the name of app output bundles

- [`9aff55ff`](https://github.com/lemonmade/quilt/commit/9aff55fffcdcd6ccdc6adbb8a50c7500b30dd144) Thanks [@lemonmade](https://github.com/lemonmade)! - Support custom source code React import source when using esbuild

## 0.2.0

### Minor Changes

- [#645](https://github.com/lemonmade/quilt/pull/645) [`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca) Thanks [@lemonmade](https://github.com/lemonmade)! - Removed CommonJS support

  The `require` export condition is no longer provided by any package. Quilt only supports ESModules, so if you need to use the CommonJS version, you will need to pre-process Quilt’s output code on your own.

### Patch Changes

- [#645](https://github.com/lemonmade/quilt/pull/645) [`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca) Thanks [@lemonmade](https://github.com/lemonmade)! - Move worker tooling configuration

- [#645](https://github.com/lemonmade/quilt/pull/645) [`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca) Thanks [@lemonmade](https://github.com/lemonmade)! - Add dedicated Babel package

- Updated dependencies [[`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca), [`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca), [`5d346a24`](https://github.com/lemonmade/quilt/commit/5d346a240ca95592c8623560ab1721935d6df1fa)]:
  - @quilted/babel@0.2.0
  - @quilted/graphql@3.0.0
  - @quilted/assets@0.1.0

## 0.1.19

### Patch Changes

- [`66518aa6`](https://github.com/lemonmade/quilt/commit/66518aa6efafe74b4e8efc97e3bf62895825d8d0) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix app rollup plugin

## 0.1.18

### Patch Changes

- [`ad6c5946`](https://github.com/lemonmade/quilt/commit/ad6c5946afccf8e0a839cab9476e0583ecbc6953) Thanks [@lemonmade](https://github.com/lemonmade)! - More rollup module fixes

## 0.1.17

### Patch Changes

- [`aff6bdd6`](https://github.com/lemonmade/quilt/commit/aff6bdd615f35d788ef4345ca34df079d4ff4d2f) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve module hash logic

- [`48beeccb`](https://github.com/lemonmade/quilt/commit/48beeccb4366c73ee1040221414af690ccba0958) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix module template and rollup build

## 0.1.16

### Patch Changes

- [`ddd42cdd`](https://github.com/lemonmade/quilt/commit/ddd42cdd8c3e15a511579b327bde31c0234f4c16) Thanks [@lemonmade](https://github.com/lemonmade)! - Add module rollup plugin

## 0.1.15

### Patch Changes

- [`750dd6b9`](https://github.com/lemonmade/quilt/commit/750dd6b9cb6a18648cc793f57579fb0b64cb23bc) Thanks [@lemonmade](https://github.com/lemonmade)! - Update Rollup dependencies

- [`750dd6b9`](https://github.com/lemonmade/quilt/commit/750dd6b9cb6a18648cc793f57579fb0b64cb23bc) Thanks [@lemonmade](https://github.com/lemonmade)! - Add GraphQL transforms to package rollup helpers

- [`750dd6b9`](https://github.com/lemonmade/quilt/commit/750dd6b9cb6a18648cc793f57579fb0b64cb23bc) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix invalid `esbuild` target

- Updated dependencies [[`750dd6b9`](https://github.com/lemonmade/quilt/commit/750dd6b9cb6a18648cc793f57579fb0b64cb23bc)]:
  - @quilted/assets@0.0.5

## 0.1.14

### Patch Changes

- [`3c223309`](https://github.com/lemonmade/quilt/commit/3c22330964279610b544a26c5a30b9e2fc8c1272) Thanks [@lemonmade](https://github.com/lemonmade)! - Add ESNext plugin

## 0.1.13

### Patch Changes

- [`7dcd1872`](https://github.com/lemonmade/quilt/commit/7dcd18722e249f034b231cbc633c965de1bbac5b) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix rollup build for packages

## 0.1.12

### Patch Changes

- [`e582445d`](https://github.com/lemonmade/quilt/commit/e582445d0b72fc3c617d0f9492e2d67116c2ac33) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix package builds

## 0.1.11

### Patch Changes

- [`a1ecacac`](https://github.com/lemonmade/quilt/commit/a1ecacaca6229233cdecb7d27cb6165974aefcc6) Thanks [@lemonmade](https://github.com/lemonmade)! - Add package rollup config

- [`06b9abe3`](https://github.com/lemonmade/quilt/commit/06b9abe3a399e04b9fb9e8abe82b5f4d87e005dd) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix some output file names

## 0.1.10

### Patch Changes

- [`488b2c89`](https://github.com/lemonmade/quilt/commit/488b2c89b467b97feaf1e6f189bbf8c1aeea80f3) Thanks [@lemonmade](https://github.com/lemonmade)! - Delete build files on build

- [`0dafd7d0`](https://github.com/lemonmade/quilt/commit/0dafd7d02d9a361e06b2968f3dda48a30552a1f1) Thanks [@lemonmade](https://github.com/lemonmade)! - Add support for browserlist configuration

## 0.1.9

### Patch Changes

- [`afadefe6`](https://github.com/lemonmade/quilt/commit/afadefe6d6fc6b62c17bbc318f9c13c50ef50b7b) Thanks [@lemonmade](https://github.com/lemonmade)! - Add automatic detection of entrypoints

- [`36751497`](https://github.com/lemonmade/quilt/commit/36751497d36fd9bea227c2baf55a302d54468863) Thanks [@lemonmade](https://github.com/lemonmade)! - Add tsconfig aliases plugin

## 0.1.8

### Patch Changes

- [`86430876`](https://github.com/lemonmade/quilt/commit/864308760c9105cfe4b403ea54916c314af0e50b) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix asset manifest plugins

- [`e2038611`](https://github.com/lemonmade/quilt/commit/e203861184c39bc008ed7358f541944aa7db1cdd) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix 'use client' directive in server builds

## 0.1.7

### Patch Changes

- [`f450b0e4`](https://github.com/lemonmade/quilt/commit/f450b0e4ff5026dfd98f8fa044fb1fa26c0861bf) Thanks [@lemonmade](https://github.com/lemonmade)! - Actually fix Babel `target` option

- [`29564cdc`](https://github.com/lemonmade/quilt/commit/29564cdcd0f82cb5bb2eee6d76ad9314db28d14c) Thanks [@lemonmade](https://github.com/lemonmade)! - Add asset plugins

## 0.1.6

### Patch Changes

- [`a2615aa0`](https://github.com/lemonmade/quilt/commit/a2615aa06a3cd146111996c8401466c5d8b9be09) Thanks [@lemonmade](https://github.com/lemonmade)! - Default to GraphQL in app server

- [`2a0b85fe`](https://github.com/lemonmade/quilt/commit/2a0b85fe4a2d07ce107e52a3f246728c7c38fbf2) Thanks [@lemonmade](https://github.com/lemonmade)! - Add CSS plugin to app

- [`a2615aa0`](https://github.com/lemonmade/quilt/commit/a2615aa06a3cd146111996c8401466c5d8b9be09) Thanks [@lemonmade](https://github.com/lemonmade)! - Remove 'use client' warnings

## 0.1.5

### Patch Changes

- [`3b3db683`](https://github.com/lemonmade/quilt/commit/3b3db6833608df10274f6335182164856c19cbdc) Thanks [@lemonmade](https://github.com/lemonmade)! - Switch to a config generator function

- [`97583dc1`](https://github.com/lemonmade/quilt/commit/97583dc12973cc7e378ffcd9815ecc098f3ecbeb) Thanks [@lemonmade](https://github.com/lemonmade)! - Add CSS plugin

## 0.1.4

### Patch Changes

- [`2a36d5b8`](https://github.com/lemonmade/quilt/commit/2a36d5b8cb5178c3a51d441f754526f0b3b58571) Thanks [@lemonmade](https://github.com/lemonmade)! - Add source code plugin

## 0.1.3

### Patch Changes

- [`4841dca5`](https://github.com/lemonmade/quilt/commit/4841dca5fb9817c8873b06c1790b3f4a05bc62d6) Thanks [@lemonmade](https://github.com/lemonmade)! - Add GraphQL plugins

- [`34b06933`](https://github.com/lemonmade/quilt/commit/34b06933ea46eedace0caef682ae6aadea3f4ea8) Thanks [@lemonmade](https://github.com/lemonmade)! - Add output options

## 0.1.2

### Patch Changes

- [`27496819`](https://github.com/lemonmade/quilt/commit/274968195084a07507f67622c441aaabc2c429e7) Thanks [@lemonmade](https://github.com/lemonmade)! - Add Node plugins

- [`b481f939`](https://github.com/lemonmade/quilt/commit/b481f9399548b61096caf093d77658b9c9d2a789) Thanks [@lemonmade](https://github.com/lemonmade)! - Add visualizer and minify plugin

## 0.1.1

### Patch Changes

- [`513f349a`](https://github.com/lemonmade/quilt/commit/513f349a4415af3fd4f6848532ea32a59385512c) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix initial rollup plugins
