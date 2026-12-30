// @vitest-environment jsdom

import {describe, it, expect, vi, afterEach} from 'vitest';

import {getSameOriginWorkerUrl} from './basic.ts';

describe('getSameOriginWorkerUrl()', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function mockCreateObjectURL() {
    const blobs: Blob[] = [];
    URL.createObjectURL ??= () => '';
    vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
      blobs.push(blob as Blob);
      return `blob:${window.location.origin}/${blobs.length}`;
    });
    return blobs;
  }

  it('returns same-origin URLs unchanged', () => {
    const url = new URL('/worker.js', window.location.href);
    expect(getSameOriginWorkerUrl(url)).toBe(url);
  });

  it('loads cross-origin classic workers with importScripts()', async () => {
    const blobs = mockCreateObjectURL();
    const url = new URL('https://cdn.example.com/worker.js');

    const result = getSameOriginWorkerUrl(url, {type: 'classic'});

    expect(result.protocol).toBe('blob:');
    expect(await blobs[0]!.text()).toBe(
      `importScripts("https://cdn.example.com/worker.js");`,
    );
  });

  it('defaults to importScripts() when no worker type is provided', async () => {
    const blobs = mockCreateObjectURL();
    getSameOriginWorkerUrl(new URL('https://cdn.example.com/worker.js'));

    expect(await blobs[0]!.text()).toBe(
      `importScripts("https://cdn.example.com/worker.js");`,
    );
  });

  it('loads cross-origin module workers with an import statement', async () => {
    const blobs = mockCreateObjectURL();
    const url = new URL('https://cdn.example.com/worker.js');

    getSameOriginWorkerUrl(url, {type: 'module'});

    expect(await blobs[0]!.text()).toBe(
      `import "https://cdn.example.com/worker.js";`,
    );
  });
});
