---
'@quilted/performance': patch
---

Make `end()` and `cancel()` on an in-flight navigation idempotent. Previously, calling either method more than once (for example, ending a navigation that was already cancelled because a new one started) recorded and emitted the navigation again. Now, the navigation is recorded once, and later calls return the originally-recorded navigation.
