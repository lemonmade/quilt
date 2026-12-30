# `@quilted/react`

Preact, published under the React name: a tiny alias package that lets libraries importing `react` run on Preact’s fast, small compatibility layer.

## Installation

This package is meant to be installed as an [npm alias](https://docs.npmjs.com/cli/commands/npm-install), so that anything importing `react` gets Preact instead. Install it alongside `preact` and [`@quilted/react-dom`](../react-dom/README.md):

```bash
# npm
npm install --save-dev preact react@npm:@quilted/react react-dom@npm:@quilted/react-dom
# pnpm
pnpm add --save-dev preact react@npm:@quilted/react react-dom@npm:@quilted/react-dom
# yarn
yarn add --dev preact react@npm:@quilted/react react-dom@npm:@quilted/react-dom
```

This adds entries like these to your `package.json`:

```json
{
  "devDependencies": {
    "preact": "^10.29.2",
    "react": "npm:@quilted/react@^19.0.0",
    "react-dom": "npm:@quilted/react-dom@^19.0.0"
  }
}
```

Every Quilt app template already includes these aliases, and Quilt’s Vite plugin also aliases `react` to Preact during development, so you don’t need to do anything in a new Quilt app.

## Usage

You don’t import this package by its own name. Once it is installed as `react`, these imports resolve to Preact:

| Import                  | Resolves to                                    |
| ----------------------- | ---------------------------------------------- |
| `react`                 | `preact/compat` (including its default export) |
| `react/jsx-runtime`     | `preact/jsx-runtime`                           |
| `react/jsx-dev-runtime` | `preact/jsx-runtime`                           |

```tsx
// Inside a third-party library, this now runs on Preact
import {useState} from 'react';

export function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

The package ships both ESM and CommonJS builds, so libraries that `require('react')` get Preact too. It depends on `@types/react`, so type checking React libraries keeps working. In your own code, prefer importing from `preact` or `@quilted/quilt` directly.

## Learn more

- [Using React libraries](../../documentation/integrations/react-libraries.md)
- [Preact](../../documentation/technology/preact.md)
