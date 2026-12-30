# Styles

Quilt apps are styled with plain CSS files and CSS modules, which Quilt bundles, minifies, and loads alongside the components that use them.

## Global styles

Import a `.css` file from your browser entry to apply styles to the whole page. The [app templates](../getting-started.md#app-templates) do this with a `browser.css` file:

```css title="browser.css"
*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
}
```

```tsx title="browser.tsx"
import './browser.css';

// ...the rest of your browser entry
```

Imports like this exist only for their side effects, so make sure bundlers don't tree-shake them away. The templates list CSS files in the `sideEffects` field of the app's `package.json`:

```json title="package.json"
{
  "sideEffects": ["*.css", "browser.tsx"]
}
```

## CSS modules

Files ending in `.module.css` are [CSS modules](https://github.com/css-modules/css-modules). Class names in a CSS module are scoped to that file. When you import one, you get an object that maps the class names you wrote to the generated, unique names:

```css title="features/home/Home.module.css"
.Home {
  font-weight: 900;
}
```

```tsx title="features/home/Home.tsx"
import styles from './Home.module.css';

export default function Home() {
  return <div className={styles.Home}>Hello world!</div>;
}
```

CSS modules are the recommended way to style components in Quilt. Each component's styles live next to it, and they're only loaded when the component is.

> [!TIP]
> The `@quilted/quilt` package includes TypeScript declarations for `*.module.css` imports (typed as `{[key: string]: string}`), so you don't need your own `declare module` for them.

## How styles are built

In development, Vite handles your CSS. Its built-in CSS support (including CSS modules) applies, and style changes hot-reload without a full page refresh.

In production, Quilt's Rollup plugin processes every `.css` file with [Lightning CSS](https://lightningcss.dev):

- CSS modules get scoped class names.
- Styles are minified, unless you turn off asset minification with `assets: {minify: false}` in `quiltApp()`.
- The styles imported by each JavaScript chunk become a CSS file for that chunk, written to `build/assets` with the rest of your browser assets.
- The server build resolves CSS module class names so server-rendered markup matches the browser, but it doesn't write any CSS files.

During [server rendering](./server-rendering.md), Quilt adds `<link rel="stylesheet">` tags to the `<head>` for the styles your entry needs. Stylesheets for [async components](./async.md#asynchronous-components) rendered on the server are added too, before your app's content, so the page doesn't flash unstyled.

> [!WARNING]
> The production build doesn't run [PostCSS](https://postcss.org), Sass, or other CSS preprocessors. Vite may apply your PostCSS config in development, but your production build won't. Stick to standard CSS, or precompile your styles with a separate tool.

## Standalone and inline stylesheets

You can also build a CSS file as its own browser entry, separate from your JavaScript. Use the `browser.entries` option of `quiltApp()` in `@quilted/rollup/app`. Set `inline: true` to embed a small stylesheet directly in the HTML:

```js title="rollup.config.js"
import {quiltApp} from '@quilted/rollup/app';

export default quiltApp({
  browser: {
    entries: {
      './inline.css': {source: './inline.css', inline: true},
    },
  },
});
```

Then render it in your HTML template with `<HTMLTemplate.Assets name="./inline.css" />`. An inlined stylesheet becomes a `<style>` element, and a non-inlined one becomes a `<link>`. See [Customizing the HTML document](./server-rendering.md#customizing-the-html-document) for how templates work.

> [!NOTE]
> Inlined assets are copied into your asset manifest and server bundle, so only inline small files.
