# Vitest

Test Quilt apps and packages with Vitest, using the same Vite config you develop with and Quilt's Preact testing utilities.

[Vitest](https://vitest.dev) runs your tests through Vite, so the plugins from [`@quilted/vite`](./vite.md) apply to tests too: Preact JSX, tsconfig path aliases, workspace packages loaded from source, and `.graphql` imports all work without extra setup.

## Install

```bash
pnpm add --save-dev vitest vite @quilted/vite
```

To render components in a simulated DOM, also install [jsdom](https://github.com/jsdom/jsdom):

```bash
pnpm add --save-dev jsdom
```

## Configure

Vitest reads your Vite config, so the config you already have for development is usually all you need.

For an **app**, `quiltApp()` also sets Vitest's test environment to `jsdom`:

```js title="vite.config.js"
import {defineConfig} from 'vite';
import {quiltApp} from '@quilted/vite/app';

export default defineConfig({
  plugins: [quiltApp()],
});
```

For a **package**, use `quiltPackage()`. It doesn't set a test environment, so tests run in Node unless you choose otherwise:

```js title="vite.config.js"
import {defineConfig} from 'vite';
import {quiltPackage} from '@quilted/vite/package';

export default defineConfig({
  plugins: [quiltPackage()],
  test: {
    environment: 'jsdom',
  },
});
```

You can also choose an environment for one file with a comment at the top:

```tsx title="Button.test.tsx"
// @vitest-environment jsdom
```

Then add a `test` script:

```json title="package.json"
{
  "scripts": {
    "test": "vitest --config ./vite.config.js"
  }
}
```

### Workspaces

To run every project's tests from the root of a monorepo, point Vitest's [`test.projects`](https://vitest.dev/guide/projects) at each project's config:

```js title="vitest.config.js"
import {defineConfig} from 'vitest/config';

export default defineConfig({
  test: {
    projects: ['packages/*/vite.config.{js,ts}', 'app/vite.config.{js,ts}'],
  },
});
```

```json title="package.json"
{
  "scripts": {
    "test": "vitest"
  }
}
```

Each project keeps its own plugins and environment. Quilt's own repository works this way.

## Writing component tests

Quilt's test renderer, [`@quilted/preact-testing`](/packages/preact-testing), renders a component tree and lets you find components, trigger their props, and make assertions about what they render. Apps get it through `@quilted/quilt/testing`, which also registers its custom matchers with Vitest's `expect`:

```tsx title="features/home/Home.test.tsx"
import {describe, it, expect} from 'vitest';
import {render} from '@quilted/quilt/testing';

import Home from './Home.tsx';

describe('<Home />', () => {
  it('includes a welcome message', () => {
    const home = render(<Home />);
    expect(home).toContainPreactText('Hello world!');
  });
});
```

The matchers include `toContainPreactText()`, `toContainPreactHTML()`, `toContainPreactComponent()`, `toContainPreactComponentTimes()`, `toHavePreactProps()`, `toHavePreactDataProps()`, and `toProvidePreactContext()`. `render()` mounts into a real DOM element, so these tests need the `jsdom` environment.

### Providing app context

Most components need app-wide context, like navigation and localization. The app templates use `createRender()` to build a custom `renderApp()` that wraps every component under test in test-friendly versions of that context:

```tsx title="tests/render.tsx"
import {createRender} from '@quilted/quilt/testing';
import {TestBrowser} from '@quilted/quilt/browser/testing';
import {TestNavigation} from '@quilted/quilt/navigation/testing';
import {Localization} from '@quilted/quilt/localize';
import {QuiltFrameworkTestContext} from '@quilted/quilt/context/testing';

export const renderApp = createRender({
  context({
    navigation = new TestNavigation(),
    browser = new TestBrowser(),
    localization = new Localization('en'),
  }) {
    return {navigation, browser, localization};
  },
  render(element, {navigation, browser, localization}) {
    return (
      <QuiltFrameworkTestContext
        navigation={navigation}
        browser={browser}
        localization={localization}
      >
        {element}
      </QuiltFrameworkTestContext>
    );
  },
});
```

```tsx title="features/home/Home.test.tsx"
import {describe, it, expect} from 'vitest';

import {renderApp} from '~/tests/render.tsx';

import Home from '../Home.tsx';

describe('<Home />', () => {
  it('includes a welcome message', async () => {
    const home = await renderApp(<Home />);
    expect(home).toContainPreactText('Hello world!');
  });
});
```

The `~/tests/*` import works because the template's `tsconfig.json` declares it in `compilerOptions.paths`, and `@quilted/vite` turns those paths into aliases. The [basic app template](../getting-started.md) has the full version, with typed options and actions. `createRender()` is documented in the [`@quilted/preact-testing` README](/packages/preact-testing).

### Packages that don't depend on `@quilted/quilt`

If a package depends on `@quilted/preact-testing` directly, register the matchers yourself in a [setup file](https://vitest.dev/config/#setupfiles):

```ts title="tests/setup.ts"
import {expect} from 'vitest';
import {matchers, type CustomMatchers} from '@quilted/preact-testing/matchers';

declare module 'vitest' {
  interface Assertion<T = any> extends CustomMatchers<T> {}
  interface AsymmetricMatchersContaining extends CustomMatchers {}
}

expect.extend(matchers);
```

```js title="vite.config.js"
import {defineConfig} from 'vite';
import {quiltPackage} from '@quilted/vite/package';

export default defineConfig({
  plugins: [quiltPackage()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
  },
});
```

## How tests resolve workspace packages

Tests use the same resolution as [the dev server](./vite.md#how-quilt-resolves-workspace-packages). `@quilted/vite` aliases each workspace package your project depends on to its source file, the one its `exports` declare with the `source`, `quilt:source`, or `quilt:esnext` condition. You don't need to build workspace packages before testing them, and a change to one shows up in the next test run.

Packages installed from the registry resolve to their built files as usual.

If you set the `quilt:source` condition yourself rather than relying on these aliases, set it for both of Vitest's resolvers. Tests in the `jsdom` environment use `resolve.conditions`, while tests in the `node` environment use `ssr.resolve.conditions`:

```js title="vite.config.js"
import {
  defineConfig,
  defaultClientConditions,
  defaultServerConditions,
} from 'vite';

export default defineConfig({
  resolve: {conditions: ['quilt:source', ...defaultClientConditions]},
  ssr: {resolve: {conditions: ['quilt:source', ...defaultServerConditions]}},
});
```

> [!WARNING]
> Published `@quilted/*` packages include their TypeScript source, so this condition applies to them too. Vitest leaves most `node_modules` dependencies for Node to load, and Node refuses to run TypeScript from `node_modules` (`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`). Prefer Quilt's aliases, which only apply to workspace packages.

## Gotchas

- **`document is not defined`.** The test is running in the `node` environment. Use `quiltApp()`, set `test.environment: 'jsdom'`, or add a `// @vitest-environment jsdom` comment.
- **Matchers have no types.** Import from `@quilted/quilt/testing` at least once, or add the setup file above. The matcher types come from the same module that registers them.

## Next steps

- [Develop with Vite](./vite.md)
- [`@quilted/preact-testing` package](/packages/preact-testing)
- [Vitest documentation](https://vitest.dev)
