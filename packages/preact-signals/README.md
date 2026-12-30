# `@quilted/preact-signals`

Everything from `@preact/signals`, plus a few small hooks that make fast, fine-grained signal state easier to use in Preact components.

## Installation

```bash
# npm
npm install @quilted/preact-signals --save
# pnpm
pnpm add @quilted/preact-signals
# yarn
yarn add @quilted/preact-signals
```

Most apps use this package through `@quilted/quilt/signals`, which re-exports everything here, along with `eventTargetSignal()` from `@quilted/events/signals`. For code that doesn’t use Preact, like a shared package or a web worker, use [`@quilted/signals`](../signals) instead.

## Usage

This package re-exports all of `@preact/signals` and `@preact/signals/utils` (`signal()`, `computed()`, `effect()`, `batch()`, `<Show>`, `<For>` and more), so you can import everything signal-related from one place:

```tsx
import {useSignal, useComputed} from '@quilted/preact-signals';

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

### Hooks

Some of Preact’s hooks are replaced with versions that take an optional `args` array, which works like a dependency list, and a couple more are added:

| Hook                         | What it does                                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `useSignal(value, args?)`    | Creates a signal for the component’s lifetime. `value` can be a function that computes it. New `args` make a new signal. |
| `useComputed(fn, args?)`     | A memoized computed signal. `fn` always sees the latest closure, but only recomputes when a signal it reads changes.     |
| `useSignalEffect(fn, args?)` | Runs an effect that reruns whenever the signals it reads change. Return a function to clean up.                          |
| `useSignalValue(signal)`     | Subscribes the component to a signal through `useState`, and returns its current value.                                  |
| `useSignalState(signal)`     | Like `useState`, but backed by an existing signal. Returns `[value, setValue]`.                                          |

```tsx
import {useSignalState, type Signal} from '@quilted/preact-signals';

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

### Accepting a signal or a value

`SignalOrValue`, `isSignal()` and `resolveSignalOrValue()` (from `@quilted/signals`) help you write components that accept either one. Pass `{peek: true}` to read a signal without subscribing to it:

```tsx
import {
  resolveSignalOrValue,
  type SignalOrValue,
} from '@quilted/preact-signals';

export function Badge({label}: {label: SignalOrValue<string>}) {
  return <span class="badge">{resolveSignalOrValue(label)}</span>;
}
```

`signalToIterator()` turns a signal into an async iterator of its values.

### `<For>`

The `For` component is re-exported with types that also accept readonly arrays:

```tsx
import {For, type ReadonlySignal} from '@quilted/preact-signals';

export function List({items}: {items: ReadonlySignal<readonly string[]>}) {
  return (
    <ul>
      <For each={items}>{(item) => <li>{item}</li>}</For>
    </ul>
  );
}
```

## Learn more

- [Preact Signals](../../documentation/integrations/preact-signals.md)
