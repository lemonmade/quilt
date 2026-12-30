/**
 * A tiny cache for the page chunks, readable synchronously during render.
 *
 * Every page's content is its own lazily-loaded module. The renderer, the
 * browser's hydration, and every client-side navigation all load the chunk
 * *before* rendering (see `preloadForURL`), so components read it with
 * `useModule` and never see a pending state in practice. If one ever does, it
 * suspends like any other lazy component.
 */

import {changelogLoader, docLoader, packageLoader} from 'quilt-docs:loaders';

import {VERSIONS} from './content.ts';

type Loader<T> = () => Promise<{default: T}>;

type Entry<T> =
  | {status: 'pending'; promise: Promise<T>}
  | {status: 'resolved'; value: T}
  | {status: 'rejected'; error: unknown};

const cache = new Map<string, Entry<any>>();

export function loadModule<T>(key: string, loader: Loader<T>): Promise<T> {
  const existing = cache.get(key);
  if (existing?.status === 'resolved') return Promise.resolve(existing.value);
  if (existing?.status === 'pending') return existing.promise;

  const promise = loader().then(
    (module) => {
      cache.set(key, {status: 'resolved', value: module.default});
      return module.default;
    },
    (error) => {
      cache.set(key, {status: 'rejected', error});
      throw error;
    },
  );

  cache.set(key, {status: 'pending', promise});
  return promise;
}

export function useModule<T>(key: string, loader: Loader<T>): T {
  const entry = cache.get(key) as Entry<T> | undefined;
  if (entry?.status === 'resolved') return entry.value;
  if (entry?.status === 'rejected') throw entry.error;
  throw loadModule(key, loader);
}

export interface ModuleRequest<T = unknown> {
  key: string;
  loader: Loader<T>;
  /** The module's id in the client build's asset manifest. */
  assetId: string;
}

const VERSION_PATTERN = /^v\d+\.\d+$/;

/** Which content module a URL's page reads, if any. */
export function moduleForPath(pathname: string): ModuleRequest | undefined {
  const parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean);

  if (parts.length === 0)
    return {
      key: SNIPPETS_KEY,
      loader: snippetsLoader,
      assetId: 'quilt-docs:snippets',
    };

  if (parts[0] === 'docs') {
    let version = 'latest';
    let rest = parts.slice(1);

    if (rest[0] && VERSION_PATTERN.test(rest[0])) {
      version = rest[0];
      rest = rest.slice(1);
    }

    const slug = rest.join('/');
    if (!slug) return undefined;

    const loader = VERSIONS.some((v) => v.id === version)
      ? docLoader(version, slug)
      : undefined;
    return loader
      ? {
          key: docKey(version, slug),
          loader,
          assetId: `quilt-docs:doc/${version}/${slug}`,
        }
      : undefined;
  }

  if (parts[0] === 'packages' && parts[1]) {
    if (parts[2] === 'changelog') {
      const loader = changelogLoader(parts[1]);
      return loader
        ? {
            key: changelogKey(parts[1]),
            loader,
            assetId: `quilt-docs:changelog/${parts[1]}`,
          }
        : undefined;
    }

    const loader = packageLoader(parts[1]);
    return loader
      ? {
          key: packageKey(parts[1]),
          loader,
          assetId: `quilt-docs:package/${parts[1]}`,
        }
      : undefined;
  }

  return undefined;
}

export async function preloadForURL(url: URL | string) {
  const {pathname} = typeof url === 'string' ? new URL(url, 'http://x') : url;
  const request = moduleForPath(pathname);
  if (request) await loadModule(request.key, request.loader);
}

export const SNIPPETS_KEY = 'home:snippets';
export const snippetsLoader = () => import('quilt-docs:snippets');

export const docKey = (version: string, slug: string) =>
  `doc:${version}/${slug}`;
export const packageKey = (slug: string) => `package:${slug}`;
export const changelogKey = (slug: string) => `changelog:${slug}`;
