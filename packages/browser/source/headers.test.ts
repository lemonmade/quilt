import {describe, it, expect} from 'vitest';

import {CacheControlHeader, StrictTransportSecurityHeader} from './headers.ts';

describe('CacheControlHeader', () => {
  it('does not add no-store when caching options are provided', () => {
    expect(CacheControlHeader.stringify({maxAge: 60})).toBe(
      'public, max-age=60',
    );
  });

  it('adds no-store when cache is explicitly disabled', () => {
    const header = new CacheControlHeader({cache: false});

    expect(header.toString()).toBe('public, no-store');
    expect(header.cache).toBe(false);
  });

  it('defaults cache to true', () => {
    expect(new CacheControlHeader({immutable: true}).cache).toBe(true);
  });

  it('supports private, immutable responses', () => {
    expect(CacheControlHeader.stringify({private: true, immutable: true})).toBe(
      'private, max-age=31536000, immutable',
    );
  });

  it('uses no-cache when revalidating with a max age of 0', () => {
    expect(CacheControlHeader.stringify({maxAge: 0, revalidate: true})).toBe(
      'public, no-cache',
    );
  });
});

describe('StrictTransportSecurityHeader', () => {
  it('includes the max-age directive by default', () => {
    expect(StrictTransportSecurityHeader.stringify()).toBe(
      'max-age=63072000; includeSubDomains; preload',
    );
  });

  it('uses a custom max-age', () => {
    expect(
      StrictTransportSecurityHeader.stringify({
        maxAge: 31536000,
        includeSubDomains: false,
        preload: false,
      }),
    ).toBe('max-age=31536000');
  });
});
