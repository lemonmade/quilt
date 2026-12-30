import {describe, it, expect} from 'vitest';

import {createRouteLocalization} from './by-locale.ts';
import {createRoutePathLocalization} from './by-path.ts';

describe('createRouteLocalization()', () => {
  describe('localeFromURL()', () => {
    const localization = createRoutePathLocalization({
      locales: ['en', 'fr'],
      default: 'en',
    });

    it('matches a locale prefix exactly', () => {
      expect(localization.localeFromURL(new URL('https://x.com/fr'))).toBe(
        'fr',
      );
    });

    it('matches a locale prefix followed by more segments', () => {
      expect(
        localization.localeFromURL(new URL('https://x.com/fr/about')),
      ).toBe('fr');
    });

    it('does not match a locale prefix that is not a full path segment', () => {
      expect(
        localization.localeFromURL(new URL('https://x.com/fresh')),
      ).toBeUndefined();
    });

    it('matches case-insensitively', () => {
      expect(
        localization.localeFromURL(new URL('https://x.com/FR/about')),
      ).toBe('fr');
    });

    it('treats the root path as a match when the default locale is not nested', () => {
      const unnested = createRoutePathLocalization({
        locales: ['en', 'fr'],
        default: {locale: 'en', nested: false},
      });

      expect(unnested.localeFromURL(new URL('https://x.com/fresh'))).toBe('en');
      expect(unnested.localeFromURL(new URL('https://x.com/fr/a'))).toBe('fr');
    });
  });

  describe('redirectURL()', () => {
    it('swaps one locale prefix for another', () => {
      const localization = createRoutePathLocalization({
        locales: ['en', 'fr'],
        default: 'en',
      });

      expect(
        localization.redirectURL(new URL('https://x.com/en/about?a=1'), {
          to: 'fr',
        }).href,
      ).toBe('https://x.com/fr/about?a=1');
    });

    it('adds a prefix when redirecting from an un-nested default locale', () => {
      const localization = createRoutePathLocalization({
        locales: ['en', 'fr'],
        default: {locale: 'en', nested: false},
      });

      expect(
        localization.redirectURL(new URL('https://x.com/about'), {to: 'fr'})
          .pathname,
      ).toBe('/fr/about');
      expect(
        localization.redirectURL(new URL('https://x.com/'), {to: 'fr'})
          .pathname,
      ).toBe('/fr');
    });

    it('removes a prefix when redirecting to an un-nested default locale', () => {
      const localization = createRoutePathLocalization({
        locales: ['en', 'fr'],
        default: {locale: 'en', nested: false},
      });

      expect(
        localization.redirectURL(new URL('https://x.com/fr/about'), {to: 'en'})
          .pathname,
      ).toBe('/about');
      expect(
        localization.redirectURL(new URL('https://x.com/fr'), {to: 'en'})
          .pathname,
      ).toBe('/');
    });

    it('switches hostnames for subdomain-based localization', () => {
      const localization = createRouteLocalization({
        locales: new Map([
          ['en', 'en.x.com'],
          ['fr', 'fr.x.com'],
        ]),
        default: 'en',
      });

      expect(
        localization.redirectURL(new URL('https://en.x.com/a'), {to: 'fr'})
          .href,
      ).toBe('https://fr.x.com/a');
    });
  });
});
