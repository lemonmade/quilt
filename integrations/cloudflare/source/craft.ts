import * as path from 'node:path';

import {
  multiline,
  MAGIC_MODULE_HONO,
  type AppRuntime,
  type ServerRuntime,
} from '@quilted/rollup';

const PUBLIC_DIRECTORY = './build/public';

/**
 * Creates a Quilt server runtime for Cloudflare Workers. The resulting
 * server build bundles all of its dependencies (Workers can’t load
 * modules from `node_modules` at runtime), except for the `cloudflare:*`
 * modules provided by the Workers runtime and Node.js built-ins (which
 * can be provided by the `nodejs_compat` compatibility flag).
 */
export function cloudflareWorkers() {
  return {
    output: {
      bundle: {
        builtins: false,
        dependencies: true,
        devDependencies: true,
        peerDependencies: true,
        exclude: [/^cloudflare:/],
      },
    },
    resolve: {
      exportConditions: ['worker', 'workerd'],
    },
    hono() {
      return multiline`
        export {default} from ${JSON.stringify(MAGIC_MODULE_HONO)};
      `;
    },
  } satisfies ServerRuntime;
}

/**
 * Creates a Quilt app runtime for Cloudflare Workers. Browser assets are
 * written to `build/public` (relative to the project root), alongside a
 * `_headers` file that sets long-lived caching headers for hashed assets.
 * The server is built with the {@link cloudflareWorkers} runtime.
 */
export function cloudflareWorkersApp({
  assets,
}: {
  assets?: {
    headers?: Record<string, readonly string[]>;
  };
} = {}) {
  return {
    assets: {
      directory: assetsDirectory,
    },
    server: cloudflareWorkers(),
    browser: {
      rollup(_, {assets: {baseURL}}) {
        return {
          name: '@quilted/cloudflare/rollup/headers',
          async writeBundle(outputOptions) {
            const {writeFile, mkdir} = await import('node:fs/promises');

            const headers = assets?.headers ?? defaultHeaders({baseURL});
            const headerEntries = Object.entries(headers);

            if (headerEntries.length === 0) {
              return;
            }

            const content =
              headerEntries
                .map(([path, headers]) => {
                  return `${path}\n  ${headers.join('\n  ')}`;
                })
                .join('\n') + '\n';

            // The assets are written to a subdirectory of the public directory
            // (based on the `baseURL`). Rollup gives us the absolute assets
            // directory, so we walk back up to the public directory from there,
            // which keeps the output relative to the project root rather than
            // the current working directory.
            const publicDirectory = resolvePublicDirectory(
              outputOptions.dir ?? path.resolve(assetsDirectory({baseURL})),
              {baseURL},
            );

            await mkdir(publicDirectory, {recursive: true});
            await writeFile(path.join(publicDirectory, '_headers'), content);
          },
        };
      },
    },
  } satisfies AppRuntime;
}

function assetsDirectory({baseURL}: {baseURL: string}) {
  return baseURL.startsWith('/')
    ? `${PUBLIC_DIRECTORY}/${baseURL.slice(1)}`
    : `${PUBLIC_DIRECTORY}/assets`;
}

/**
 * Given the absolute directory assets were written to, returns the absolute
 * path to the Cloudflare public directory that contains it.
 */
function resolvePublicDirectory(
  assetsOutputDirectory: string,
  {baseURL}: {baseURL: string},
) {
  return path.resolve(
    assetsOutputDirectory,
    path.relative(assetsDirectory({baseURL}), PUBLIC_DIRECTORY) || '.',
  );
}

function defaultHeaders({
  baseURL,
}: {
  baseURL: string;
}): Record<string, readonly string[]> {
  if (!baseURL.startsWith('/')) {
    return {};
  }

  return {
    [`${baseURL}${baseURL.endsWith('/') ? '' : '/'}*`]: [
      'Cache-Control: public, max-age=31536000, immutable',
    ],
  };
}
