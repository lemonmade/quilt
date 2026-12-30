/**
 * Where documentation content comes from.
 *
 * The latest docs are read straight off disk, so editing a Markdown file in
 * `documentation/` hot-reloads the page in `vite dev`. Every older version is
 * read out of git at the release tag that closed out that minor line — the
 * docs that shipped with `@quilted/quilt@0.9.9` *are* the 0.9 docs, with no
 * copy to keep in sync.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

export const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../..',
);

export const GITHUB_REPO = 'https://github.com/lemonmade/quilt';

export interface DocsVersionSource {
  /** URL segment, and the key every other structure is indexed by. */
  id: string;
  /** Human label, e.g. `0.9`. */
  label: string;
  /** Git ref the content is read from. `null` for the working tree. */
  ref: string | null;
  latest: boolean;
}

/**
 * The docs versions the site offers, newest first.
 *
 * Add a line here when a new minor line of `@quilted/quilt` ships: point the
 * outgoing line at its last tag. The latest version is always the working tree.
 */
export const ARCHIVED_VERSIONS: Omit<DocsVersionSource, 'latest'>[] = [
  {id: 'v0.9', label: '0.9', ref: '@quilted/quilt@0.9.9'},
  {id: 'v0.8', label: '0.8', ref: '@quilted/quilt@0.8.12'},
  {id: 'v0.7', label: '0.7', ref: '@quilted/quilt@0.7.11'},
  {id: 'v0.6', label: '0.6', ref: '@quilted/quilt@0.6.16'},
];

export function docsVersions(): DocsVersionSource[] {
  const quilt = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, 'packages/quilt/package.json'),
      'utf8',
    ),
  );
  const [major, minor] = String(quilt.version).split('.');

  const archived = ARCHIVED_VERSIONS.filter((version) =>
    refExists(version.ref!),
  ).map((version) => ({...version, latest: false}));

  return [
    {id: 'latest', label: `${major}.${minor}`, ref: null, latest: true},
    ...archived,
  ];
}

export interface SourceFile {
  /** Repo-relative path, e.g. `documentation/features/routing.md`. */
  path: string;
  content: string;
}

export function readDocumentation(version: DocsVersionSource): SourceFile[] {
  if (version.ref == null) {
    return walk(path.join(REPO_ROOT, 'documentation'))
      .filter((file) => file.endsWith('.md'))
      .map((file) => ({
        path: path.relative(REPO_ROOT, file).split(path.sep).join('/'),
        content: fs.readFileSync(file, 'utf8'),
      }));
  }

  const files = git([
    'ls-tree',
    '-r',
    '--name-only',
    version.ref,
    'documentation',
  ])
    .split('\n')
    .filter((file) => file.endsWith('.md'));

  return files.map((file) => ({
    path: file,
    content: git(['show', `${version.ref}:${file}`]),
  }));
}

/** Every tag's creation date, in one git call: `@quilted/x@1.2.3` → `2025-01-01`. */
export function tagDates(): Map<string, string> {
  const dates = new Map<string, string>();

  try {
    const output = git([
      'for-each-ref',
      '--format=%(refname:short)\t%(creatordate:short)',
      'refs/tags',
    ]);

    for (const line of output.split('\n')) {
      const [tag, date] = line.split('\t');
      if (tag && date) dates.set(tag, date);
    }
  } catch {
    // A tarball checkout has no history; release dates are a nicety.
  }

  return dates;
}

export function refExists(ref: string) {
  try {
    git(['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]);
    return true;
  } catch {
    return false;
  }
}

function git(args: string[]) {
  return execFileSync('git', args, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore'],
  });
}

function walk(directory: string): string[] {
  if (!fs.existsSync(directory)) return [];

  return fs
    .readdirSync(directory, {withFileTypes: true})
    .flatMap((entry) => {
      const full = path.join(directory, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    })
    .sort();
}
