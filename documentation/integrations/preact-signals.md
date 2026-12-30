# Preact Signals

Manage reactive state in a Quilt app with [Preact Signals](https://preactjs.com/guide/v10/signals/). Quilt ships them built in, adds a few extra hooks, and accepts signals across many of its own APIs.

Signals hold a value and notify whoever reads them when it changes. When a component reads `signal.value` during render, it re-renders only when that signal changes, with no dependency arrays, selectors, or context juggling. Quilt uses signals internally: [`AsyncAction`](../features/async.md), GraphQL queries, and the browser's head management are all signal-backed.

## Install

Nothing to install. Signals come with `@quilted/quilt`:

```ts
import {signal, computed, useSignal} from '@quilted/quilt/signals';
```

`@quilted/quilt/signals` re-exports two packages:

- **`@quilted/preact-signals`**, which contains everything from `@preact/signals` and `@preact/signals/utils` (including the `<Show>` and `<For>` components), plus the Quilt hooks described below.
- **`@quilted/events/signals`**, which provides `eventTargetSignal()` for turning DOM-style events into a signal.

If you're writing framework-agnostic code without Preact, such as a shared package or a web worker, use **`@quilted/signals`** instead. It re-exports `@preact/signals-core` along with the `isSignal()`, `resolveSignalOrValue()`, and `signalToIterator()` helpers.

## A quick example

```tsx title="features/counter/Counter.tsx"
import {useSignal, useComputed} from '@quilted/quilt/signals';

export function Counter() {
  const count = useSignal(0);
  const doubled = useComputed(() => count.value * 2);

  return (
    <div>
      <p>
        {count} doubled is {doubled}
      </p>
      <button onClick={() => count.value++}>Increment</button>
    </div>
  );
}
```

Passing a signal straight into JSX (`{count}` rather than `{count.value}`) lets Preact update just that text node, without re-rendering the component at all.

## Quilt's hooks

`@quilted/quilt/signals` overrides some of Preact's hooks with versions that take an optional `args` array, which works like a dependency list, and adds a couple more:

| Hook                         | What it does                                                                                                                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useSignal(value, args?)`    | Creates a signal for the component's lifetime. `value` can be a function that computes the initial value. Changing `args` creates a new signal.                                                   |
| `useComputed(fn, args?)`     | A memoized computed signal. `fn` always sees the latest props and closures, but it only recomputes when a signal it reads changes. List plain values that should trigger recomputation in `args`. |
| `useSignalEffect(fn, args?)` | Runs an effect that re-runs whenever the signals it reads change. Return a function to clean up.                                                                                                  |
| `useSignalValue(signal)`     | Subscribes the component to a signal through `useState`, and returns the current value.                                                                                                           |
| `useSignalState(signal)`     | Like `useState`, but backed by an existing signal. Returns `[value, setValue]`.                                                                                                                   |

`useSignalState()` is handy when a component expects the familiar `[value, setValue]` shape:

```tsx
import {useSignalState, type Signal} from '@quilted/quilt/signals';

export function NameField({name}: {name: Signal<string>}) {
  const [value, setValue] = useSignalState(name);

  return (
    <input
      value={value}
      onInput={(event) => setValue(event.currentTarget.value)}
    />
  );
}
```

## Accepting "a signal or a value"

Quilt APIs often accept either a plain value or a signal. For example, `useTitle()` accepts a `ReadonlySignal<string>`, and `useGraphQLQuery()` accepts signal `variables`. You can use the same pattern in your own components with `SignalOrValue` and `resolveSignalOrValue()`:

```tsx
import {resolveSignalOrValue, type SignalOrValue} from '@quilted/quilt/signals';

export function Badge({label}: {label: SignalOrValue<string>}) {
  // Reading through `resolveSignalOrValue()` subscribes to the signal, if it is one.
  return <span class="badge">{resolveSignalOrValue(label)}</span>;
}
```

Pass `{peek: true}` as the second argument to read a signal's value without subscribing.

## App-wide state

For state shared across your app, create signals in a class and put an instance on your app context. Quilt's templates already pass an `AppContext` object to `<App>`, once per request on the server and once in the browser:

```ts title="context/cart.ts"
import {signal, computed} from '@quilted/quilt/signals';

export interface CartItem {
  id: string;
  price: number;
}

export class Cart {
  readonly items = signal<CartItem[]>([]);
  readonly total = computed(() =>
    this.items.value.reduce((sum, item) => sum + item.price, 0),
  );

  add(item: CartItem) {
    this.items.value = [...this.items.value, item];
  }
}
```

```ts title="context/types.ts"
import type {Cart} from './cart.ts';

export interface AppContext {
  // ...navigation, localization, and so on
  readonly cart: Cart;
}
```

Add `cart = new Cart()` to both `BrowserAppContext` and `ServerAppContext`. Then any component can call `useAppContext().cart` and read `cart.total.value`.

## Carrying server state into the browser

When the server computes a signal's initial value (from cookies, a database, or the request), serialize it so the browser hydrates with the same value. Use `useResponseSerialization()` on the server and `useSerialized()` in the browser:

```tsx title="features/theme/ThemeToggle.tsx"
import {useSignal} from '@quilted/quilt/signals';
import {useSerialized, useCookie} from '@quilted/quilt/browser';
import {useResponseSerialization} from '@quilted/quilt/server';

export function ThemeToggle() {
  // In the browser, this reads the value the server wrote into the page.
  const serialized = useSerialized<'light' | 'dark'>('app:theme');
  const cookie = useCookie('theme');

  const theme = useSignal<'light' | 'dark'>(
    () => serialized ?? (cookie === 'dark' ? 'dark' : 'light'),
  );

  // On the server, write the final value into the HTML. In the browser, this is a no-op.
  useResponseSerialization('app:theme', () => theme.value);

  return (
    <button
      onClick={() => (theme.value = theme.value === 'dark' ? 'light' : 'dark')}
    >
      Theme: {theme}
    </button>
  );
}
```

## Gotchas

- **Don't create mutable signals at module scope in server code.** A module-level `signal()` is shared by every request your server handles, so one user's state would leak into another user's page. Create state per app instance, in components or on your app context.
- **Initial values must match between server and browser.** If the browser computes a different initial value than the server did (for example, by reading `localStorage` or `Date.now()` during render), hydration will mismatch. Serialize the value, or update the signal in an effect after hydration.
- **Effects don't run on the server.** `useSignalEffect()` and `effect()` subscriptions only start in the browser, so server rendering won't call your effect callbacks.
- **Avoid installing a second copy of `@preact/signals`.** Import from `@quilted/quilt/signals` so your app and Quilt share one instance. Two copies won't recognize each other's signals.

## Next steps

- Share signals with web workers and iframes using [`@quilted/threads`](./threads.md#sharing-signals-between-threads).
- Fetch data with signal-backed [`AsyncAction`s](../features/async.md).
- Read the [Preact Signals guide](https://preactjs.com/guide/v10/signals/) for `batch()`, `untracked()`, and more.
