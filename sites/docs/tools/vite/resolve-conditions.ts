import {defaultClientConditions, type Plugin} from 'vite';

/**
 * Resolves Quilt's workspace packages to their TypeScript source, and keeps the
 * worker from resolving browser-only builds.
 *
 * - `quilt:source` comes first in every environment, so `@quilted/*` imports
 *   read `packages/*\/source` directly — the site always documents (and runs
 *   on) the code in this checkout, with nothing to pre-build.
 * - The Cloudflare plugin resolves the worker with
 *   `['workerd', 'worker', 'module', 'browser']`. That `browser` entry is
 *   wrong for an SSR worker: `@quilted/quilt/server` publishes a `browser`
 *   condition that stubs the server renderer out, so the worker would answer
 *   every request with an empty 200. It is dropped for every non-client
 *   environment.
 */
export function resolveConditions(): Plugin {
  return {
    name: 'quilt-docs/resolve-conditions',
    configEnvironment(name, config) {
      const existing =
        config.resolve?.conditions ??
        (name === 'client' ? [...defaultClientConditions] : []);

      const conditions = [
        'quilt:source',
        ...existing.filter(
          (condition) =>
            condition !== 'quilt:source' &&
            (name === 'client' || condition !== 'browser'),
        ),
      ];

      // Mutated in place rather than returned: Vite merges a returned config
      // into the existing one and concatenates arrays, which would put
      // `browser` straight back.
      config.resolve = {...config.resolve, conditions};
    },
  };
}
