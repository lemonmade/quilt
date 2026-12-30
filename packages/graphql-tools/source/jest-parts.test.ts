import * as path from 'node:path';
import * as fs from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {describe, it, expect, afterEach} from 'vitest';

import transformer from './jest-parts.ts';

describe('jest transformer', () => {
  const directories: string[] = [];

  afterEach(async () => {
    await Promise.all(
      directories.map((directory) =>
        fs.rm(directory, {recursive: true, force: true}),
      ),
    );
    directories.length = 0;
  });

  async function createFiles(files: Record<string, string>) {
    const root = await fs.mkdtemp(path.join(tmpdir(), 'quilt-graphql-jest-'));
    directories.push(root);

    await Promise.all(
      Object.entries(files).map(([file, contents]) =>
        fs.writeFile(path.join(root, file), contents),
      ),
    );

    return root;
  }

  function run(sourceText: string, sourcePath: string) {
    const {code} = (transformer.process as any)(sourceText, sourcePath, {});
    const module = {exports: {} as any};
    new Function('module', 'exports', code)(module, module.exports);
    return module.exports;
  }

  it('exports a GraphQL operation as a CommonJS module', async () => {
    const source = `query MyQuery { me { name } }`;
    const root = await createFiles({'MyQuery.graphql': source});

    const operation = run(source, path.join(root, 'MyQuery.graphql'));

    expect(operation).toStrictEqual({
      id: expect.any(String),
      name: 'MyQuery',
      source: 'query MyQuery{me{name __typename}}',
    });
  });

  it('includes definitions from imported documents', async () => {
    const source = [
      `#import './NameFragment.graphql'`,
      ``,
      `query MyQuery { me { ...NameFragment } }`,
    ].join('\n');

    const root = await createFiles({
      'MyQuery.graphql': source,
      'NameFragment.graphql': `fragment NameFragment on Person { name }`,
    });

    const operation = run(source, path.join(root, 'MyQuery.graphql'));

    expect(operation.name).toBe('MyQuery');
    expect(operation.source).toContain('fragment NameFragment on Person');
  });

  it('changes the cache key when an imported document changes', async () => {
    const source = `#import './NameFragment.graphql'\nquery MyQuery { me { ...NameFragment } }`;
    const root = await createFiles({
      'MyQuery.graphql': source,
      'NameFragment.graphql': `fragment NameFragment on Person { name }`,
    });

    const file = path.join(root, 'MyQuery.graphql');
    const before = (transformer.getCacheKey as any)(source, file, {});

    await fs.writeFile(
      path.join(root, 'NameFragment.graphql'),
      `fragment NameFragment on Person { name email }`,
    );

    const after = (transformer.getCacheKey as any)(source, file, {});

    expect(after).not.toBe(before);
  });
});
