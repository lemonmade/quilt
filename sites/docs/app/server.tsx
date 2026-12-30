/**
 * The worker: a Hono app that server-renders every page with Quilt.
 *
 * Hashed JS and CSS never reach this code — Workers Static Assets answers
 * those first. What's left is the HTML for each page, plus the few text files
 * crawlers ask for.
 */

import {Hono} from 'hono';
import {Navigation} from '@quilted/quilt/navigation';
import {
  HTMLTemplate,
  renderAppToHTMLResponse,
  useBrowserResponse,
} from '@quilted/quilt/server';
import {BrowserAssets} from 'quilt:module/assets';

import {App} from './App.tsx';
import {FAVICON_SVG, THEME_SCRIPT} from './shared/document.ts';
import {LATEST, NAVIGATION, PACKAGES, VERSIONS} from './shared/content.ts';
import {preloadForURL} from './shared/modules.ts';

const assets = new BrowserAssets();
const app = new Hono();

app.get(
  '/favicon.svg',
  () =>
    new Response(FAVICON_SVG, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=86400',
      },
    }),
);

app.get('/robots.txt', (c) =>
  c.text(
    `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', c.req.url)}\n`,
  ),
);

app.get('/sitemap.xml', (c) => {
  const origin = new URL(c.req.url).origin;
  const paths = [
    '/',
    '/docs',
    '/packages',
    ...NAVIGATION[LATEST.id]!.flatMap((section) =>
      section.items.map((item) => `/docs/${item.slug}`),
    ),
    ...PACKAGES.flatMap((pkg) => [
      `/packages/${pkg.slug}`,
      ...(pkg.releaseCount > 0 ? [`/packages/${pkg.slug}/changelog`] : []),
    ]),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((path) => `  <url><loc>${origin}${path}</loc></url>`)
    .join('\n')}\n</urlset>\n`;

  return c.body(body, 200, {'Content-Type': 'application/xml'});
});

// `/docs/latest/...` reads naturally in a version switcher; it's `/docs/...`.
app.get('/docs/latest/*', (c) => {
  const url = new URL(c.req.url);
  url.pathname = url.pathname.replace(/^\/docs\/latest/, '/docs');
  return c.redirect(url.pathname + url.search, 301);
});

// Old version ids written without the `v`.
app.get('/docs/:version{\\d+\\.\\d+}/*', (c) => {
  const url = new URL(c.req.url);
  const version = VERSIONS.find((v) => v.label === c.req.param('version'));
  if (version == null) return c.notFound();
  url.pathname = url.pathname.replace(/^\/docs\/[^/]+/, version.base);
  return c.redirect(url.pathname + url.search, 301);
});

app.get('*', async (c) => {
  const request = c.req.raw;

  // Load the page's content chunk before rendering, so the render is
  // synchronous and complete — no suspended boundaries in the HTML.
  await preloadForURL(request.url);

  return renderAppToHTMLResponse(
    <App navigation={new Navigation(request.url)} />,
    {
      request,
      assets,
      headers: {
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'X-Content-Type-Options': 'nosniff',
        // Content only changes on deploy. A short browser cache with a longer
        // revalidation window keeps pages instant without going stale.
        'Cache-Control': 'public, max-age=60, stale-while-revalidate=86400',
      },
      template: <HTMLTemplate lang="en" head={<DocumentHead />} />,
    },
  );
});

function DocumentHead() {
  const browser = useBrowserResponse();

  return (
    <HTMLTemplate.Head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{browser.title.value}</title>
      {/* Before any stylesheet, so the page paints in the right theme. */}
      <script dangerouslySetInnerHTML={{__html: THEME_SCRIPT}} />
      <meta
        name="theme-color"
        content="#fff7ee"
        media="(prefers-color-scheme: light)"
      />
      <meta
        name="theme-color"
        content="#1d1a2c"
        media="(prefers-color-scheme: dark)"
      />
      <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossorigin="anonymous"
      />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT@9..144,500..800,100&family=Nunito+Sans:opsz,wght@6..12,400..800&family=JetBrains+Mono:wght@400..600&display=swap"
      />
      {browser.links.value.map((link) => (
        <link {...(link as any)} />
      ))}
      {browser.metas.value.map((meta) => (
        <meta {...(meta as any)} />
      ))}
      <HTMLTemplate.Serializations />
      <HTMLTemplate.Assets />
      <HTMLTemplate.Assets async />
      <HTMLTemplate.Assets preload />
    </HTMLTemplate.Head>
  );
}

export default app;
