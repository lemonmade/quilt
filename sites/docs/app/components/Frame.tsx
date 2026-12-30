import type {RenderableProps} from 'preact';
import {useEffect} from 'preact/hooks';
import {useCurrentURL} from '@quilted/quilt/navigation';

import {GITHUB} from '../shared/content.ts';
import {searchOpen, sidebarOpen} from '../shared/ui-state.ts';
import {Logo} from './Logo.tsx';
import {Icon} from './Icon.tsx';
import {ThemeToggle} from './ThemeToggle.tsx';
import {Search} from './Search.tsx';
import {Quilt} from './QuiltBlock.tsx';

export function Frame({children}: RenderableProps<{}>) {
  const url = useCurrentURL();
  const section = url.pathname.startsWith('/packages')
    ? 'packages'
    : url.pathname.startsWith('/docs/build-tools') ||
        url.pathname.startsWith('/docs/integrations')
      ? 'guides'
      : url.pathname.startsWith('/docs')
        ? 'docs'
        : url.pathname === '/'
          ? 'home'
          : 'other';

  // Close the drawer whenever the page changes.
  useEffect(() => {
    sidebarOpen.value = false;
  }, [url.pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.isContentEditable ||
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA';

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchOpen.value = !searchOpen.value;
      } else if (event.key === '/' && !typing && !searchOpen.value) {
        event.preventDefault();
        searchOpen.value = true;
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div class="Frame">
      <a class="SkipLink" href="#main">
        Skip to content
      </a>
      <header class="Header">
        <div class="Header-inner">
          {section !== 'home' && section !== 'packages' && (
            <button
              type="button"
              class="IconButton Header-menu"
              aria-label="Open navigation"
              onClick={() => (sidebarOpen.value = true)}
            >
              <Icon name="menu" />
            </button>
          )}
          <Logo />
          <nav class="Header-nav" aria-label="Main">
            <a
              href="/docs"
              aria-current={section === 'docs' ? 'page' : undefined}
            >
              Docs
            </a>
            <a
              href="/docs/build-tools/vite"
              aria-current={section === 'guides' ? 'page' : undefined}
            >
              Guides
            </a>
            <a
              href="/packages"
              aria-current={section === 'packages' ? 'page' : undefined}
            >
              Packages
            </a>
          </nav>
          <div class="Header-actions">
            <button
              type="button"
              class="SearchButton"
              onClick={() => (searchOpen.value = true)}
            >
              <Icon name="search" size={16} />
              <span class="SearchButton-label">Search</span>
              <kbd>⌘K</kbd>
            </button>
            <ThemeToggle />
            <a
              class="IconButton Header-github"
              href={GITHUB}
              target="_blank"
              rel="noreferrer"
              aria-label="Quilt on GitHub"
            >
              <Icon name="github" />
            </a>
          </div>
        </div>
        <div class="Header-seam" aria-hidden="true" />
      </header>
      <main id="main" class="Main">
        {children}
      </main>
      <Footer home={section === 'home'} />
      <Search />
    </div>
  );
}

function Footer({home}: {home: boolean}) {
  return (
    <footer class="Footer">
      <Quilt columns={24} rows={1} seed="footer" class="Footer-quilt" />
      <div class="Footer-inner">
        <div class="Footer-brand">
          <Logo />
          <p>
            {home
              ? 'Small, fast, focused tools for building on the web. This site is pieced together with Quilt itself.'
              : 'Pieced together with Quilt, Preact, Vite and Hono, and served from Cloudflare Workers.'}
          </p>
        </div>
        <nav class="Footer-links" aria-label="Footer">
          <div>
            <h2>Learn</h2>
            <a href="/docs/getting-started">Getting started</a>
            <a href="/docs/projects">Projects</a>
            <a href="/docs/features/routing">Routing</a>
            <a href="/docs/versioning">Versioning</a>
          </div>
          <div>
            <h2>Guides</h2>
            {home ? (
              <>
                <a href="/docs/build-tools/vite">Build tools</a>
                <a href="/docs/integrations/hono">Other libraries</a>
                <a href="/docs/deploy/node">Deploying</a>
                <a href="/docs/features/performance">Performance</a>
              </>
            ) : (
              <>
                <a href="/docs/build-tools/vite">Vite</a>
                <a href="/docs/build-tools/cloudflare-vite-plugin">
                  Cloudflare Workers
                </a>
                <a href="/docs/integrations/hono">Hono</a>
                <a href="/docs/integrations/tailwind">Tailwind CSS</a>
              </>
            )}
          </div>
          <div>
            <h2>Project</h2>
            <a href="/packages">All packages</a>
            <a href={GITHUB} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={`${GITHUB}/releases`} target="_blank" rel="noreferrer">
              Releases
            </a>
            <a href="/docs/thank-you">Thank you</a>
          </div>
        </nav>
      </div>
      <p class="Footer-fineprint">
        MIT licensed · Made with care, one stitch at a time.
      </p>
    </footer>
  );
}
