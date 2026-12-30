# Using React libraries

Use third-party React libraries in a Quilt app: Quilt runs on Preact, and aliases `react` and `react-dom` to Preact's compatibility layer so most React packages work unchanged.

Quilt is built on [Preact](https://preactjs.com), a 3 KB alternative to React with the same component model. Preact ships [`preact/compat`](https://preactjs.com/guide/v10/switching-to-preact), a compatibility layer that implements React's API on top of Preact. Quilt wires everything up so that when a library like TanStack Query, a date picker, or an animation library imports `react`, it gets Preact.

## How the aliasing works

Quilt uses two complementary mechanisms.

### 1. Package aliases in `package.json`

Every Quilt app template installs `react` and `react-dom` as **npm aliases** that point to two small Quilt packages:

```json title="package.json"
{
  "devDependencies": {
    "preact": "^10.29.2",
    "react": "npm:@quilted/react@^19.0.0",
    "react-dom": "npm:@quilted/react-dom@^19.0.0"
  }
}
```

`@quilted/react` re-exports `preact/compat` (plus `react/jsx-runtime` and `react/jsx-dev-runtime`). `@quilted/react-dom` re-exports `preact/compat` too, and adds these entry points:

| Import                 | Provides                                                                       |
| ---------------------- | ------------------------------------------------------------------------------ |
| `react-dom`            | `preact/compat` (`createPortal`, `flushSync`, `render`, and so on)             |
| `react-dom/client`     | `createRoot()` and `hydrateRoot()` from `preact/compat/client`                 |
| `react-dom/server`     | `renderToString()` and `renderToStaticMarkup()` from `preact-render-to-string` |
| `react-dom/test-utils` | `preact/test-utils`                                                            |

Because the alias lives in `node_modules`, it works everywhere: in Rollup production builds, in your Node server, and in tests. Both packages ship ESM and CommonJS builds, so libraries that `require('react')` resolve to Preact as well.

### 2. Bundler aliases in Vite

Quilt's Vite plugin (`quiltApp()` from `@quilted/vite/app`) also configures:

- `resolve.alias` entries mapping `react` and `react-dom` to `preact/compat`, and `react/jsx-runtime` and `react/jsx-dev-runtime` to `preact/jsx-runtime`.
- `resolve.dedupe: ['preact']` and pre-bundling of Preact's entry points, so only one copy of Preact loads in development.
- JSX compiled with Preact as the JSX import source.

Rollup builds compile JSX with Preact's runtime too, and silence the `"use client"` directive warnings that many React libraries include.

## Adding the aliases to an existing project

If your app wasn't created from a Quilt template, install the aliases yourself:

```bash
pnpm add --save-dev preact react@npm:@quilted/react react-dom@npm:@quilted/react-dom
```

For type checking, you can point TypeScript's `react` imports at Preact's compat types, as Quilt's GraphQL template does:

```json title="tsconfig.json"
{
  "compilerOptions": {
    "jsxImportSource": "preact",
    "paths": {
      "react": ["./node_modules/preact/compat"],
      "react-dom": ["./node_modules/preact/compat"]
    }
  }
}
```

## Example: a React component library

After setup, React libraries install and import as usual. Here's [`react-hot-toast`](https://react-hot-toast.com) in a Quilt app:

```bash
pnpm add react-hot-toast
```

```tsx title="features/home/Home.tsx"
import toast, {Toaster} from 'react-hot-toast';

export default function Home() {
  return (
    <>
      <button onClick={() => toast.success('Saved!')}>Save</button>
      <Toaster />
    </>
  );
}
```

React context providers and hooks work alongside Quilt's own. For example, the [tRPC](./trpc.md) and [TanStack Query](./tanstack-query.md) integrations render React Query's providers inside Quilt's `QuiltFrameworkContext`.

## Writing your own code

In your app's code, prefer Preact's and Quilt's imports over React's:

```tsx
// Prefer this...
import {useState, useEffect} from 'preact/hooks';
import {Suspense, lazy} from 'preact/compat';

// ...over this
import {useState, useEffect, Suspense, lazy} from 'react';
```

Both work, but importing from Preact directly makes it clear what you're running, and gives you Preact's own types. Reach for `preact/compat` when you need a React-only API like `Suspense`, `forwardRef`, `memo`, or `createPortal`.

## Gotchas

- **Server rendering needs browser-safe code.** Quilt renders on the server by default, so a library that touches `window` or `document` during render will crash there. Render it only in the browser: put it in a component loaded by an effect, or check `typeof document === 'object'` before using it.
- **React internals and very new APIs.** `preact/compat` covers the public React API that most libraries use. Libraries that reach into React's private internals, or that depend on React Server Components or features `preact/compat` hasn't implemented yet, may not work. Check [Preact's compat docs](https://preactjs.com/guide/v10/switching-to-preact) and test the library before committing to it.
- **Keep one copy of Preact.** If a library bundles its own Preact or React, or your package manager installs two versions of `preact`, hooks and context break with confusing errors. Check with `pnpm why preact`.
- **Events follow the DOM.** Preact uses native DOM events rather than React's synthetic event system. `preact/compat` smooths over common differences (like `onChange` on inputs), but code that depends on synthetic event details, such as `event.persist()` semantics or `nativeEvent`, may behave differently.
- **Types.** Some libraries' types reference `@types/react`. If you see type conflicts between React's and Preact's JSX types, the `paths` mapping above usually resolves them.

## Next steps

- [TanStack Query](./tanstack-query.md) and [tRPC](./trpc.md) are worked examples of React libraries in Quilt.
- Learn more about [Preact in Quilt](../technology/preact.md).
- Read Preact's guide to [differences from React](https://preactjs.com/guide/v10/differences-to-react).
