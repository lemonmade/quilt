---
'@quilted/preact-localize': patch
---

Fix path-based locale routing and add a missing export.

- `createRoutePathLocalization()` / `createRouteLocalization()` now match locale path prefixes on a path-segment boundary, so `/fr` matches `/fr` and `/fr/about` but no longer matches `/fresh`.
- Redirecting between locales now correctly adds or removes a locale prefix when the default locale is not nested (for example, `/about` → `/fr/about` instead of `/frabout`), and handles mixed-case locale prefixes.
- `MissingTranslationsError` is now re-exported from `@quilted/preact-localize` (and therefore from `@quilted/quilt/localize`), alongside the other translation errors.
- `useLocale()` now has JSDoc explaining how it differs from the `useLocale(locale)` hook in `@quilted/preact-browser`.
