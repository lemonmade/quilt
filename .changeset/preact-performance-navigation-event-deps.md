---
'@quilted/preact-performance': patch
---

Fix `usePerformanceNavigationEvent()` resubscribing on every render, which replayed every past navigation to the listener each time the component re-rendered. The listener is now registered once per `Performance` object, and the latest listener is still the one called.
