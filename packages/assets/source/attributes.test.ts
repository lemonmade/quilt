import {describe, it, expect} from 'vitest';

import {
  scriptAssetAttributes,
  scriptAssetPreloadAttributes,
  styleAssetAttributes,
  styleAssetPreloadAttributes,
} from './attributes.ts';

const baseURL = new URL('https://example.com/app');

describe('asset attribute helpers', () => {
  it('leaves relative sources unchanged when a baseURL is provided', () => {
    const asset = {source: 'assets/x.js'};

    expect(scriptAssetAttributes(asset, {baseURL}).src).toBe('assets/x.js');
    expect(scriptAssetPreloadAttributes(asset, {baseURL}).href).toBe(
      'assets/x.js',
    );
    expect(styleAssetAttributes({source: 'assets/x.css'}, {baseURL}).href).toBe(
      'assets/x.css',
    );
    expect(
      styleAssetPreloadAttributes({source: 'assets/x.css'}, {baseURL}).href,
    ).toBe('assets/x.css');
  });

  it('leaves root-relative sources unchanged', () => {
    const attributes = scriptAssetAttributes(
      {source: '/assets/x.js'},
      {baseURL},
    );

    expect(attributes.src).toBe('/assets/x.js');
    expect(crossorigin(attributes)).toBeUndefined();
  });

  it('strips the origin from same-origin full URLs', () => {
    const attributes = scriptAssetAttributes(
      {source: 'https://example.com/assets/x.js'},
      {baseURL},
    );

    expect(attributes.src).toBe('/assets/x.js');
    expect(crossorigin(attributes)).toBeUndefined();
  });

  it('keeps cross-origin URLs and marks them as crossorigin', () => {
    const attributes = scriptAssetAttributes(
      {source: 'https://cdn.example.com/assets/x.js'},
      {baseURL},
    );

    expect(attributes.src).toBe('https://cdn.example.com/assets/x.js');
    expect(crossorigin(attributes)).toBe('');
  });

  it('does not treat an origin that only shares a prefix as same-origin', () => {
    const attributes = styleAssetAttributes(
      {source: 'https://example.com.evil.com/x.css'},
      {baseURL},
    );

    expect(attributes.href).toBe('https://example.com.evil.com/x.css');
    expect(crossorigin(attributes)).toBe('');
  });
});

function crossorigin(attributes: object) {
  return (attributes as {crossorigin?: string}).crossorigin;
}
