---
'@quilted/localize': patch
---

Fix `Localization.direction` for locales with region or script subtags. Direction was previously detected only from an exact match against a list of right-to-left language codes, so `new Localization('ar-EG').direction` was `'ltr'`. Direction is now based on the locale’s language subtag (`ar-EG`, `he-IL`, and `fa_IR` are `'rtl'`), or its script subtag when one is present (`pa-Arab` is `'rtl'`, `ur-Latn` is `'ltr'`).
