---
'@quilted/signals': patch
---

Fix `signalToIterator()` leaking its signal subscription. The iterator now subscribes when iteration begins and unsubscribes when iteration ends, including when the consumer breaks out of a `for await` loop (or calls `return()`) and when the abort signal was already aborted.
