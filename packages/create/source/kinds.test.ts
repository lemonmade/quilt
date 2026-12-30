import {describe, it, expect} from 'vitest';
import {resolveProjectKind} from './kinds.ts';

describe('resolveProjectKind()', () => {
  it('resolves canonical project kinds', () => {
    expect(resolveProjectKind('app')).toBe('app');
    expect(resolveProjectKind('package')).toBe('package');
    expect(resolveProjectKind('module')).toBe('module');
    expect(resolveProjectKind('server')).toBe('server');
  });

  it('accepts service as an alias for server', () => {
    expect(resolveProjectKind('service')).toBe('server');
    expect(resolveProjectKind('Service')).toBe('server');
  });

  it('returns undefined for unknown kinds', () => {
    expect(resolveProjectKind('website')).toBeUndefined();
  });
});
