/**
 * `pnpm check.changes`: makes sure code, JSDoc, docs, and changesets move
 * together. Compares the working tree (committed or not) against where the
 * branch left `main`, and for every published package whose source changed:
 *
 * 1. **Changeset** — a `.changeset/*.md` file must name the package. Every
 *    source or `package.json` change to a published package ships in a release
 *    and needs a CHANGELOG entry.
 * 2. **JSDoc** — every newly added `export` in the package's source needs a
 *    `/** … *\/` comment directly above it. That comment is what editors show
 *    and what readers of the source rely on.
 * 3. **Markdown** — when the package's public surface changes (an export is
 *    added or removed, or `package.json` `exports` changes), its README or a
 *    page in `documentation/` must change too. When a change genuinely needs
 *    no docs, say so in the changeset with `<!-- no-docs: <why> -->`.
 *
 * Tests (`*.test.*`, `tests/`, `__tests__/`) are ignored.
 *
 * Flags:
 *   --base <ref>  compare against this ref instead of the merge base with main
 *   --hook        run as a Claude Code `Stop` hook: reads the hook payload on
 *                 stdin, stays quiet when everything is fine, and exits 2 with
 *                 the problems so the agent fixes them before finishing
 */

import {execFileSync} from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {fileURLToPath} from 'node:url';

/** A line that declares and exports something by name. */
const EXPORT =
  /^export\s+(?:declare\s+)?(?:default\s+)?(?:async\s+)?(?:abstract\s+)?(function\*?|class|const|let|interface|type|enum)\s+([A-Za-z_$][\w$]*)/;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const args = process.argv.slice(2);
const hook = args.includes('--hook');
const explicitBase = args.includes('--base')
  ? args[args.indexOf('--base') + 1]
  : undefined;

if (hook) {
  const payload = readStdin();
  // Claude is already continuing because of this hook; don't loop forever.
  if (payload?.stop_hook_active) process.exit(0);
}

const base = explicitBase ?? mergeBase();

if (base == null) {
  if (!hook) console.log('No main branch to compare against; skipping.');
  process.exit(0);
}

const changed = changedFiles(base);
const packages = publishedPackages();
const changesets = readChangesets(changed);
const docsChanged = changed.filter(
  (file) => file.startsWith('documentation/') && file.endsWith('.md'),
);

const problems: string[] = [];

for (const pkg of packages) {
  const touched = changed.filter((file) => file.startsWith(`${pkg.dir}/`));
  const sourceFiles = touched.filter(
    (file) =>
      file.startsWith(`${pkg.dir}/source/`) &&
      /\.(m?[jt]sx?)$/.test(file) &&
      !isTest(file),
  );
  const manifestChanged = touched.includes(`${pkg.dir}/package.json`);

  if (sourceFiles.length === 0 && !manifestChanged) continue;

  const changeset = changesets.filter((changeset) =>
    changeset.packages.has(pkg.name),
  );

  if (changeset.length === 0) {
    problems.push(
      `${pkg.name}: ${describe(sourceFiles, manifestChanged)} changed, but no changeset names it. Run \`pnpm changeset\` (or add a .changeset/*.md file) describing the change for the CHANGELOG.`,
    );
  }

  let surfaceChanged =
    manifestChanged && exportsChanged(base, `${pkg.dir}/package.json`);

  for (const file of sourceFiles) {
    const {added, removed} = exportDiff(base, file);
    if (added.length > 0 || removed.length > 0) surfaceChanged = true;

    const current = readLines(file);
    for (const {line, name} of added) {
      if (!hasJSDoc(current, line)) {
        problems.push(
          `${file}:${line + 1}: new export \`${name}\` has no JSDoc. Add a /** … */ comment describing what it does and how to use it.`,
        );
      }
    }
  }

  if (surfaceChanged) {
    const readmeChanged = touched.includes(`${pkg.dir}/README.md`);
    const optedOut = changeset.some((changeset) => changeset.noDocs);

    if (!readmeChanged && docsChanged.length === 0 && !optedOut) {
      problems.push(
        `${pkg.name}: its public API changed, but neither ${pkg.dir}/README.md nor any documentation/*.md page did. Update the docs that describe it, or add \`<!-- no-docs: <reason> -->\` to the changeset if none are needed.`,
      );
    }
  }
}

if (problems.length === 0) {
  if (!hook) console.log('Code, JSDoc, docs, and changesets are in sync.');
} else {
  console.error(
    [
      `Code, JSDoc, docs, and changesets are out of sync (compared with ${base.slice(0, 8)}):`,
      '',
      ...problems.map((problem) => `  • ${problem}`),
      '',
      'See “Keeping code, docs, and changesets together” in AGENTS.md.',
    ].join('\n'),
  );
  // Exit code 2 tells Claude Code to show the report to the agent and keep
  // going. Set the code rather than calling `process.exit()`, which can cut
  // off output written to a pipe.
  process.exitCode = hook ? 2 : 1;
}

