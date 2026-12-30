---
'@quilted/async': patch
---

Fix several `AsyncActionCache` bugs:

- `find()`, `filter()`, and `delete()` now apply the `status` option together with `tags`. Previously, passing `tags` returned a match before `status` was checked, so `{tags, status}` ignored `status`.
- Entries created without an explicit key now expose their generated key as `entry.key` (matching `entry.id`), instead of `undefined`.
- Entries added with `put()` now have a `watchers` count (starting at `0`, or carried over from the entry they replace).
- A falsy-but-valid `key` (like `0`) passed to `find()`, `filter()`, or `delete()` is no longer ignored.
