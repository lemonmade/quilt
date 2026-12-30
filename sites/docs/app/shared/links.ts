/**
 * Client-side navigation for every same-site link — including the ones inside
 * rendered Markdown, which are plain `<a>` tags rather than `<Link>`s.
 *
 * A click is caught in the capture phase, the destination's content chunk is
 * loaded, and only then does the router navigate, so the old page stays on
 * screen until the new one can render in full. Hovering or focusing a link
 * starts that load early, which makes most navigations instant.
 */

import type {Navigation} from '@quilted/quilt/navigation';

import {moduleForPath, preloadForURL} from './modules.ts';

const SITE_PATH = /^\/($|docs(\/|$)|packages(\/|$))/;

export function interceptLinks(navigation: Navigation) {
  function internalURL(target: EventTarget | null) {
    const anchor = (target as Element | null)?.closest?.('a[href]');
    if (!(anchor instanceof HTMLAnchorElement)) return;
    if (anchor.target && anchor.target !== '_self') return;
    if (anchor.hasAttribute('download')) return;

    const url = new URL(anchor.href, location.href);
    if (url.origin !== location.origin) return;
    if (!SITE_PATH.test(url.pathname)) return;

    return url;
  }

  document.addEventListener(
    'click',
    (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const url = internalURL(event.target);
      if (url == null) return;

      // Same page, different heading: let the browser jump to it.
      if (
        url.pathname === location.pathname &&
        url.search === location.search
      ) {
        if (url.hash) return;
      }

      event.preventDefault();
      event.stopPropagation();

      document.documentElement.dataset.navigating = '';

      void preloadForURL(url)
        .catch(() => {
          // A missing chunk (e.g. after a deploy) — fall back to a full load.
          location.assign(url.href);
        })
        .then(() => {
          navigation.navigate(url.pathname + url.search + url.hash);
        })
        .finally(() => {
          delete document.documentElement.dataset.navigating;
        });
    },
    {capture: true},
  );

  const warm = (event: Event) => {
    const url = internalURL(event.target);
    if (url && moduleForPath(url.pathname))
      void preloadForURL(url).catch(() => {});
  };

  document.addEventListener('pointerover', warm, {passive: true});
  document.addEventListener('focusin', warm, {passive: true});
}
