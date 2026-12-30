# `@quilted/react-dom`

Preact, published under the React DOM name: a tiny alias package that maps `react-dom` and its client, server and test-utils entries to Preact.

## Installation

This package is meant to be installed as an [npm alias](https://docs.npmjs.com/cli/commands/npm-install), so that anything importing `react-dom` gets Preact instead. Install it alongside `preact` and [`@quilted/react`](../react/README.md):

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

Every Quilt app template already includes these aliases, and Quilt’s Vite plugin also aliases `react-dom` to Preact during development, so you don’t need to do anything in a new Quilt app.

## Usage

You don’t import this package by its own name. Once it is installed as `react-dom`, these imports resolve to Preact:

| Import                 | Resolves to                                                                    |
| ---------------------- | ------------------------------------------------------------------------------ |
| `react-dom`            | `preact/compat` (`createPortal`, `flushSync`, `render`, and so on)             |
| `react-dom/client`     | `createRoot()` and `hydrateRoot()` from `preact/compat/client`                 |
| `react-dom/server`     | `renderToString()` and `renderToStaticMarkup()` from `preact-render-to-string` |
| `react-dom/test-utils` | `preact/test-utils`                                                            |

```tsx
// Inside a third-party library, this now runs on Preact
import {createPortal} from 'react-dom';

export function Modal({children}: {children: any}) {
  return createPortal(children, document.body);
}
```

`react-dom/server` only re-exports the two string renderers, not the streaming APIs from React’s server renderer. The package ships both ESM and CommonJS builds, and depends on `@types/react` and `@types/react-dom` so type checking React libraries keeps working.

## Learn more

- [Using React libraries](../../documentation/integrations/react-libraries.md)
- [Preact](../../documentation/technology/preact.md)
