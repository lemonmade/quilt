# Preact

Quilt renders every app with [Preact](https://preactjs.com), a 3 KB alternative to React with the same modern API, and ships a compatibility layer so most React libraries keep working.

## Why Preact?

[Performance](../priorities.md#performance) is Quilt’s top priority, and the UI library is the single biggest piece of JavaScript every app ships. Preact offers the same component model, hooks, and JSX you know from React at a fraction of the size, which is a big part of why a full-featured Quilt app (including Preact itself) weighs in at roughly 20 KB, minified and compressed.

Preact also has an excellent server renderer, [`preact-render-to-string`](https://github.com/preactjs/preact-render-to-string), which Quilt uses for [server-side rendering](../features/server-rendering.md), and a first-party reactive state library, [Preact Signals](https://preactjs.com/guide/v10/signals/), which Quilt uses throughout its own APIs.

## Writing components

Quilt components are plain Preact components. Projects set Preact as the JSX import source, so you don’t need to import anything to use JSX:

```tsx title="features/home/Home.tsx"
import styles from './Home.module.css';

export default function Home() {
  return <div className={styles.Home}>Hello world!</div>;
}
```

Hooks come from `preact/hooks`:

```tsx
import {useState} from 'preact/hooks';

export function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>
  );
}
```

The JSX import source is configured in two places, both of which Quilt’s templates set up for you:

- Your project’s `tsconfig.json` sets `"jsxImportSource": "preact"`, so TypeScript type-checks JSX against Preact’s types. See [Type checking](../features/type-checking.md).
- Quilt’s Vite and Rollup plugins compile JSX with Preact’s automatic runtime (`preact/jsx-runtime`) by default.

## Signals

Quilt re-exports Preact Signals, along with a few extra hooks, from `@quilted/quilt/signals` (also available as [`@quilted/preact-signals`](/packages/preact-signals)):

```tsx
import {signal, useSignal, useComputed} from '@quilted/quilt/signals';

const theme = signal<'light' | 'dark'>('light');

export function Greeting() {
  const name = useSignal('world');
  const message = useComputed(() => `Hello, ${name.value}!`);

  return (
    <div data-theme={theme.value}>
      <input
        value={name.value}
        onInput={(event) => (name.value = event.currentTarget.value)}
      />
      <p>{message}</p>
    </div>
  );
}
```

Alongside everything from `@preact/signals` and `@preact/signals/utils`, this entry adds `useSignalValue()`, which subscribes a component to a signal and returns its current value, and `useSignalState()`, which returns a `useState()`-style `[value, setValue]` pair for an existing signal.

## Using React libraries

Many libraries in the ecosystem import from `react` and `react-dom`. Quilt handles this with two packages that re-export [`preact/compat`](https://preactjs.com/guide/v10/switching-to-preact):

- [`@quilted/react`](/packages/react) stands in for `react` (including `react/jsx-runtime`).
- [`@quilted/react-dom`](/packages/react-dom) stands in for `react-dom`, including its `client`, `server`, and `test-utils` entries.

Quilt’s app templates install them under the `react` and `react-dom` names using package manager aliases, so any dependency that imports React gets Preact instead:

```json title="package.json"
{
  "devDependencies": {
    "preact": "^10.29.2",
    "react": "npm:@quilted/react@^19.0.0",
    "react-dom": "npm:@quilted/react-dom@^19.0.0"
  }
}
```

During development, Quilt’s Vite plugin also aliases `react`, `react-dom`, and the React JSX runtimes to Preact, and dedupes `preact` so only one copy ends up in your app.

> [!WARNING] > `preact/compat` covers the vast majority of React’s API, but not all of it. Libraries that rely on React internals or very new React-only features may not work. Make sure only one version of `preact` is installed in your workspace — two copies will break rendering, especially on the server.

## Testing components

[`@quilted/preact-testing`](/packages/preact-testing) wraps Preact’s rendering in a testing API with Vitest matchers like `toContainPreactText()` and `toContainPreactComponent()`. Quilt’s app templates use it through a small `renderApp()` helper:

```tsx title="features/home/tests/Home.test.tsx"
import {describe, it, expect} from 'vitest';

import {renderApp} from '~/tests/render.ts';

import Home from '../Home.tsx';

describe('<Home />', () => {
  it('includes a welcome message', async () => {
    const home = await renderApp(<Home />);
    expect(home).toContainPreactText('Hello world!');
  });
});
```

## Learn more

- [Preact documentation](https://preactjs.com/guide/v10/getting-started)
- [Differences between Preact and React](https://preactjs.com/guide/v10/differences-to-react)
- [Preact Signals guide](https://preactjs.com/guide/v10/signals/)
