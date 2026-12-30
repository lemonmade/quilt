import {describe, it, expect} from 'vitest';

import {contentForWorker} from '../workers.ts';

describe('contentForWorker()', () => {
  it('imports the worker module directly for createWorker()', () => {
    const content = contentForWorker({
      module: '/app/worker.ts',
      wrapper: {module: '@quilted/workers', function: 'createWorker'},
    });

    expect(content).toBe(`import "/app/worker.ts";`);
  });

  it.each([
    '@quilted/workers',
    '@quilted/preact-workers',
    '@quilted/quilt/threads',
  ])(
    'exposes the worker module’s exports with ThreadWebWorker for createThreadWorker() from %s',
    (wrapperModule) => {
      const content = contentForWorker({
        module: '/app/worker.ts',
        wrapper: {module: wrapperModule, function: 'createThreadWorker'},
      });

      expect(content).toContain(
        `import {ThreadWebWorker} from ${JSON.stringify(wrapperModule)};`,
      );
      expect(content).toContain(
        `import * as workerExports from "/app/worker.ts";`,
      );
      expect(content).toContain(`ThreadWebWorker.export(self, workerExports);`);
    },
  );

  it('throws for an unknown wrapper', () => {
    expect(() =>
      contentForWorker({
        module: '/app/worker.ts',
        wrapper: {module: 'unknown', function: 'createWorker'},
      }),
    ).toThrow(/Unknown worker wrapper/);
  });
});
