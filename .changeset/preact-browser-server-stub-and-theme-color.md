---
'@quilted/preact-browser': patch
---

- Fix the browser build of `@quilted/preact-browser/server` (and `@quilted/quilt/server`) missing the `useOpenGraph`, `ScriptAssets`, `ScriptAssetsPreload`, `StyleAssets`, and `StyleAssetsPreload` exports, which broke browser bundles of code that imports them. The browser no-op stubs now export every name the server entry exports. The previous misnamed stubs (`useOGMeta`, `OGMeta`, `ScriptAsset`, `ScriptAssetPreload`, `StyleAsset`, `StyleAssetPreload`) are kept but deprecated.
- Fix `useThemeColor()` throwing when called without an options argument.
- Document that the `useLocale(locale)` hook from `@quilted/preact-browser` sets the document’s `lang` attribute, and is unrelated to the `useLocale()` hook from `@quilted/preact-localize`, which reads the active locale.
