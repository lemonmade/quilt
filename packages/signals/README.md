# `@quilted/signals`

Preact’s fast, tiny core signals library, plus a few small helpers for values that might be signals and for turning a signal into an async iterator.

## Installation

```bash
# npm
npm install @quilted/signals --save
# pnpm
pnpm add @quilted/signals
# yarn
yarn add @quilted/signals
```

This package doesn’t depend on Preact, so you can use it in any JavaScript environment. In a Quilt app, import from `@quilted/quilt/signals` instead, which adds Preact hooks like `useSignal()` and `useComputed()` through `@quilted/preact-signals`.

## Usage

### Signals

Everything from [`@preact/signals-core`](https://github.com/preactjs/signals) is re-exported, including `signal()`, `computed()`, `effect()`, `batch()` and `untracked()`:

```ts
import {signal, computed, effect} from '@quilted/signals';

const count = signal(0);
const double = computed(() => count.value * 2);

effect(() => {
  console.log(`Double is ${double.value}`);
});

count.value = 1; // logs 'Double is 2'
```

### Values that might be signals

`SignalOrValue<T>` describes an argument that can be either a plain value or a signal. `isSignal()` tells them apart, and `resolveSignalOrValue()` reads the current value (pass `{peek: true}` to read it without subscribing):

```ts
import {resolveSignalOrValue, type SignalOrValue} from '@quilted/signals';

function setTitle(title: SignalOrValue<string>) {
  document.title = resolveSignalOrValue(title);
}
```

### Iterating over a signal

`signalToIterator()` returns an async iterator that yields the signal’s current value, then each new value as it changes. Pass an `AbortSignal` to stop listening:

```ts
import {signal, signalToIterator} from '@quilted/signals';

const status = signal('idle');
const abort = new AbortController();

for await (const value of signalToIterator(status, {signal: abort.signal})) {
  console.log(value);
}
```

## Learn more

- [Preact Signals](../../documentation/integrations/preact-signals.md)
