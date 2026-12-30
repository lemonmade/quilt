import {defineConfig, type Plugin} from 'vite';
import {cloudflare} from '@cloudflare/vite-plugin';
import preact from '@preact/preset-vite';

import {docsContent} from './tools/content/plugin.ts';
import {
  devBrowserAssetsPlugin,
  productionBrowserAssetsPlugin,
} from './tools/vite/browser-assets.ts';
import {resolveConditions} from './tools/vite/resolve-conditions.ts';

export default defineConfig(({command}) => {
  const isBuild = command === 'build';

  return {
    plugins: [
      cloudflare({viteEnvironment: {name: 'worker'}}),
      resolveConditions(),
      docsContent(),
      preact(),
      ...(isBuild
        ? productionBrowserAssetsPlugin()
        : [devBrowserAssetsPlugin()]),
      ...(isBuild ? [stripWorkerCSS(), exitAfterBuild()] : []),
    ],
    environments: {
      client: {
        build: {
          manifest: true,
          rollupOptions: {input: './app/browser.tsx'},
        },
      },
    },
  };
});

/**
 * The worker build extracts CSS from the stylesheets the app imports, but the
 * browser's CSS comes from the client build. Drop the worker's copies.
 */
function stripWorkerCSS(): Plugin {
  return {
    name: 'quilt-docs/strip-worker-css',
    applyToEnvironment(environment) {
      return environment.name !== 'client';
    },
    generateBundle(_options, bundle) {
      for (const fileName of Object.keys(bundle)) {
        if (fileName.endsWith('.css')) delete bundle[fileName];
      }
    },
  };
}

/**
 * The Cloudflare plugin can leave a workerd process alive after a build, which
 * keeps `vite build` from exiting. Exit once every environment has written.
 */
function exitAfterBuild(): Plugin {
  let pending = 0;

  return {
    name: 'quilt-docs/exit-after-build',
    configResolved(config) {
      pending = Object.keys(config.environments ?? {}).length;
    },
    writeBundle() {
      pending--;
      if (pending <= 0) setTimeout(() => process.exit(0), 500);
    },
  };
}
