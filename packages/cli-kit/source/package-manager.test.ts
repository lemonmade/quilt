import {EventEmitter} from 'events';
import {describe, it, expect, vi, beforeEach} from 'vitest';

const spawn = vi.hoisted(() => vi.fn());

vi.mock('child_process', () => ({spawn}));

import {createPackageManagerRunner} from './package-manager.ts';

function mockChild({code = 0, signal = null as string | null} = {}) {
  const child = new EventEmitter();
  setTimeout(() => child.emit('close', code, signal), 0);
  return child;
}

describe('createPackageManagerRunner()', () => {
  beforeEach(() => {
    spawn.mockReset();
  });

  it('runs commands asynchronously with inherited stdio', async () => {
    spawn.mockImplementation(() => mockChild());

    const runner = createPackageManagerRunner('pnpm', {root: '/project'});
    const promise = runner.run('build', ['--watch']);

    expect(spawn).toHaveBeenCalledWith('pnpm build --watch', {
      cwd: '/project',
      stdio: 'inherit',
      shell: true,
    });

    await expect(promise).resolves.toBeUndefined();
  });

  it('rejects when the command fails', async () => {
    spawn.mockImplementation(() => mockChild({code: 1}));

    const runner = createPackageManagerRunner('npm', {root: '/project'});

    await expect(runner.run('test', [])).rejects.toThrow(
      'Command failed: npm test (exit code 1)',
    );
  });

  it('installs dependencies even when corepack fails', async () => {
    spawn
      .mockImplementationOnce(() => mockChild({code: 1}))
      .mockImplementationOnce(() => mockChild());

    const runner = createPackageManagerRunner('yarn', {root: '/project'});

    await expect(runner.install()).resolves.toBeUndefined();
    expect(spawn.mock.calls.map(([command]) => command)).toEqual([
      'corepack use yarn@latest',
      'yarn install',
    ]);
  });
});
