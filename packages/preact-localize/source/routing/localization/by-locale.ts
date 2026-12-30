import type {RouteLocalization} from '../types.ts';

export function createRouteLocalization({
  locales: localeMap,
  default: defaultLocale,
}: {
  locales: Map<string, string>;
  default: string;
}): RouteLocalization {
  const sortedLocaleMap = [...localeMap].sort(
    ([, a], [, b]) => b.length - a.length,
  );

  const locales = [...localeMap.keys()].sort((a, b) => b.length - a.length);

  return {
    locales,
    redirectURL,
    matchLocale,
    localeFromURL,
    defaultLocale,
  };

  function matchLocale(requestLocale: string) {
    const language = requestLocale.split('-')[0];

    return locales.find(
      (locale) => locale === requestLocale || locale === language,
    );
  }

  function localeFromURL(url: URL) {
    const hostname = url.hostname.toLowerCase();
    const pathname = normalizePath(url.pathname.toLowerCase());

    for (const [locale, target] of sortedLocaleMap) {
      if (target.startsWith('/')) {
        if (pathMatchesTarget(pathname, target)) return locale;
      } else {
        if (hostname === target) return locale;
      }
    }
  }

  function redirectURL(from: URL, {to: toLocale}: {to: string}) {
    const fromLocale = localeFromURL(from);
    const toUrl = new URL(from);

    if (fromLocale === toLocale) return toUrl;

    const target = localeMap.get(toLocale) ?? localeMap.get(defaultLocale)!;

    if (target.startsWith('/')) {
      const fromTarget =
        fromLocale == null ? '/' : (localeMap.get(fromLocale) ?? '/');

      const normalizedFromTarget = normalizePath(fromTarget);
      const pathname = normalizePath(toUrl.pathname);

      // `fromLocale` was derived from this URL, so its prefix (if any) is
      // guaranteed to match on a path-segment boundary; strip it and join the
      // remainder onto the new locale’s prefix.
      const remainder =
        normalizedFromTarget === '/'
          ? pathname
          : pathname.slice(normalizedFromTarget.length);

      toUrl.pathname = joinPath(target, remainder);
    } else {
      toUrl.hostname = target;
    }

    return toUrl;
  }
}

/**
 * Checks whether `pathname` falls under the `target` path prefix, matching
 * only on a path-segment boundary (so `/fr` matches `/fr` and `/fr/about`,
 * but not `/fresh`).
 */
function pathMatchesTarget(pathname: string, target: string) {
  const normalizedTarget = normalizePath(target.toLowerCase());

  if (normalizedTarget === '/') return true;

  return (
    pathname === normalizedTarget || pathname.startsWith(`${normalizedTarget}/`)
  );
}

function joinPath(prefix: string, remainder: string) {
  const normalizedPrefix = normalizePath(prefix);
  const normalizedRemainder =
    remainder === '' || remainder === '/'
      ? ''
      : remainder.startsWith('/')
        ? remainder
        : `/${remainder}`;

  if (normalizedPrefix === '/') return normalizePath(normalizedRemainder);

  return normalizePath(`${normalizedPrefix}${normalizedRemainder}`);
}

function normalizePath(path: string) {
  if (path.length === 0) return '/';
  return path.endsWith('/') && path.length > 1 ? path.slice(0, -1) : path;
}
