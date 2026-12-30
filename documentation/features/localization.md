# Localization

Set your app’s locale, translate text, format numbers, currencies, and dates for each user, and serve each locale at its own URL.

“Localization” refers to the practice of customizing your app to support users speaking different languages, or in different places around the world. Localization is important because it gives more people access to your application.

Quilt’s localization APIs are available from `@quilted/quilt/localize`, which re-exports [`@quilted/localize`](/packages/localize) and [`@quilted/preact-localize`](/packages/preact-localize).

## Setting the locale

To localize your application, you need to tell Quilt what locale your application is using. Quilt uses it to format values, choose translations, and set the [`lang`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/lang) and [`dir`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/dir) attributes on the HTML document.

Create a `Localization` instance with a locale, and pass it to `QuiltFrameworkContext`. The locale should be a language tag in the format defined in [BCP 47](https://www.rfc-editor.org/info/bcp47), like `en` for English, or `fr-CA` for French as spoken in Canada.

```tsx
import {useMemo} from 'preact/hooks';
import {Localization} from '@quilted/quilt/localize';
import {QuiltFrameworkContext} from '@quilted/quilt/context';

export function App() {
  const localization = useMemo(() => new Localization('fr-CA'), []);

  return (
    <QuiltFrameworkContext localization={localization}>
      <RestOfApp />
    </QuiltFrameworkContext>
  );
}
```

`QuiltFrameworkContext` sets the `lang` attribute of the `<html>` element to the locale, and its `dir` attribute to the `Localization`’s `direction` (`'ltr'` or `'rtl'`).

### Using the user’s preferred locale

The browser sends a special header, [`Accept-Language`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Accept-Language), that tells the server what locale the user prefers. The `parseAcceptLanguageHeader()` function returns the first locale in that header.

The app templates create their `Localization` in the app context they pass to `App`. On the server, they read the locale from the request:

```ts title="context/server.ts"
import {Navigation} from '@quilted/quilt/navigation';
import {Localization, parseAcceptLanguageHeader} from '@quilted/quilt/localize';

import type {AppContext} from './types.ts';

export class ServerAppContext implements AppContext {
  readonly navigation: Navigation;
  readonly localization: Localization;

  constructor(request: Request) {
    this.navigation = new Navigation(request.url);
    this.localization = new Localization(
      parseAcceptLanguageHeader(request.headers.get('Accept-Language') ?? '') ??
        'en',
    );
  }
}
```

In the browser, they use the browser’s own preferred language:

```ts title="context/browser.ts"
import {Navigation} from '@quilted/quilt/navigation';
import {Localization} from '@quilted/quilt/localize';

import type {AppContext} from './types.ts';

export class BrowserAppContext implements AppContext {
  readonly navigation: Navigation;
  readonly localization: Localization;

  constructor() {
    this.navigation = new Navigation();
    this.localization = new Localization(navigator.language);
  }
}
```

`App.tsx` then passes `context.localization` to `QuiltFrameworkContext`. See [conventions](../projects/apps/conventions.md#context) for more about the app context.

### Reading the locale

Use the `useLocale` hook to read the current locale anywhere in your application:

```tsx
import {useLocale} from '@quilted/quilt/localize';

function RestOfApp() {
  // `locale` will be `'fr-CA'` in the example above.
  const locale = useLocale();
  return <p>It looks like your locale is: {locale}</p>;
}
```

Because the locale comes from context, you can change it for part of your app by rendering another `QuiltFrameworkContext` with a different `Localization`.

## Localized formatting

The `useLocalizedFormatting` hook returns your app’s `Localization` object, which has methods for formatting values according to the app’s locale:

- `formatNumber()` formats a number. You can pass any option you can pass to [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat), which is used under the hood.
- `formatCurrency()` formats a number as a currency value. It requires a `currency` option, and also accepts other `Intl.NumberFormat` options.
- `formatDate()` formats a `Date` object. You can pass any option you can pass to [`Intl.DateTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat), which is used under the hood.

```tsx
import {useMemo} from 'preact/hooks';
import {Localization, useLocalizedFormatting} from '@quilted/quilt/localize';
import {QuiltFrameworkContext} from '@quilted/quilt/context';

export function App() {
  const localization = useMemo(() => new Localization('en-CA'), []);

  return (
    <QuiltFrameworkContext localization={localization}>
      <Purchase />
    </QuiltFrameworkContext>
  );
}

const purchase = {
  date: new Date(),
  quantity: 2,
  cost: 30,
};

function Purchase() {
  const {formatNumber, formatCurrency, formatDate} = useLocalizedFormatting();

  return (
    <dl>
      <dt>Purchased on</dt>
      <dd>{formatDate(purchase.date, {dateStyle: 'short'})}</dd>

      <dt>Quantity</dt>
      <dd>{formatNumber(purchase.quantity)}</dd>

      <dt>Cost</dt>
      <dd>{formatCurrency(purchase.cost, {currency: 'CAD'})}</dd>
    </dl>
  );
}
```

Each method also accepts a `locale` option, which formats that one value in a different locale. Quilt caches the underlying `Intl` formatters, so formatting many values with the same options is cheap.

## Translation

To translate your app’s text, pass a dictionary of translations to the `Localization` constructor, and call its `translate()` method. Translation keys can be nested, and you reference nested keys with dots:

```ts
import {Localization} from '@quilted/quilt/localize';

const localization = new Localization('fr', {
  translations: {
    home: {
      title: 'Bienvenue!',
      greeting: 'Bonjour, {name}!',
    },
  },
});

localization.translate('home.title'); // 'Bienvenue!'
localization.translate('home.greeting', {name: 'Chris'}); // 'Bonjour, Chris!'
```

In components, get the `translate()` method from `useLocalizedFormatting()`:

```tsx
import {useLocalizedFormatting} from '@quilted/quilt/localize';

export function Home({user}: {user: string}) {
  const {translate} = useLocalizedFormatting();

  return (
    <>
      <h1>{translate('home.title')}</h1>
      <p>{translate('home.greeting', {name: user})}</p>
    </>
  );
}
```

`translate()` supports a few more features:

- **Placeholders** are written as `{name}` (or `{{name}}`), and replaced with the matching option. When every replacement is a string, number, or boolean, `translate()` returns a string. If a replacement is something else, like a JSX element, it returns an array you can render.
- **Pluralization**: pass a `count` option, and Quilt picks a nested key using [`Intl.PluralRules`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules) for the locale (like `one` or `other`), falling back to `other`. Pass `ordinal: true` to use ordinal rules (like `one`, `two`, `few`, and `other` in English) instead.
- **`scope`** prefixes the key, so `translate('title', {scope: 'home'})` reads `home.title`.
- **`default`** is used when the key doesn’t exist. Placeholders in it are replaced as usual.

```ts
import {Localization} from '@quilted/quilt/localize';

const localization = new Localization('en', {
  translations: {
    messages: {
      one: 'One message',
      other: '{count} messages',
    },
    place: {
      one: '{count}st',
      two: '{count}nd',
      few: '{count}rd',
      other: '{count}th',
    },
  },
});

localization.translate('messages', {count: 1}); // 'One message'
localization.translate('messages', {count: 5}); // '5 messages'
localization.translate('place', {count: 2, ordinal: true}); // '2nd'
localization.translate('missing', {default: 'Fallback'}); // 'Fallback'
```

If a key is missing and there’s no `default`, `translate()` throws a `MissingTranslationError`. If a placeholder in the translation has no matching option, it throws a `MissingTranslationPlaceholderError`. Calling `translate()` on a `Localization` created without translations throws an error, too.

You can also create a standalone translation function, without a `Localization`, using `createTranslate(locale, dictionary)`.

## Localized routing

One common strategy on the web is to serve different locales at different URLs. Quilt’s [router](./routing.md) supports this with the `LocalizedNavigation` class, a `Navigation` that works out the locale from the current URL.

### Path-based localized routing

In path-based localization, the first part of the URL’s path determines the locale. For example, `/en/contact` and `/fr/contact` would be the same contact page, in the `en` and `fr` locales.

To set this up, describe your supported locales with `createRoutePathLocalization()`, and pass the result to `LocalizedNavigation` as its `routes` option. Then, create your `Localization` from the navigation’s `locale`:

```tsx
import {useMemo} from 'preact/hooks';
import {Routes} from '@quilted/quilt/navigation';
import {
  Localization,
  LocalizedNavigation,
  createRoutePathLocalization,
} from '@quilted/quilt/localize';
import {QuiltFrameworkContext} from '@quilted/quilt/context';
import {useBrowserDetails} from '@quilted/quilt/browser';

const routeLocalization = createRoutePathLocalization({
  default: 'en',
  locales: ['en', 'fr', 'fr-CA'],
});

const routes = [
  {match: '/', render: <Home />},
  {match: 'contact', render: <Contact />},
];

export function App() {
  const browser = useBrowserDetails({optional: true});

  const {navigation, localization} = useMemo(() => {
    const navigation = new LocalizedNavigation(browser?.request.url, {
      routes: routeLocalization,
    });

    const localization = new Localization(navigation.locale);

    return {navigation, localization};
  }, []);

  return (
    <QuiltFrameworkContext navigation={navigation} localization={localization}>
      <Routes list={routes} />
    </QuiltFrameworkContext>
  );
}
```

In the example above, `/en` and `/en/contact` render with an English locale, while `/fr`, `/fr/contact`, `/fr-ca`, and `/fr-ca/contact` render with French and Canadian French locales. URLs without a locale prefix use the default locale.

`LocalizedNavigation` sets the router’s [base path](./routing.md#router-base-paths) to the locale’s prefix, so your routes don’t include it: the `contact` route above matches `/fr/contact`, and a `<Link to="/contact">` rendered in the French app points to `/fr/contact`. Navigating to a URL for a different locale performs a full-page navigation, so the app can start over in the new locale.

By default, the default locale is also included in the path, as shown above with the `/en` and `/en/contact` pages. If you’d prefer the default locale to live at the root of your app, pass `nested: false` alongside the default locale:

```ts
const routeLocalization = createRoutePathLocalization({
  default: {locale: 'en', nested: false},
  locales: ['en', 'fr', 'fr-CA'],
});
```

With this configuration, the English pages are available at `/` and `/contact`.

### Preserving a regional locale

The route only tells you the language, but the user may prefer a more specific regional locale. For example, a user whose browser prefers `fr-CA` might visit `/fr`. To keep their regional locale when it matches the route’s language, compare the route’s locale with the locale from the request:

```tsx
const {navigation, localization} = useMemo(() => {
  const navigation = new LocalizedNavigation(browser?.request.url, {
    routes: routeLocalization,
  });

  const routeLocale = navigation.locale;
  const browserLocale = browser?.locale.value;

  const locale = browserLocale
    ?.toLowerCase()
    .startsWith(routeLocale.toLowerCase())
    ? browserLocale
    : routeLocale;

  return {navigation, localization: new Localization(locale)};
}, []);
```

During server rendering, `browser.locale.value` comes from the request’s `Accept-Language` header.

### Subdomain-based localized routing

In subdomain-based localization, the subdomain of the URL determines the locale. For example, `en.my-app.com` and `fr.my-app.com` would be the same app, in the `en` and `fr` locales.

Use `createRouteSubdomainLocalization()` instead, and pass the `base` domain your locales are subdomains of:

```ts
import {createRouteSubdomainLocalization} from '@quilted/quilt/localize';

const routeLocalization = createRouteSubdomainLocalization({
  base: 'my-app.com',
  default: 'en',
  locales: ['en', 'fr'],
});
```

Pass it to `LocalizedNavigation` the same way as in the path-based example. Here, `en.my-app.com` and `en.my-app.com/contact` render with an English locale, while `fr.my-app.com` and `fr.my-app.com/contact` render with a French locale.

Like path-based localization, you can pass `default: {locale: 'en', nested: false}` to serve the default locale from the base domain itself (`my-app.com`).

If your URLs don’t follow either pattern, `createRouteLocalization()` accepts a `Map` from each locale to a path prefix (starting with `/`) or a hostname.

### Linking to other locales

Render a `LocalizedLink` to link to the same page in another locale. It takes the target `locale`, and an optional `to` (which defaults to the current URL):

```tsx
import {LocalizedLink} from '@quilted/quilt/localize';

export function LanguageSwitcher() {
  return (
    <nav>
      <LocalizedLink locale="en">English</LocalizedLink>
      <LocalizedLink locale="fr">Français</LocalizedLink>
    </nav>
  );
}
```

To read the details of your route localization, like the list of supported locales, use the `useRouteLocalization()` hook. It requires a `LocalizedNavigation` in context.

### Telling search engines about other locales

Search engines use [alternate links](https://developers.google.com/search/docs/specialty/international/localized-versions) to find the versions of a page in other languages. Add them with the `AlternateURL` component (or the `useAlternateURL` hook). Pass `locale` for a localized version of the page, or `canonical` for the page’s primary URL:

```tsx
import {AlternateURL} from '@quilted/quilt/localize';

export function ContactHead() {
  return (
    <>
      <AlternateURL url="https://my-app.com/en/contact" canonical />
      <AlternateURL url="https://my-app.com/en/contact" locale="en" />
      <AlternateURL url="https://my-app.com/fr/contact" locale="fr" />
    </>
  );
}
```
