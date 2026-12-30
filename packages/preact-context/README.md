# `@quilted/preact-context`

A tiny shared context for Preact apps: one `QuiltContext` object that every Quilt library extends, plus a helper for contexts that throw when missing.

## Installation

```bash
# npm
npm install @quilted/preact-context --save
# pnpm
pnpm add @quilted/preact-context
# yarn
yarn add @quilted/preact-context
```

Most apps use this package through `@quilted/quilt/context`, which re-exports it and adds the `QuiltFrameworkContext` component for providing navigation, localization and other app-wide objects in one place.

## Usage

### Reading and providing `QuiltContext`

`QuiltContext` is an interface that starts out empty. Each Quilt library adds its own optional fields to it (for example, `@quilted/preact-router` adds `navigation`, and `@quilted/preact-localize` adds `localization`). `QuiltFrameworkContextPreact` is the Preact context that holds the value.

Read a single field with `useQuiltContext()`. It throws if the field is missing, unless you pass `{optional: true}`:

```tsx
import {useQuiltContext} from '@quilted/preact-context';

export function CurrentPath() {
  const navigation = useQuiltContext('navigation');
  return <p>{navigation.currentRequest.url.pathname}</p>;
}

export function MaybeLocale() {
  const localization = useQuiltContext('localization', {optional: true});
  return <p>{localization?.locale ?? 'Unknown locale'}</p>;
}
```

Provide values with the context’s `Provider`. Spread the parent value, so you only override the fields you set:

```tsx
import type {RenderableProps} from 'preact';
import {useContext, useMemo} from 'preact/hooks';
import {QuiltFrameworkContextPreact} from '@quilted/preact-context';
import type {Localization} from '@quilted/preact-localize';

export function WithLocalization({
  localization,
  children,
}: RenderableProps<{localization: Localization}>) {
  const parent = useContext(QuiltFrameworkContextPreact);
  const value = useMemo(
    () => ({...parent, localization}),
    [parent, localization],
  );

  return (
    <QuiltFrameworkContextPreact.Provider value={value}>
      {children}
    </QuiltFrameworkContextPreact.Provider>
  );
}
```

### Adding your own fields

Augment the `QuiltContext` interface to add app-specific fields. Keep them optional and readonly:

```ts
import type {AnalyticsClient} from './analytics.ts';

declare module '@quilted/preact-context' {
  interface QuiltContext {
    readonly analytics?: AnalyticsClient;
  }
}
```

After that, `useQuiltContext('analytics')` is typed as `AnalyticsClient`.

### Optional contexts

`createOptionalContext()` creates a regular Preact context with an extra `use()` hook. The hook throws when no value has been provided, unless you call it with `{optional: true}`:

```tsx
import {createOptionalContext} from '@quilted/preact-context';

interface User {
  name: string;
}

export const UserContext = createOptionalContext<User>(undefined, {
  displayName: 'User',
});

export function UserName() {
  const user = UserContext.use(); // throws “Missing context: User”
  return <span>{user.name}</span>;
}

export function MaybeUserName() {
  const user = UserContext.use({optional: true});
  return <span>{user?.name ?? 'Guest'}</span>;
}
```

Pass a `whenMissing()` option to return a custom error when the context is missing.

## Learn more

- [App conventions: context](../../documentation/projects/apps/conventions.md#context)
