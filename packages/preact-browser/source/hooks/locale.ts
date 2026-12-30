import {useBrowserEffect} from './browser-effect.ts';

/**
 * Sets the `lang` attribute of the document’s `<html>` element to `locale`
 * while the calling component is mounted.
 *
 * This hook _sets_ the document language. It is unrelated to the `useLocale()`
 * exported by `@quilted/preact-localize` (and `@quilted/quilt/localize`),
 * which takes no arguments and _reads_ the active locale from the
 * application’s localization context. If you render your app inside
 * `<QuiltFrameworkContext localization={...}>`, the `lang` attribute is
 * already set for you, and you likely want that other hook.
 *
 * @example
 * useLocale('fr-CA');
 */
export function useLocale(locale: string) {
  useBrowserEffect(
    (browser) => browser.htmlAttributes.add({lang: locale}),
    [locale],
  );
}
