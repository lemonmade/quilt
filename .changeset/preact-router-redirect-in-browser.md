---
'@quilted/preact-router': patch
---

Fix `<Redirect>` crashing during client-side navigation. It always threw a `Response`, even in the browser, where nothing catches it. In the browser, `<Redirect>` now renders nothing and replaces the current history entry with the `to` location. Server rendering behaviour is unchanged (it still throws a `302` `Response`).
