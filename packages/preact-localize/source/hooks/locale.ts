import {useQuiltContext} from '@quilted/preact-context';

/**
 * Returns the active locale from the app’s localization context (for example,
 * `'fr-CA'`).
 *
 * Not to be confused with `useLocale(locale)` from `@quilted/preact-browser`
 * (also exported from `@quilted/quilt/browser`), which sets the `lang` attribute
 * on the document’s `<html>` element.
 */
export function useLocale() {
  return useQuiltContext('localization').locale;
}
