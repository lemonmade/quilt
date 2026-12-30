---
'@quilted/preact-email': patch
---

Fix `EmailManager.reset()` not clearing the plain-text content, and remove a redundant `plainText` assignment in `renderEmail()`.
