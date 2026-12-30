# Tailwind CSS

Add [Tailwind CSS](https://tailwindcss.com) v4 to a Quilt app, with hot reloading in development and fully optimized CSS in production builds.

Tailwind is a utility-first CSS framework: you style elements with class names like `p-4` or `text-slate-700`, and Tailwind generates only the CSS your app uses. It fits Quilt well because Quilt already treats CSS as a regular module you `import`.

## How Quilt handles CSS

Before you set anything up, it helps to know which tool processes CSS in each mode:

| Command          | Tool   | What happens to `.css` imports                                                                                                         |
| ---------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `develop` (Vite) | Vite   | Vite's own CSS pipeline, with hot reloading. Vite plugins (like `@tailwindcss/vite`) and `postcss.config.js` both apply.               |
| `build` (Rollup) | Rollup | Quilt's CSS plugin runs [Lightning CSS](https://lightningcss.dev) to compile and minify CSS and CSS modules. **No PostCSS step runs.** |

So Tailwind has to be wired into both tools: a Vite plugin for development, and a small Rollup plugin for production builds. Each takes just a few lines.

## Install

Install Tailwind, its Vite plugin, and its PostCSS plugin (used by the production build):

```bash
pnpm add --save-dev tailwindcss @tailwindcss/vite @tailwindcss/postcss postcss
```

## Set up development (Vite)

Add Tailwind's Vite plugin alongside Quilt's in your app's `vite.config.js`:

```js title="vite.config.js"
import {defineConfig} from 'vite';
import {quiltApp} from '@quilted/vite/app';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [quiltApp(), tailwindcss()],
});
```

## Set up production builds (Rollup)

`quiltApp()` from `@quilted/rollup/app` returns a promise for an array of Rollup configurations: one per browser target, plus one for the server. Add a small plugin that runs Tailwind on `.css` files, using Rollup's `order: 'pre'` so it runs before Quilt's own CSS plugin:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';
import postcss from 'postcss';
import tailwindcss from '@tailwindcss/postcss';

const configs = await quiltApp();

for (const config of configs) {
  config.plugins.push(tailwind());
}

export default configs;

function tailwind() {
  const processor = postcss([tailwindcss()]);

  return {
    name: 'tailwindcss',
    transform: {
      // Run before Quilt's CSS plugin, which compiles and minifies the result.
      order: 'pre',
      async handler(code, id) {
        if (!id.endsWith('.css')) return null;

        const result = await processor.process(code, {from: id});

        for (const message of result.messages) {
          if (message.type === 'dependency') this.addWatchFile(message.file);
        }

        return {code: result.css, map: null};
      },
    },
  };
}
```

Tailwind's output then goes through Quilt's normal CSS pipeline. It gets minified, emitted as a hashed asset, and linked from your server-rendered HTML, the same as any other stylesheet.

> [!TIP]
> If you already pass options to `quiltApp()` (a `runtime` for [Cloudflare](./cloudflare.md), for example), keep them. Just call `quiltApp({...})` with your options and add the plugin to each config the same way.

## Import Tailwind

Import Tailwind from a global stylesheet. Quilt's app templates already include a `browser.css` file that `browser.tsx` imports, which makes a natural home for it:

```css title="browser.css"
@import 'tailwindcss';

/* Optional: customize your design tokens. */
@theme {
  --color-brand: #5b21b6;
}
```

```tsx title="browser.tsx"
import './browser.css';

import {BrowserApp} from '@quilted/quilt/browser';
// ...the rest of your browser entry
```

## Use utility classes

Now style components with Tailwind classes. Quilt uses Preact, so you can write either `class` or `className`:

```tsx title="features/home/Home.tsx"
export default function Home() {
  return (
    <main class="mx-auto max-w-2xl p-8">
      <h1 class="text-brand text-3xl font-bold">Hello, Tailwind!</h1>
      <p class="mt-4 text-slate-600">
        Styled with utility classes, rendered on the server, and hydrated in the
        browser.
      </p>
    </main>
  );
}
```

## Gotchas

### Source detection in monorepos

Tailwind v4 finds class names automatically by scanning files under the current working directory. Quilt runs `build` and `develop` from your app's directory, so components in your app are found right away. If your classes live somewhere else, such as a shared UI package in the same workspace, register that location with `@source`:

```css title="browser.css"
@import 'tailwindcss';
@source '../../packages/ui/source';
```

### CSS modules still work

Quilt compiles any file ending in `.module.css` as a [CSS module](https://github.com/css-modules/css-modules), and the app templates use them (for example, `Home.module.css`). You can mix the two: keep Tailwind in your global stylesheet and use CSS modules for component-specific styles. You can even use Tailwind's `@apply` inside a CSS module if you add `@reference "tailwindcss";` to the top of that file.

### Content Security Policy

The app templates' `server.tsx` sets a strict `Content-Security-Policy`. Tailwind's output is a normal stylesheet served from your own origin, so it works with the default `styleSources: ["'self'", "'unsafe-inline'"]` without changes.

## Next steps

- Learn more about [styles in Quilt](../features/styles.md) and how [browser assets](../projects/apps/browser.md) are built.
- Read Tailwind's [v4 documentation](https://tailwindcss.com/docs) for theming, variants, and custom utilities.
