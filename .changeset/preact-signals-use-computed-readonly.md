---
'@quilted/preact-signals': patch
---

Fix the return type of `useComputed()`: it now returns `ReadonlySignal<T>` (what `computed()` actually returns) instead of `Signal<T>`. The result is still assignable to `Signal<T>`; only code that assigns to `.value` — which already threw at runtime — now fails to type-check.
