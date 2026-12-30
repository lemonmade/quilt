# `@quilted/assets`

Small, framework-agnostic helpers that turn Quilt’s asset build manifests into the scripts, styles and preload headers each page needs.

## Installation

```bash
# npm
npm install @quilted/assets --save
# pnpm
pnpm add @quilted/assets
# yarn
yarn add @quilted/assets
```

Most apps don’t install this package directly. Everything it exports is available from `@quilted/quilt/assets` (and from `@quilted/quilt/server`), and Quilt’s build tools give you a ready-made `BrowserAssets` class through the `quilt:module/assets` magic module.

## Usage

### Looking up assets for a page

The `BrowserAssets` interface describes an object that knows which JavaScript and CSS files belong to an entry point or to a set of modules. In a Quilt app, you get an instance from the `quilt:module/assets` magic module:

```ts
import {BrowserAssets} from 'quilt:module/assets';

const assets = new BrowserAssets();

// Assets for the main browser entry, picking the right build for this request
const entry = assets.entry({request});

entry.script?.asset.source; // '/assets/app.a1b2c3.js'
entry.style?.syncDependencies; // CSS files the entry needs right away

// Assets for lazy-loaded modules used while rendering this request
const modules = assets.modules(['./features/Product.tsx'], {request});
```

Each `BrowserAssetsEntry` has an optional `script` and `style`, each with the main `asset` plus `syncDependencies` and `asyncDependencies`. An `Asset` is a `source` URL, optional inline `content`, and any extra `attributes` (like `integrity`).

### Building `BrowserAssets` from manifests

If you produce manifests yourself (for example, one per browser target), `BrowserAssetsFromManifests` implements `BrowserAssets` on top of them. The optional `cacheKey()` function picks a manifest for each request by matching against each manifest’s `key`:

```ts
import {
  BrowserAssetsFromManifests,
  type AssetBuildManifest,
} from '@quilted/assets';

declare const modernManifest: AssetBuildManifest;
declare const legacyManifest: AssetBuildManifest;
declare function isModernBrowser(userAgent: string): boolean;

// `modernManifest.key` is 'modules=true', matching the cache key below
const assets = new BrowserAssetsFromManifests([modernManifest], {
  defaultManifest: legacyManifest,
  cacheKey(request) {
    const userAgent = request.headers.get('User-Agent') ?? '';
    return {modules: isModernBrowser(userAgent) ? 'true' : undefined};
  },
});
```

### Rendering tags and preload headers

The attribute helpers convert an `Asset` into the attributes for a `<script>`, `<link rel="stylesheet">`, or `<link rel="preload">` element, adding `crossorigin` automatically for assets on another origin:

```ts
import {
  scriptAssetAttributes,
  scriptAssetPreloadAttributes,
  styleAssetAttributes,
  styleAssetPreloadAttributes,
} from '@quilted/assets';

const script = scriptAssetAttributes(asset); // {type, src, crossorigin, ...}
const preload = scriptAssetPreloadAttributes(asset); // {rel: 'modulepreload', href, as: 'script', ...}
```

To send the same hints as HTTP `Link` headers, use `preloadScriptAssetHeader()`, `preloadStyleAssetHeader()`, or the lower-level `preloadHeader()`:

```ts
import {
  preloadScriptAssetHeader,
  preloadStyleAssetHeader,
} from '@quilted/assets';

headers.append('Link', preloadScriptAssetHeader(scriptAsset));
headers.append('Link', preloadStyleAssetHeader(styleAsset));
```

## Learn more

- [Server rendering](../../documentation/features/server-rendering.md)
- [App server entries](../../documentation/projects/apps/server.md)
- [Browser entries and build targets](../../documentation/projects/apps/browser.md)
