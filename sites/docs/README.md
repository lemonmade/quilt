# Quilt docs site

The documentation website for Quilt, built with Quilt itself: a Preact app server-rendered by a [Hono](https://hono.dev) worker on Cloudflare Workers, developed and built with [Vite](https://vite.dev) and [`@cloudflare/vite-plugin`](https://developers.cloudflare.com/workers/vite-plugin/).

```sh
pnpm --filter @quilted/internal-docs-site dev      # http://localhost:5173, renders through workerd
pnpm --filter @quilted/internal-docs-site build    # dist/client (static assets) + dist/worker
pnpm --filter @quilted/internal-docs-site preview  # serve the production build locally
pnpm --filter @quilted/internal-docs-site deploy   # build, then `wrangler deploy`
```

Every push to `main` deploys the site from CI (the `deploy-docs` job in [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml)), using the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets. It's served from the Worker's free `workers.dev` address until a custom domain is added to [`wrangler.jsonc`](./wrangler.jsonc).

## Where the content comes from

Nothing is copied into this folder. At build time, [`tools/content/plugin.ts`](./tools/content/plugin.ts) reads:

- **Docs** from [`documentation/`](../../documentation) — every non-empty Markdown file is a page. In `vite dev`, editing one reloads the browser.
- **Older docs versions** straight out of git, at the tags listed in `ARCHIVED_VERSIONS` in [`tools/content/source.ts`](./tools/content/source.ts). When a new minor line of `@quilted/quilt` ships, add the outgoing line there, pointing at its last tag. Deploy from a checkout with tags (`git fetch --tags`); versions whose tag is missing are skipped.
- **Packages** from every published `packages/*` and `integrations/*`: `package.json` (version, exports, dependencies), `README.md`, and `CHANGELOG.md`. Release dates come from git tags. Package categories live in [`tools/content/packages.ts`](./tools/content/packages.ts).

Markdown is rendered to HTML at build time (with [marked](https://marked.js.org) and [Shiki](https://shiki.style)), and each page becomes its own lazily-loaded chunk. Links are written so they work on GitHub (`./routing.md`, `../packages/create`) and rewritten into site routes; links to pages that don't exist are dropped rather than left to 404, and `pnpm docs.check` fails on them.

### Writing docs

- Start with `# Title`, then a one-sentence paragraph — it becomes the page's description, search snippet, and index blurb.
- Add a filename to a code block with ` ```tsx title="App.tsx" `.
- Callouts use GitHub's alert syntax: `> [!NOTE]`, `> [!TIP]`, `> [!WARNING]`.
- Link to a package page with `/packages/<name>` (no scope).
- Sidebar order lives in [`tools/content/navigation.ts`](./tools/content/navigation.ts). A page you don't list there still appears, at the end of the section for its folder.

## How the app is put together

- [`app/server.tsx`](./app/server.tsx) — the worker. Loads the page's content chunk, then renders with `renderAppToHTMLResponse`.
- [`app/browser.tsx`](./app/browser.tsx) — hydrates, then routes same-site link clicks (including links inside rendered Markdown) through Quilt's `Navigation`, loading the next page's chunk before navigating.
- [`app/routes.tsx`](./app/routes.tsx) — the route table, shared by both.
- [`tools/vite/browser-assets.ts`](./tools/vite/browser-assets.ts) — implements `quilt:module/assets` for Vite, so server-rendered pages get the right `<script>`, `<link>`, and `modulepreload` tags.
- [`tools/vite/resolve-conditions.ts`](./tools/vite/resolve-conditions.ts) — resolves `@quilted/*` to source in this repo, and keeps the worker off the `browser` export condition (which would stub out the server renderer).
- [`app/components/QuiltBlock.tsx`](./app/components/QuiltBlock.tsx) — every illustration on the site, pieced from classic quilt blocks drawn in SVG.
