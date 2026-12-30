export {
  HttpMethod,
  ResponseType,
  StatusCode,
  ContentSecurityPolicyDirective,
  ContentSecurityPolicySandboxAllow,
  ContentSecurityPolicySpecialSource,
  PermissionsPolicyDirective,
  PermissionsPolicySpecialSource,
} from '@quilted/http';
export type {AssetLoadTiming} from '@quilted/assets';

export * from '@quilted/browser/server';

export {
  useBrowserDetails,
  useBrowserAssetsManifest,
  BrowserEffectsAreActiveContext,
  useBrowserEffectsAreActive,
} from './context.ts';

export {Link} from './components/Link.tsx';
export {Meta} from './components/Meta.tsx';
export {ThemeColor} from './components/ThemeColor.tsx';
export {Title} from './components/Title.tsx';
export {Favicon} from './components/Favicon.tsx';

// This module replaces `./server.ts` in browser builds. It must export every
// name that `./server.ts` does (see `tests/server-browser.test.ts`), so that
// code importing server-only APIs still bundles for the browser.

async function asyncNoop() {}

export {
  asyncNoop as renderAppToHTMLString,
  asyncNoop as renderAppToHTMLResponse,
  asyncNoop as renderToHTMLString,
  asyncNoop as renderToHTMLResponse,
};

function noopHook() {}

export {
  noopHook as useModuleAssets,
  noopHook as useBrowserResponse,
  noopHook as useBrowserResponseAction,
  noopHook as useCacheControl,
  noopHook as useContentSecurityPolicy,
  noopHook as useCrossOriginEmbedderPolicy,
  noopHook as useCrossOriginOpenerPolicy,
  noopHook as useCrossOriginResourcePolicy,
  noopHook as useOpenGraph,
  /**
   * @deprecated This name was never exported by the server entry; use
   * `useOpenGraph` instead.
   */
  noopHook as useOGMeta,
  noopHook as usePermissionsPolicy,
  noopHook as useResponseRedirect,
  noopHook as useResponseHeader,
  noopHook as useDeleteResponseCookie,
  noopHook as useResponseCookie,
  noopHook as useResponseStatus,
  noopHook as useSearchRobots,
  noopHook as useResponseSerialization,
  noopHook as useStrictTransportSecurity,
  noopHook as useViewport,
};

function NoopComponent() {
  return null;
}

function NoopHTMLTemplate() {
  return null;
}

NoopHTMLTemplate.Head = NoopComponent;
NoopHTMLTemplate.Body = NoopComponent;
NoopHTMLTemplate.Content = NoopComponent;
NoopHTMLTemplate.Assets = NoopComponent;
NoopHTMLTemplate.Serializations = NoopComponent;
NoopHTMLTemplate.StreamBoundary = NoopComponent;

export {
  NoopComponent as CacheControl,
  NoopComponent as ContentSecurityPolicy,
  NoopComponent as CrossOriginEmbedderPolicy,
  NoopComponent as CrossOriginOpenerPolicy,
  NoopComponent as CrossOriginResourcePolicy,
  NoopHTMLTemplate as HTMLTemplate,
  /**
   * @deprecated This name was never exported by the server entry; use
   * `OpenGraph` instead.
   */
  NoopComponent as OGMeta,
  NoopComponent as NotFound,
  NoopComponent as PermissionsPolicy,
  NoopComponent as ResponseCookie,
  NoopComponent as ResponseHeader,
  NoopComponent as ResponseStatus,
  NoopComponent as ScriptAssets,
  NoopComponent as ScriptAssetsPreload,
  /**
   * @deprecated This name was never exported by the server entry; use
   * `ScriptAssets` instead.
   */
  NoopComponent as ScriptAsset,
  /**
   * @deprecated This name was never exported by the server entry; use
   * `ScriptAssetsPreload` instead.
   */
  NoopComponent as ScriptAssetPreload,
  NoopComponent as SearchRobots,
  NoopComponent as Serialization,
  NoopComponent as StrictTransportSecurity,
  NoopComponent as StyleAssets,
  NoopComponent as StyleAssetsPreload,
  /**
   * @deprecated This name was never exported by the server entry; use
   * `StyleAssets` instead.
   */
  NoopComponent as StyleAsset,
  /**
   * @deprecated This name was never exported by the server entry; use
   * `StyleAssetsPreload` instead.
   */
  NoopComponent as StyleAssetPreload,
  NoopComponent as Viewport,
  NoopComponent as OpenGraph,
};
