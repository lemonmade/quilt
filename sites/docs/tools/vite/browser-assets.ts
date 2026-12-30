/**
 * `quilt:module/assets` — the module Quilt's renderer imports to learn which
 * `<script>` / `<link>` tags a server-rendered document needs.
 *
 * Quilt declares this module (see `@quilted/quilt/modules`) but leaves its
 * implementation to whatever bundler builds the browser entry. When Quilt's
 * own Rollup build is in charge it provides one; this site is built by Vite and
 * the Cloudflare plugin instead, so this file implements it:
 *
 * - In dev, entries point at Vite's dev server (`/@vite/client` + the browser
 *   entry as source), which also injects CSS itself.
 * - In production, the client build's `.vite/manifest.json` is converted into
 *   Quilt's `AssetBuildManifest` and inlined into the worker bundle.
 */

import * as crypto from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';

import type {
  Plugin,
  Manifest as ViteManifest,
  ManifestChunk as ViteManifestChunk,
} from 'vite';
import type {
  AssetBuildAsset,
  AssetBuildManifest,
  AssetBuildModuleEntry,
} from '@quilted/quilt/server';

const MODULE_ID = 'quilt:module/assets';
const DEV_RESOLVED_ID = '\0quilt:module/assets/development.js';
const PRODUCTION_RESOLVED_ID = '\0quilt:module/assets/production.js';
const PLACEHOLDER = '__QUILT_DOCS_ASSET_MANIFEST__';
const BROWSER_ENTRY = 'app/browser.tsx';

/** Public base for every built browser asset. Must match Vite's `base`. */
export const ASSET_BASE = '/';

/** Quilt's numeric asset-type discriminators (`AssetBuildAssetType`). */
const STYLE = 1 as const;
const SCRIPT = 2 as const;

export function devBrowserAssetsPlugin(): Plugin {
  return {
    name: 'quilt-docs/dev-browser-assets',
    enforce: 'pre',
    resolveId(id) {
      return id === MODULE_ID ? DEV_RESOLVED_ID : null;
    },
    load(id) {
      if (id !== DEV_RESOLVED_ID) return null;

      // Vite serves the entry as source and owns stylesheet injection in dev,
      // so there is no manifest to read and no `style` to report — the entry
      // is the module graph's root plus the HMR client.
      return `
export class BrowserAssets {
  entry({id = '.'} = {}) {
    if (id !== '.' && id !== './') return {script: undefined, style: undefined};

    return {
      script: {
        asset: {source: '/${BROWSER_ENTRY}', attributes: {type: 'module'}},
        syncDependencies: [
          {source: '/@vite/client', attributes: {type: 'module'}},
        ],
        asyncDependencies: [],
      },
      style: undefined,
    };
  }

  modules() {
    return [];
  }
}
`;
    },
  };
}

export function productionBrowserAssetsPlugin(): Plugin[] {
  let clientOutDir = '';
  let workerOutDir = '';

  const resolvePlugin: Plugin = {
    name: 'quilt-docs/production-browser-assets',
    enforce: 'pre',

    configResolved(config) {
      const resolveOut = (dir: string | undefined, fallback: string) =>
        path.resolve(config.root, dir ?? path.join('dist', fallback));

      clientOutDir = resolveOut(
        config.environments?.client?.build?.outDir,
        'client',
      );

      // The Cloudflare Vite plugin names the worker environment's output
      // directory after wrangler.toml's `name` (e.g. `dist/quilt_docs/`).
      const workerEnvironment = Object.keys(config.environments ?? {}).find(
        (name) => name !== 'client',
      );
      workerOutDir = resolveOut(
        workerEnvironment
          ? config.environments?.[workerEnvironment]?.build?.outDir
          : undefined,
        workerEnvironment ?? 'worker',
      );
    },

    resolveId(id) {
      return id === MODULE_ID ? PRODUCTION_RESOLVED_ID : null;
    },

    load(id) {
      if (id !== PRODUCTION_RESOLVED_ID) return null;

      // The manifest is patched into this string on disk by `postBuildPlugin`
      // below — the worker environment builds *before* the client, so the Vite
      // manifest doesn't exist yet at this point.
      return `
import {BrowserAssetsFromManifests} from '@quilted/quilt/server';

const manifest = JSON.parse('${PLACEHOLDER}');

export class BrowserAssets extends BrowserAssetsFromManifests {
  constructor() {
    super([manifest]);
  }
}
`;
    },
  };

  const postBuildPlugin: Plugin = {
    name: 'quilt-docs/production-browser-assets-post-build',
    apply: 'build',

    closeBundle() {
      // Only once the client build has written a fresh manifest. Running after
      // the worker build would read the *previous* build's manifest from disk
      // and patch it in, leaving nothing for the fresh one to replace.
      if (this.environment?.name !== 'client') return;

      const manifestPath = path.join(clientOutDir, '.vite', 'manifest.json');
      if (!fs.existsSync(manifestPath)) return;

      const viteManifest: ViteManifest = JSON.parse(
        fs.readFileSync(manifestPath, 'utf-8'),
      );

      // Escape for embedding inside a JS string literal. Both quote characters
      // are escaped because the bundler decides which one wraps the literal —
      // it rewrote the single quotes above into double quotes — and an
      // unescaped `"` in the JSON would then end the string mid-manifest and
      // produce a worker that fails to parse at startup.
      const serialized = JSON.stringify(
        assetBuildManifest(viteManifest, clientOutDir),
      )
        .replaceAll('\\', '\\\\')
        .replaceAll("'", "\\'")
        .replaceAll('"', '\\"');

      for (const file of jsFilesContaining(workerOutDir, PLACEHOLDER)) {
        const contents = fs.readFileSync(file, 'utf-8');
        fs.writeFileSync(file, contents.replace(PLACEHOLDER, serialized));
      }

      // Workers Static Assets serves `dist/client/` as-is; the Vite manifest
      // is a build artifact, not something to publish.
      fs.writeFileSync(path.join(clientOutDir, '.assetsignore'), '.vite\n');
    },
  };

  return [resolvePlugin, postBuildPlugin];
}

