# `@quilted/localize`

Fast, small localization helpers built on the `Intl` APIs: cached number, currency and date formatting, plus translations with placeholders and plurals.

## Installation

```bash
# npm
npm install @quilted/localize --save
# pnpm
pnpm add @quilted/localize
# yarn
yarn add @quilted/localize
```

In a Quilt app, import from `@quilted/quilt/localize` instead. It re-exports this package (except `MissingTranslationsError`) through `@quilted/preact-localize`, alongside Preact hooks like `useLocale()` and `useLocalizedFormatting()`, and helpers for locale-based routing.

## Usage

### `Localization`

A `Localization` object formats values for one locale. It caches the `Intl.NumberFormat` and `Intl.DateTimeFormat` instances it creates, so formatting the same kind of value repeatedly stays cheap:

```ts
import {Localization} from '@quilted/localize';

const localization = new Localization('en-US');

localization.formatNumber(1234567.89); // '1,234,567.89'
localization.formatCurrency(9.99, {currency: 'USD'}); // '$9.99'
localization.formatDate(new Date('2024-01-15'), {dateStyle: 'long'}); // 'January 15, 2024'

localization.locale; // 'en-US'
localization.direction; // 'ltr' or 'rtl'
```

Each formatting method accepts the usual `Intl` options, plus a `locale` option to override the locale for a single call.

### Translations

Pass a dictionary of translations to the `Localization` constructor to enable `translate()`, or create a standalone translate function with `createTranslate()`:

```ts
import {createTranslate} from '@quilted/localize';

const translate = createTranslate('en', {
  greeting: 'Hello, {name}!',
  cart: {
    items: {
      one: '{count} item',
      other: '{count} items',
    },
  },
});

translate('greeting', {name: 'Winston'}); // 'Hello, Winston!'
translate('cart.items', {count: 3}); // '3 items'
translate('items', {scope: 'cart', count: 1}); // '1 item'
translate('missing', {default: 'Fallback'}); // 'Fallback'
```

Nested keys are joined with dots. When you pass a `count`, the right plural form is picked with `Intl.PluralRules` (pass `ordinal: true` for ordinal forms like “1st” and “2nd”). Placeholders that aren’t strings, numbers or booleans, like JSX elements, make `translate()` return an array instead of a string.

`translate()` throws a `MissingTranslationError` for unknown keys and a `MissingTranslationPlaceholderError` when a placeholder has no value. `Localization#translate()` throws a `MissingTranslationsError` if the object was created without translations.

### Reading the request’s locale

`parseAcceptLanguageHeader()` returns the preferred locale from an `Accept-Language` header, or `undefined` for `*`:

```ts
import {parseAcceptLanguageHeader} from '@quilted/localize';

parseAcceptLanguageHeader('fr-CA,fr;q=0.9,en;q=0.8'); // 'fr-CA'
```

## Learn more

- [Localization](../../documentation/features/localization.md)
