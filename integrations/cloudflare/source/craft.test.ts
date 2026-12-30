import * as path from 'node:path';
import * as fs from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {describe, it, expect, afterEach} from 'vitest';

import {cloudflareWorkers, cloudflareWorkersApp} from './craft.ts';

describe('cloudflareWorkers()', () => {
  it('bundles all dependencies except cloudflare: modules and node builtins', () => {
    const runtime = cloudflareWorkers();

    expect(runtime.output.bundle).toStrictEqual({
      builtins: false,
      dependencies: true,
      devDependencies: true,
      peerDependencies: true,
      exclude: [/^cloudflare:/],
    });
  });
});

describe('cloudflareWorkersApp()', () => {
  const directories: string[] = [];

  afterEach(async () => {
    await Promise.all(
      directories.map((directory) =>
        fs.rm(directory, {recursive: true, force: true}),
      ),
    );
    directories.length = 0;
  });

  async function writeHeaders(baseURL: string, assetsDirectory: string) {
    const plugin = cloudflareWorkersApp().browser.rollup({}, {
      assets: {baseURL},
    } as any);

    await (plugin.writeBundle as any).call({}, {dir: assetsDirectory}, {});
  }

  it('writes _headers to the public directory containing the assets output, not the cwd', async () => {
    const root = await fs.mkdtemp(path.join(tmpdir(), 'quilt-cloudflare-'));
    directories.push(root);

    await writeHeaders('/assets/', path.join(root, 'build/public/assets'));

    const headers = await fs.readFile(
      path.join(root, 'build/public/_headers'),
      'utf8',
    );

    expect(headers).toBe(
      '/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n',
    );
  });

  it('handles nested base URLs', async () => {
    const root = await fs.mkdtemp(path.join(tmpdir(), 'quilt-cloudflare-'));
    directories.push(root);

    await writeHeaders(
      '/static/assets',
      path.join(root, 'build/public/static/assets'),
    );

    await expect(
      fs.access(path.join(root, 'build/public/_headers')),
    ).resolves.toBeUndefined();
  });
});
