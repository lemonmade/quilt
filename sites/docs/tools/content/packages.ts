/**
 * Package reference data: everything the `/packages` pages show, read from
 * each published package's `package.json`, README, and CHANGELOG.
 */

import * as fs from 'node:fs';
import * as path from 'node:path';

import {plainText} from './markdown.ts';
import {REPO_ROOT} from './source.ts';

export type Stability = 'stable' | 'pre-1.0' | 'prerelease' | 'compat';

export type PackageCategory =
  | 'framework'
  | 'preact'
  | 'runtime'
  | 'build'
  | 'integration';

export const CATEGORIES: {id: PackageCategory; title: string; blurb: string}[] =
  [
    {
      id: 'framework',
      title: 'The framework',
      blurb: 'Start here — the batteries-included entry points.',
    },
    {
      id: 'preact',
      title: 'Preact & components',
      blurb: 'Hooks and components for routing, data, HTML, and more.',
    },
    {
      id: 'runtime',
      title: 'Runtime utilities',
      blurb: 'Small, framework-agnostic building blocks.',
    },
    {
      id: 'build',
      title: 'Build & tooling',
      blurb: 'Vite, Rollup, TypeScript, and friends — configured for you.',
    },
    {
      id: 'integration',
      title: 'Integrations',
      blurb: 'Glue for platforms and popular libraries.',
    },
  ];

/**
 * Which group each package is listed under on `/packages`. Everything else
 * about a package — its summary, docs, and release notes — comes from its
 * README, `package.json`, and CHANGELOG. A package missing from this list
 * still gets a page; it lands under "Runtime utilities".
 */
const PACKAGE_CATEGORIES: Record<string, PackageCategory> = {
  quilt: 'framework',
  create: 'framework',
  'preact-async': 'preact',
  'preact-browser': 'preact',
  'preact-context': 'preact',
  'preact-email': 'preact',
  'preact-graphql': 'preact',
  'preact-localize': 'preact',
  'preact-performance': 'preact',
  'preact-router': 'preact',
  'preact-signals': 'preact',
  'preact-testing': 'preact',
  'preact-workers': 'preact',
  react: 'preact',
  'react-dom': 'preact',
  'react-testing': 'preact',
  assets: 'runtime',
  async: 'runtime',
  browser: 'runtime',
  events: 'runtime',
  graphql: 'runtime',
  hono: 'runtime',
  http: 'runtime',
  localize: 'runtime',
  performance: 'runtime',
  routing: 'runtime',
  signals: 'runtime',
  threads: 'runtime',
  workers: 'runtime',
  'useful-types': 'runtime',
  vite: 'build',
  rollup: 'build',
  babel: 'build',
  typescript: 'build',
  prettier: 'build',
  'cli-kit': 'build',
  'graphql-tools': 'build',
  cloudflare: 'integration',
  deno: 'integration',
  htmx: 'integration',
  'react-query': 'integration',
  trpc: 'integration',
};

export interface PackageRelease {
  version: string;
  date?: string;
  /** Markdown for this release's notes. */
  notes: string;
}

export interface PackageSource {
  /** Short name — the URL segment, e.g. `preact-router`. */
  slug: string;
  name: string;
  version: string;
  description: string;
  stability: Stability;
  category: PackageCategory;
  directory: string;
  entries: string[];
  peerDependencies: string[];
  quiltDependencies: string[];
  readme: string | null;
  releases: PackageRelease[];
}

