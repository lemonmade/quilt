---
'@quilted/rollup': patch
---

Fix TypeScript in builds for older browsers, and give the default browser entry Quilt's browser context:

- Babel now applies the TypeScript preset before `preset-env`. Previously, builds that target browsers without native classes (like an `ie11` browserslist group) could leave TypeScript-only syntax such as `constructor(readonly element: Element)` in the output, failing with a parse error. Modern targets were unaffected.
- Apps without a `browser.tsx` entry now hydrate with `hydrate()` (or `render()`) from `@quilted/quilt/browser` instead of Preact's, (in both Rollup builds and Vite development) so hooks that rely on the browser context — the document head, cookies, and data serialized by the server — work in apps that use the default entry. The `selector` option still picks the root element.