/**
 * Transforms Vite's per-module manifest into Quilt's `AssetBuildManifest`.
 *
 * The two disagree about shape in the way that matters here: Vite lists each
 * chunk's *direct* imports, while Quilt wants each module's fully-resolved
 * sync dependency set, as indices into one deduplicated asset table. So the
 * imports are walked transitively and every file is interned on first sight.
 */
function assetBuildManifest(
  viteManifest: ViteManifest,
  clientOutDir: string,
): AssetBuildManifest {
  const assets: AssetBuildAsset[] = [];
  const assetIndexes = new Map<string, number>();

  function assetIndex(file: string, type: typeof SCRIPT | typeof STYLE) {
    const key = `${type}:${file}`;
    const existing = assetIndexes.get(key);
    if (existing != null) return existing;

    // Subresource integrity is free here: the files were just built and
    // hashed on this machine.
    const absolute = path.join(clientOutDir, file);
    const integrity = fs.existsSync(absolute)
      ? `sha384-${crypto.createHash('sha384').update(fs.readFileSync(absolute)).digest('base64')}`
      : undefined;

    const index = assets.length;
    assets.push(integrity ? [type, file, integrity] : [type, file]);
    assetIndexes.set(key, index);

    return index;
  }

  /** Every chunk reachable through static imports, depth-first. */
  function syncDependencies(key: string, seen: Set<string>) {
    const scripts: number[] = [];
    const styles: number[] = [];

    for (const importKey of viteManifest[key]?.imports ?? []) {
      if (seen.has(importKey)) continue;
      seen.add(importKey);

      const chunk = viteManifest[importKey];
      if (chunk == null) continue;

      if (chunk.file) scripts.push(assetIndex(chunk.file, SCRIPT));
      for (const css of chunk.css ?? []) styles.push(assetIndex(css, STYLE));

      const transitive = syncDependencies(importKey, seen);
      scripts.push(...transitive.scripts);
      styles.push(...transitive.styles);
    }

    return {scripts, styles};
  }

  function asyncDependencies(chunk: ViteManifestChunk) {
    const scripts: number[] = [];
    const styles: number[] = [];

    for (const dynamicKey of chunk.dynamicImports ?? []) {
      const dynamicChunk = viteManifest[dynamicKey];
      if (dynamicChunk == null) continue;

      if (dynamicChunk.file) {
        scripts.push(assetIndex(dynamicChunk.file, SCRIPT));
      }
      for (const css of dynamicChunk.css ?? []) {
        styles.push(assetIndex(css, STYLE));
      }
    }

    return {scripts, styles};
  }

  const modules: Record<string, AssetBuildModuleEntry> = {};
  let entryKey: string | undefined;

  for (const [key, chunk] of Object.entries(viteManifest)) {
    if (chunk.isEntry) entryKey = key;

    const entry: AssetBuildModuleEntry = [];

    if (chunk.file && !chunk.file.endsWith('.css')) {
      entry[0] = assetIndex(chunk.file, SCRIPT);
    }

    // Quilt's tuple has room for one "own" stylesheet; a chunk with several
    // (Rolldown can emit more than one) puts the rest in the sync set, which
    // renders as the same render-blocking `<link>` tags.
    const [ownStyle, ...extraStyles] = chunk.css ?? [];
    if (ownStyle) entry[1] = assetIndex(ownStyle, STYLE);

    const sync = syncDependencies(key, new Set([key]));
    const scriptSync = unique(sync.scripts);
    const styleSync = unique([
      ...sync.styles,
      ...extraStyles.map((css) => assetIndex(css, STYLE)),
    ]);
    if (scriptSync.length > 0) entry[2] = scriptSync;
    if (styleSync.length > 0) entry[3] = styleSync;

    const async = asyncDependencies(chunk);
    if (async.scripts.length > 0) entry[4] = unique(async.scripts);
    if (async.styles.length > 0) entry[5] = unique(async.styles);

    while (entry.length > 0 && entry[entry.length - 1] == null) entry.length--;

    modules[key] = entry;
  }

  return {
    base: ASSET_BASE,
    attributes: {[SCRIPT]: {type: 'module'}},
    entries: {'.': entryKey ?? BROWSER_ENTRY},
    modules,
    assets,
  };
}

function unique(indices: number[]): number[] {
  return [...new Set(indices)];
}

function jsFilesContaining(directory: string, needle: string): string[] {
  if (!fs.existsSync(directory)) return [];

  const matches: string[] = [];

  for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
    const full = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      matches.push(...jsFilesContaining(full, needle));
    } else if (
      entry.name.endsWith('.js') &&
      fs.readFileSync(full, 'utf-8').includes(needle)
    ) {
      matches.push(full);
    }
  }

  return matches;
}
