import type {Asset} from './types.ts';

export function styleAssetAttributes(
  {source, attributes}: Asset,
  {baseURL}: {baseURL?: URL} = {},
): Partial<HTMLLinkElement> {
  const {
    rel = 'stylesheet',
    type = 'text/css',
    crossorigin: explicitCrossOrigin,
    ...extraAttributes
  } = (attributes ?? {}) as any;

  const crossorigin =
    explicitCrossOrigin ??
    (source[0] !== '/' &&
      (baseURL == null || !isSameOrigin(source, baseURL)) &&
      isFullURL(source));

  const href = crossorigin ? source : removeOrigin(source, baseURL);

  return {
    rel,
    type,
    href,
    crossorigin:
      crossorigin === true
        ? ''
        : typeof crossorigin === 'string'
          ? crossorigin
          : undefined,
    ...extraAttributes,
  };
}

export function styleAssetPreloadAttributes(
  {source, attributes}: Asset,
  {baseURL}: {baseURL?: URL} = {},
): Partial<HTMLLinkElement> {
  const {crossorigin: explicitCrossOrigin, integrity} = (attributes ??
    {}) as any;

  const crossorigin =
    explicitCrossOrigin ??
    (source[0] !== '/' &&
      (baseURL == null || !isSameOrigin(source, baseURL)) &&
      isFullURL(source));

  const href = crossorigin ? source : removeOrigin(source, baseURL);

  return {
    rel: 'preload',
    href,
    integrity,
    as: 'style',
    // @ts-expect-error - rendering real HTML, so using the attribute rather than property names
    crossorigin:
      crossorigin === true
        ? ''
        : typeof crossorigin === 'string'
          ? crossorigin
          : undefined,
  };
}

export function scriptAssetAttributes(
  {source, attributes}: Asset,
  {baseURL}: {baseURL?: URL} = {},
): Partial<HTMLScriptElement> {
  const {
    type = 'text/javascript',
    crossorigin: explicitCrossOrigin,
    ...extraAttributes
  } = (attributes ?? {}) as any;

  const crossorigin =
    explicitCrossOrigin ??
    (source[0] !== '/' &&
      (baseURL == null || !isSameOrigin(source, baseURL)) &&
      isFullURL(source));

  const src = crossorigin ? source : removeOrigin(source, baseURL);

  return {
    type,
    src,
    crossorigin:
      crossorigin === true
        ? ''
        : typeof crossorigin === 'string'
          ? crossorigin
          : undefined,
    ...extraAttributes,
  };
}

export function scriptAssetPreloadAttributes(
  {source, attributes}: Asset,
  {baseURL}: {baseURL?: URL} = {},
): Partial<HTMLLinkElement> {
  const {
    type,
    integrity,
    crossorigin: explicitCrossOrigin,
  } = (attributes ?? {}) as any;

  const crossorigin =
    explicitCrossOrigin ??
    (source[0] !== '/' &&
      (baseURL == null || !isSameOrigin(source, baseURL)) &&
      isFullURL(source));

  const href = crossorigin ? source : removeOrigin(source, baseURL);

  return {
    rel: type === 'module' ? 'modulepreload' : 'preload',
    href,
    integrity,
    as: 'script',
    // @ts-expect-error - rendering real HTML, so using the attribute rather than property names
    crossorigin:
      crossorigin === true
        ? ''
        : typeof crossorigin === 'string'
          ? crossorigin
          : undefined,
  };
}

/**
 * Whether `source` is a full URL on the same origin as `baseURL`, matching on
 * a boundary so that `https://example.com.evil` is not treated as
 * `https://example.com`.
 */
function isSameOrigin(source: string, baseURL: URL) {
  const {origin} = baseURL;

  if (!source.startsWith(origin)) return false;

  const nextCharacter = source[origin.length];

  return (
    nextCharacter == null ||
    nextCharacter === '/' ||
    nextCharacter === '?' ||
    nextCharacter === '#'
  );
}

/**
 * Converts a full URL on the same origin as `baseURL` to an origin-relative
 * path. Any other source (root-relative paths, relative paths, or URLs on
 * other origins) is returned unchanged.
 */
function removeOrigin(source: string, baseURL?: URL) {
  if (baseURL == null || !isSameOrigin(source, baseURL)) return source;

  const path = source.slice(baseURL.origin.length);
  return path[0] === '/' ? path : `/${path}`;
}

const HTTP_URL_REGEX = /^https?:[/][/]/;

function isFullURL(url: string) {
  return HTTP_URL_REGEX.test(url);
}
