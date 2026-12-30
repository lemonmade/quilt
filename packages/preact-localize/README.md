# `@quilted/preact-localize`

Small Preact hooks and components for localization: read the locale, format numbers, dates and currencies, translate text, and route by locale.

## Installation

```bash
# npm
npm install @quilted/preact-localize --save
# pnpm
pnpm add @quilted/preact-localize
# yarn
yarn add @quilted/preact-localize
```

Most apps use this package through `@quilted/quilt/localize`, which re-exports everything here. It also re-exports the core of [`@quilted/localize`](../localize), including `Localization`, `createTranslate()` and `parseAcceptLanguageHeader()`.

## Usage

### Setting the locale

Create a `Localization` for a locale, and provide it through `QuiltFrameworkContext`. That also sets the `lang` and `dir` attributes on `<html>`:

```tsx
import {useMemo} from 'preact/hooks';
import {Localization} from '@quilted/preact-localize';
import {QuiltFrameworkContext} from '@quilted/quilt/context';

export function App() {
  const localization = useMemo(
    () =>
      new Localization('fr-CA', {
        translations: {greeting: 'Bonjour, {name}!'},
      }),
    [],
  );

  return (
    <QuiltFrameworkContext localization={localization}>
      <Greeting name="Chris" />
    </QuiltFrameworkContext>
  );
}
```

On the server, `parseAcceptLanguageHeader()` returns the user’s first preferred locale from a request’s `Accept-Language` header.

### Reading the locale and formatting values

`useLocale()` returns the current locale string. `useLocalizedFormatting()` returns the `Localization` itself, with `formatNumber()`, `formatCurrency()`, `formatDate()` and `translate()` methods:

```tsx
import {useLocale, useLocalizedFormatting} from '@quilted/preact-localize';

export function Greeting({name}: {name: string}) {
  const locale = useLocale();
  const {translate, formatCurrency, formatDate} = useLocalizedFormatting();

  return (
    <>
      <p>{translate('greeting', {name})}</p>
      <p>
        {formatCurrency(30, {currency: 'CAD'})} on{' '}
        {formatDate(new Date(), {dateStyle: 'short'})} ({locale})
      </p>
    </>
  );
}
```

### Localized routing

`LocalizedNavigation` is a `Navigation` (from `@quilted/preact-router`) that works out the locale from the URL. Describe your locales with `createRoutePathLocalization()` (`/en/contact`, `/fr/contact`), `createRouteSubdomainLocalization()` (`fr.example.com`) or `createRouteLocalization()`, and pass the result as its `routes` option:

```tsx
import {
  Localization,
  LocalizedNavigation,
  createRoutePathLocalization,
} from '@quilted/preact-localize';

const routeLocalization = createRoutePathLocalization({
  default: 'en',
  locales: ['en', 'fr'],
});

const navigation = new LocalizedNavigation(url, {routes: routeLocalization});
const localization = new Localization(navigation.locale);
```

`LocalizedLink` links to the current page (or a `to` URL) in another locale, and `useRouteLocalization()` reads the route localization details from a `LocalizedNavigation` in context:

```tsx
import {LocalizedLink} from '@quilted/preact-localize';

export function LanguageSwitcher() {
  return (
    <nav>
      <LocalizedLink locale="en">English</LocalizedLink>
      <LocalizedLink locale="fr">Français</LocalizedLink>
    </nav>
  );
}
```

### Alternate URLs for search engines

`AlternateURL` (or the `useAlternateURL()` hook) adds a `<link rel="alternate">` for another locale, or a `rel="canonical"` link for the page’s primary URL:

```tsx
import {AlternateURL} from '@quilted/preact-localize';

export function ContactHead() {
  return (
    <>
      <AlternateURL url="https://example.com/en/contact" canonical />
      <AlternateURL url="https://example.com/fr/contact" locale="fr" />
    </>
  );
}
```

## Learn more

- [Localization](../../documentation/features/localization.md)
- [Routing](../../documentation/features/routing.md)