export function readPackages(dates: Map<string, string>): PackageSource[] {
  const packages: PackageSource[] = [];

  for (const parent of ['packages', 'integrations']) {
    const root = path.join(REPO_ROOT, parent);

    for (const entry of fs.readdirSync(root, {withFileTypes: true})) {
      if (!entry.isDirectory()) continue;

      const directory = path.join(root, entry.name);
      const manifestPath = path.join(directory, 'package.json');
      if (!fs.existsSync(manifestPath)) continue;

      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (manifest.private) continue;

      const slug = String(manifest.name).replace(/^@quilted\//, '');
      const readme = readOptional(path.join(directory, 'README.md'));
      const changelog = readOptional(path.join(directory, 'CHANGELOG.md'));
      // A heading alone is a placeholder, not a README.
      const hasReadme = readme != null && readme.trim().split('\n').length > 3;

      const dependencies = {
        ...manifest.dependencies,
        ...manifest.peerDependencies,
      };

      packages.push({
        slug,
        name: manifest.name,
        version: manifest.version,
        description:
          (hasReadme ? readmeSummary(readme!) : '') ||
          manifest.description ||
          '',
        stability: stabilityFor(slug, manifest.version),
        category: PACKAGE_CATEGORIES[slug] ?? 'runtime',
        directory: `${parent}/${entry.name}`,
        entries: Object.keys(manifest.exports ?? {'.': null}).filter(
          (key) => key !== './package.json' && !key.includes('*'),
        ),
        peerDependencies: Object.keys(manifest.peerDependencies ?? {}),
        quiltDependencies: Object.keys(dependencies)
          .filter((name) => name.startsWith('@quilted/'))
          .sort(),
        readme: hasReadme ? readme : null,
        releases: changelog
          ? parseChangelog(changelog, manifest.name, dates)
          : [],
      });
    }
  }

  return packages.sort((a, b) => a.slug.localeCompare(b.slug));
}

function stabilityFor(slug: string, version: string): Stability {
  // These track React's version numbers, not their own API's maturity.
  if (slug === 'react' || slug === 'react-dom') return 'compat';
  if (version.includes('-')) return 'prerelease';
  return Number(version.split('.')[0]) >= 1 ? 'stable' : 'pre-1.0';
}

function parseChangelog(
  changelog: string,
  name: string,
  dates: Map<string, string>,
): PackageRelease[] {
  const releases: PackageRelease[] = [];
  const parts = changelog.split(/^## /m).slice(1);

  for (const part of parts) {
    const newline = part.indexOf('\n');
    const version = part.slice(0, newline).trim();
    if (!/^\d+\.\d+\.\d+/.test(version)) continue;

    releases.push({
      version,
      date: dates.get(`${name}@${version}`),
      notes: part
        .slice(newline + 1)
        // Changesets' `### Patch Changes` → a smaller heading in our layout.
        .replace(/^### /gm, '#### ')
        // `@changesets/changelog-github` credits the author inline
        // (“… Thanks [@someone](…)! - The change”). The PR and commit links
        // already say who and where; keep the line about the change.
        .replace(/ Thanks \[@[^\]]+\]\([^)]*\)! - /g, ' ')
        .trim(),
    });
  }

  return releases;
}

/**
 * The README's summary: the paragraph right after its `# title` (badges and
 * HTML comments may sit in between). A README that opens with anything else —
 * a code block, a heading — has no summary, and `pnpm docs.check` says so.
 */
export function readmeSummary(readme: string) {
  const block = readmeBlocks(readme).find(
    (block) => !/^(<|!\[|\[!\[)/.test(block),
  );
  if (block == null || /^(#|```|>|\||[-*+] |\d+\. )/.test(block)) return '';
  return plainText(block);
}

/**
 * The README as the package page shows it: without its title and summary
 * (the page header shows both) or its "Installation" section (the page has
 * install tabs).
 */
export function readmeBody(readme: string) {
  const summary = readmeSummary(readme);
  let body = readme.replace(/<!--[\s\S]*?-->/g, '').replace(/^# .*\n/m, '');

  if (summary) {
    const firstParagraph = readmeBlocks(readme).find(
      (block) => plainText(block) === summary,
    );
    if (firstParagraph) body = body.replace(firstParagraph, '');
  }

  return body.replace(/^## Installation\s*\n[\s\S]*?(?=^## |(?![\s\S]))/m, '');
}

/** Top-level blocks after the title, keeping fenced code blocks whole. */
function readmeBlocks(readme: string) {
  const text = readme.replace(/<!--[\s\S]*?-->/g, '').replace(/^# .*\n/m, '');
  const blocks: string[] = [];
  let current: string[] = [];
  let fenced = false;

  for (const line of text.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    if (!fenced && line.trim() === '') {
      if (current.length > 0) blocks.push(current.join('\n').trim());
      current = [];
    } else {
      current.push(line);
    }
  }
  if (current.length > 0) blocks.push(current.join('\n').trim());

  return blocks;
}

function readOptional(file: string) {
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}