// #region Helpers

function git(args: string[]) {
  return execFileSync('git', args, {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    maxBuffer: 64 * 1024 * 1024,
  });
}

function tryGit(args: string[]) {
  try {
    return git(args);
  } catch {
    return null;
  }
}

function mergeBase() {
  for (const ref of ['origin/main', 'main']) {
    const result = tryGit(['merge-base', 'HEAD', ref])?.trim();
    if (result) return result;
  }
  return null;
}

function changedFiles(base: string) {
  const tracked = git(['diff', '--name-only', base]).split('\n');
  const untracked = git(['ls-files', '--others', '--exclude-standard']).split(
    '\n',
  );
  return [...new Set([...tracked, ...untracked])].filter(
    (file) => file && fs.existsSync(path.join(ROOT, file)),
  );
}

function publishedPackages() {
  const packages: {name: string; dir: string}[] = [];

  for (const parent of ['packages', 'integrations']) {
    for (const entry of fs.readdirSync(path.join(ROOT, parent))) {
      const manifest = path.join(ROOT, parent, entry, 'package.json');
      if (!fs.existsSync(manifest)) continue;
      const json = JSON.parse(fs.readFileSync(manifest, 'utf8'));
      if (json.private) continue;
      packages.push({name: json.name, dir: `${parent}/${entry}`});
    }
  }

  return packages;
}

/**
 * Changesets on the branch. Pending changesets from `main` count too — they
 * haven't been released yet — but only new ones can opt out of docs.
 */
function readChangesets(changed: string[]) {
  const directory = path.join(ROOT, '.changeset');
  if (!fs.existsSync(directory)) return [];

  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith('.md') && file !== 'README.md')
    .map((file) => {
      const content = fs.readFileSync(path.join(directory, file), 'utf8');
      const frontmatter = /^---\n([\s\S]*?)\n---/.exec(content)?.[1] ?? '';
      const packages = new Set(
        [...frontmatter.matchAll(/^\s*['"]?([^'":\s]+)['"]?\s*:/gm)].map(
          (match) => match[1]!,
        ),
      );
      return {
        file,
        packages,
        noDocs:
          changed.includes(`.changeset/${file}`) &&
          /<!--\s*no-docs:/.test(content),
      };
    });
}

/** Declarations exported from a file that weren't there at `base`, and vice versa. */
function exportDiff(base: string, file: string) {
  const current = readLines(file);
  const previous = tryGit(['show', `${base}:${file}`])?.split('\n') ?? [];

  const before = new Set(exportNames(previous).map(({name}) => name));
  const now = exportNames(current);
  const nowNames = new Set(now.map(({name}) => name));

  return {
    added: now.filter(({name}) => !before.has(name)),
    removed: [...before].filter((name) => !nowNames.has(name)),
  };
}

function exportNames(lines: string[]) {
  const exports: {line: number; name: string}[] = [];
  lines.forEach((text, line) => {
    const match = EXPORT.exec(text);
    if (match) exports.push({line, name: match[2]!});
  });
  return exports;
}

/** Whether the declaration on `line` has a JSDoc block right above it. */
function hasJSDoc(lines: string[], line: number) {
  let index = line - 1;
  // Decorators and overload signatures can sit between the comment and the
  // declaration.
  while (
    index >= 0 &&
    (/^\s*@/.test(lines[index]!) || EXPORT.test(lines[index]!))
  ) {
    index -= 1;
  }
  return index >= 0 && /\*\/\s*$/.test(lines[index]!);
}

function exportsChanged(base: string, manifest: string) {
  const previous = tryGit(['show', `${base}:${manifest}`]);
  if (previous == null) return true;
  const current = fs.readFileSync(path.join(ROOT, manifest), 'utf8');
  return (
    JSON.stringify(JSON.parse(previous).exports ?? null) !==
    JSON.stringify(JSON.parse(current).exports ?? null)
  );
}

function readLines(file: string) {
  return fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
}

function isTest(file: string) {
  return /\.test\.|\/tests?\/|\/__tests__\//.test(file);
}

function describe(sourceFiles: string[], manifestChanged: boolean) {
  const parts = [];
  if (sourceFiles.length > 0) {
    parts.push(
      `${sourceFiles.length} source file${sourceFiles.length === 1 ? '' : 's'}`,
    );
  }
  if (manifestChanged) parts.push('package.json');
  return parts.join(' and ');
}

function readStdin() {
  try {
    const input = fs.readFileSync(0, 'utf8');
    return input ? JSON.parse(input) : null;
  } catch {
    return null;
  }
}

// #endregion
