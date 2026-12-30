import {describe, it, expect} from 'vitest';
import {transformAsync} from '@babel/core';

import workerBabelPlugin, {type Options} from './workers.ts';

async function transform(code: string, options: Options = {}) {
  const result = await transformAsync(code, {
    babelrc: false,
    configFile: false,
    filename: 'test.ts',
    plugins: [[workerBabelPlugin as any, options]],
  });

  return result!.code!;
}

describe('@quilted/babel/workers', () => {
  it('replaces the dynamic import of a worker with a worker module import', async () => {
    const code = await transform(`
      import {createWorker} from '@quilted/workers';
      const MyWorker = createWorker(() => import('./worker.ts'));
    `);

    expect(code).toContain('\\0quilt-worker:./worker.ts');
    expect(code).not.toContain(`import('./worker.ts')`);
  });

  it('processes aliased imports', async () => {
    const code = await transform(`
      import {createThreadWorker as create} from '@quilted/workers';
      const MyWorker = create(() => import('./worker.ts'));
    `);

    expect(code).toContain('\\0quilt-worker:./worker.ts');
    expect(code).toContain('function=createThreadWorker');
    expect(code).not.toContain(`import('./worker.ts')`);
  });

  it('replaces every worker with a noop when `noop: true`', async () => {
    const code = await transform(
      `
        import {createWorker} from '@quilted/workers';
        const WorkerOne = createWorker(() => import('./worker-one.ts'));
        const WorkerTwo = createWorker(() => import('./worker-two.ts'));
      `,
      {noop: true},
    );

    expect(code).not.toContain('worker-one.ts');
    expect(code).not.toContain('worker-two.ts');
    expect(code.match(/noop worker/g)).toHaveLength(2);
  });
});
