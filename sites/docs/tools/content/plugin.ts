/**
 * Serves the docs content to the app as virtual modules.
 *
 * - `quilt-docs:manifest` — small and eagerly imported: versions, sidebars,
 *   page titles, and package summaries. Enough to render any page's chrome.
 * - `quilt-docs:loaders` — one dynamic `import()` per page, so each page's
 *   HTML is its own chunk and a client-side navigation fetches only that page.
 * - `quilt-docs:doc/<version>/<slug>`, `quilt-docs:package/<slug>`,
 *   `quilt-docs:changelog/<slug>`, `quilt-docs:search` — the chunks themselves.
 */

import * as path from 'node:path';
import type {Plugin, ViteDevServer} from 'vite';

import {
  GITHUB_REPO,
  REPO_ROOT,
  docsVersions,
  readDocumentation,
  tagDates,
  type DocsVersionSource,
} from './source.ts';
import {
  createLinkResolver,
  docSlug,
  plainText,
  renderMarkdown,
  type RenderedMarkdown,
} from './markdown.ts';
import {
  INDEX_FILE,
  parseNavigation,
  type NavigationSource,
} from './navigation.ts';
import {
  CATEGORIES,
  readPackages,
  readmeBody,
  readmeSummary,
  type PackageSource,
} from './packages.ts';
import {SNIPPETS} from './snippets.ts';

const PREFIX = 'quilt-docs:';

/** How many docs pages a package page links to under “In the docs”. */
const MENTION_LIMIT = 8;
const RESOLVED_PREFIX = '\0quilt-docs:';

interface BuiltDoc extends RenderedMarkdown {
  slug: string;
  sourcePath: string;
  raw: string;
}

interface BuiltVersion {
  source: DocsVersionSource;
  docs: Map<string, BuiltDoc>;
  /** The title and lede of the docs index, from `documentation/README.md`. */
  index: {title: string; description: string};
  navigation: {
    title: string;
    block: string;
    items: {slug: string; title: string}[];
  }[];
}

export interface BuiltContent {
  versions: BuiltVersion[];
  packages: PackageSource[];
  /**
   * Problems with the latest docs that the site papers over — a link to a page
   * that doesn't exist renders as plain text, an unlisted page lands in "More".
   * `pnpm docs.check` fails on any of them.
   */
  problems: string[];
}

export function docsContent(): Plugin {
  let contentPromise: Promise<BuiltContent> | undefined;
  let server: ViteDevServer | undefined;
  // Rendering is identical across the worker and client environments, so the
  // per-module results are cached here and shared by both.
  const moduleCache = new Map<string, Promise<string>>();

  function content() {
    contentPromise ??= buildContent();
    return contentPromise;
  }

  function cached(id: string, build: () => Promise<string>) {
    let result = moduleCache.get(id);
    if (result == null) {
      result = build();
      moduleCache.set(id, result);
    }
    return result;
  }

  return {
    name: 'quilt-docs/content',
    enforce: 'pre',

    configureServer(devServer) {
      server = devServer;

      const watched = [
        path.join(REPO_ROOT, 'documentation'),
        path.join(REPO_ROOT, 'packages'),
        path.join(REPO_ROOT, 'integrations'),
      ];

      const onChange = (file: string) => {
        if (!watched.some((directory) => file.startsWith(directory))) return;
        if (!/\.md$|package\.json$/.test(file)) return;
        if (file.includes('node_modules')) return;

        contentPromise = undefined;
        moduleCache.clear();

        for (const environment of Object.values(server!.environments)) {
          for (const module of environment.moduleGraph.idToModuleMap.values()) {
            if (module.id?.startsWith(RESOLVED_PREFIX)) {
              environment.moduleGraph.invalidateModule(module);
            }
          }
        }

        server!.ws.send({type: 'full-reload'});
      };

      devServer.watcher.add(path.join(REPO_ROOT, 'documentation'));
      devServer.watcher.on('change', onChange);
      devServer.watcher.on('add', onChange);
      devServer.watcher.on('unlink', onChange);
    },

    resolveId(id) {
      if (id.startsWith(PREFIX)) return `\0${id}`;
      return null;
    },

    async load(id) {
      if (!id.startsWith(RESOLVED_PREFIX)) return null;

      const request = id.slice(RESOLVED_PREFIX.length);

      return cached(request, async () => {
        const built = await content();

        if (request === 'manifest') return manifestModule(built);
        if (request === 'loaders') return loadersModule(built);
        if (request === 'search') return searchModule(built);
        if (request === 'snippets') return snippetsModule();

        if (request.startsWith('doc/')) {
          const [, versionId, ...slugParts] = request.split('/');
          const slug = slugParts.join('/');
          const version = built.versions.find(
            (version) => version.source.id === versionId,
          );
          const doc = version?.docs.get(slug);
          if (version == null || doc == null) {
            throw new Error(`Unknown docs page: ${request}`);
          }
          return docModule(version.source, doc);
        }

        if (request.startsWith('package/')) {
          return packageModule(built, request.slice('package/'.length));
        }

        if (request.startsWith('changelog/')) {
          return changelogModule(built, request.slice('changelog/'.length));
        }

        throw new Error(`Unknown docs module: ${request}`);
      });
    },
  };
}

export async function buildContent(): Promise<BuiltContent> {
  const problems: string[] = [];
  const packages = readPackages(tagDates());
  const packageSlugs = new Set(packages.map((pkg) => pkg.slug));

  for (const pkg of packages) {
    if (pkg.readme == null) {
      problems.push(
        `${pkg.directory}/README.md: missing or empty — every published package needs a README; its first paragraph is the package's summary`,
      );
    } else if (readmeSummary(pkg.readme) === '') {
      problems.push(
        `${pkg.directory}/README.md: needs a one- or two-sentence summary paragraph right after the title — it's the package's description on the site`,
      );
    }
  }

  const [latest, ...archived] = docsVersions();
  const latestBuilt = await buildVersion(latest!, {
    hasPackage: (slug) => packageSlugs.has(slug),
    problems,
  });
  const archivedBuilt = await Promise.all(
    archived.map((version) =>
      buildVersion(version, {
        hasPackage: (slug) => packageSlugs.has(slug),
        // Older versions predate the README table of contents; they borrow
        // the latest order for whatever pages they have.
        fallbackNavigation: latestBuilt.navigationSource,
      }),
    ),
  );

  for (const pkg of packages) {
    if (pkg.readme == null) continue;
    const resolve = packageLinkResolver(
      latestBuilt,
      packageSlugs,
      pkg,
      problems,
    );
    const prose = pkg.readme.replace(/^```[\s\S]*?^```/gm, '');
    for (const match of prose.matchAll(/\]\(([^)\s]+)[^)]*\)/g)) {
      resolve(match[1]!);
    }
  }

  return {versions: [latestBuilt, ...archivedBuilt], packages, problems};
}

function docsBase(version: DocsVersionSource) {
  return version.latest ? '/docs' : `/docs/${version.id}`;
}

function githubBlob(version: DocsVersionSource, repoPath: string) {
  const ref = version.ref ? encodeURIComponent(version.ref) : 'main';
  return `${GITHUB_REPO}/blob/${ref}/${repoPath}`;
}

async function buildVersion(
  source: DocsVersionSource,
  {
    hasPackage,
    fallbackNavigation,
    problems,
  }: {
    hasPackage(slug: string): boolean;
    fallbackNavigation?: NavigationSource;
    /** Collect problems for this version; omitted for frozen versions. */
    problems?: string[];
  },
): Promise<BuiltVersion & {navigationSource: NavigationSource}> {
  const allFiles = readDocumentation(source);

  for (const file of allFiles) {
    if (problems && file.content.trim().length === 0) {
      problems.push(`${file.path}: empty — write it, or delete it`);
    }
  }

  const files = allFiles.filter(
    // Empty placeholder files are planned pages, not pages.
    (file) => file.content.trim().length > 0,
  );

  const indexFile = files.find((file) => file.path === INDEX_FILE);
  const ownNavigation = indexFile ? parseNavigation(indexFile.content) : null;
  const navigationSource =
    ownNavigation && ownNavigation.sections.length > 0
      ? ownNavigation
      : (fallbackNavigation ?? {title: '', description: '', sections: []});

  if (problems && ownNavigation == null) {
    problems.push(`${INDEX_FILE}: missing — it is the docs table of contents`);
  }

  const slugs = new Map<string, (typeof files)[number]>();
  for (const file of files) {
    const slug = docSlug(file.path);
    if (slug) slugs.set(slug, file);
  }

  const docs = new Map<string, BuiltDoc>();

  await Promise.all(
    [...slugs].map(async ([slug, file]) => {
      const rendered = await renderMarkdown(file.content, {
        resolveLink: createLinkResolver({
          file: file.path,
          docsBase: docsBase(source),
          hasDoc: (target) => target === '' || slugs.has(target),
          hasPackage,
          githubBlob: (repoPath) => githubBlob(source, repoPath),
          onBrokenLink: problems
            ? (href, reason) =>
                problems.push(`${file.path}: ${reason} (${href})`)
            : undefined,
        }),
      });

      docs.set(slug, {
        ...rendered,
        title: rendered.title || titleFromSlug(slug),
        slug,
        sourcePath: file.path,
        raw: file.content,
      });
    }),
  );

  if (problems) {
    for (const section of navigationSource.sections) {
      for (const page of section.pages) {
        if (!docs.has(page.slug)) {
          problems.push(
            `${INDEX_FILE}: lists “${page.title}”, but documentation/${page.slug} doesn't exist`,
          );
        }
      }
    }
  }

  const navigation = navigationFor(docs, navigationSource, (slug) => {
    problems?.push(
      `${docs.get(slug)!.sourcePath}: not listed in ${INDEX_FILE}, so it's filed under “More” in the sidebar`,
    );
  });

  return {
    source,
    docs,
    index: {
      title: navigationSource.title || 'Documentation',
      description: navigationSource.description,
    },
    navigation,
    navigationSource,
  };
}

function navigationFor(
  docs: Map<string, BuiltDoc>,
  source: NavigationSource,
  onUnlisted: (slug: string) => void,
) {
  const placed = new Set<string>();

  const sections = source.sections.map((section) => {
    const items = section.pages
      .filter((page) => docs.has(page.slug) && !placed.has(page.slug))
      .map((page) => {
        placed.add(page.slug);
        return page;
      });
    return {title: section.title, block: section.block, items};
  });

  const more = [...docs.keys()]
    .sort()
    .filter((slug) => !placed.has(slug))
    .map((slug) => {
      onUnlisted(slug);
      return {slug, title: navTitle(docs.get(slug)!), depth: 0};
    });

  if (more.length > 0) {
    sections.push({title: 'More', block: 'nine-patch', items: more});
  }

  return sections.filter((section) => section.items.length > 0);
}

/** Sidebar titles drop the "Using …" style lead-ins the page headings use. */
function navTitle(doc: BuiltDoc) {
  const title = doc.title
    .replace(/^Using\s+/i, '')
    .replace(/^Quilt\s+(?=\w)/, '')
    .replace(
      /\s+(?:with|in|for)\s+(?:a\s+)?Quilt(?:\s+(?:apps?|projects?))?$/i,
      '',
    );
  const shortened = title.replace(/^Interacting with (?:the )?/i, '');

  // Only re-capitalize what we cut into; `tRPC` and `htmx` keep their case.
  return shortened === title
    ? title
    : shortened.charAt(0).toUpperCase() + shortened.slice(1);
}

function titleFromSlug(slug: string) {
  const last = slug.split('/').pop() ?? slug;
  return last.replace(/-/g, ' ').replace(/^\w/, (char) => char.toUpperCase());
}

// #region Modules

function manifestModule(built: BuiltContent) {
  const versions = built.versions.map(({source, docs, index}) => ({
    id: source.id,
    index,
    label: source.label,
    latest: source.latest,
    ref: source.ref,
    base: docsBase(source),
    pageCount: docs.size,
  }));

  const navigation = Object.fromEntries(
    built.versions.map((version) => [version.source.id, version.navigation]),
  );

  const pages = Object.fromEntries(
    built.versions.map((version) => [
      version.source.id,
      Object.fromEntries(
        [...version.docs.values()].map((doc) => [
          doc.slug,
          {
            title: doc.title,
            // Descriptions only show on the latest version's index and the
            // home page; older versions don't need them in the main bundle.
            description: version.source.latest
              ? truncate(doc.description, 200)
              : '',
          },
        ]),
      ),
    ]),
  );

  const packages = built.packages.map((pkg) => ({
    slug: pkg.slug,
    name: pkg.name,
    version: pkg.version,
    description: pkg.description,
    stability: pkg.stability,
    category: pkg.category,
    directory: pkg.directory,
    entries: pkg.entries,
    peerDependencies: pkg.peerDependencies,
    quiltDependencies: pkg.quiltDependencies,
    releaseCount: pkg.releases.length,
    lastReleased: pkg.releases[0]?.date ?? null,
  }));

  return [
    `export const GITHUB = ${JSON.stringify(GITHUB_REPO)};`,
    `export const VERSIONS = ${JSON.stringify(versions)};`,
    `export const NAVIGATION = ${JSON.stringify(navigation)};`,
    `export const PAGES = ${JSON.stringify(pages)};`,
    `export const PACKAGES = ${JSON.stringify(packages)};`,
    `export const CATEGORIES = ${JSON.stringify(CATEGORIES)};`,
  ].join('\n');
}

function loadersModule(built: BuiltContent) {
  const docEntries = built.versions.flatMap((version) =>
    [...version.docs.keys()].map((slug) => {
      const key = `${version.source.id}/${slug}`;
      return `  ${JSON.stringify(key)}: () => import(${JSON.stringify(`${PREFIX}doc/${key}`)}),`;
    }),
  );

  const packageEntries = built.packages.map(
    (pkg) =>
      `  ${JSON.stringify(pkg.slug)}: () => import(${JSON.stringify(`${PREFIX}package/${pkg.slug}`)}),`,
  );

  const changelogEntries = built.packages
    .filter((pkg) => pkg.releases.length > 0)
    .map(
      (pkg) =>
        `  ${JSON.stringify(pkg.slug)}: () => import(${JSON.stringify(`${PREFIX}changelog/${pkg.slug}`)}),`,
    );

  return `
const DOCS = {
${docEntries.join('\n')}
};

const PACKAGES = {
${packageEntries.join('\n')}
};

const CHANGELOGS = {
${changelogEntries.join('\n')}
};

export function docLoader(version, slug) {
  return DOCS[version + '/' + slug];
}

export function packageLoader(slug) {
  return PACKAGES[slug];
}

export function changelogLoader(slug) {
  return CHANGELOGS[slug];
}

export function searchLoader() {
  return import(${JSON.stringify(`${PREFIX}search`)});
}
`;
}

async function snippetsModule() {
  const snippets = await Promise.all(
    SNIPPETS.map(async (snippet) => ({
      file: snippet.file,
      html: (
        await renderMarkdown(
          `\`\`\`${snippet.language} title="${snippet.file}"\n${snippet.code}\n\`\`\``,
          {resolveLink: (href) => href},
        )
      ).html,
    })),
  );

  return `export default ${JSON.stringify(snippets)};`;
}

function docModule(version: DocsVersionSource, doc: BuiltDoc) {
  const ref = version.ref ? encodeURIComponent(version.ref) : 'main';
  const editUrl = version.latest
    ? `${GITHUB_REPO}/edit/main/${doc.sourcePath}`
    : `${GITHUB_REPO}/blob/${ref}/${doc.sourcePath}`;

  return `export default ${JSON.stringify({
    slug: doc.slug,
    title: doc.title,
    description: doc.description,
    html: doc.html,
    toc: doc.toc,
    sourcePath: doc.sourcePath,
    editUrl,
  })};`;
}

async function packageModule(built: BuiltContent, slug: string) {
  const pkg = built.packages.find((pkg) => pkg.slug === slug);
  if (pkg == null) throw new Error(`Unknown package: ${slug}`);

  const resolveLink = packageLinkResolver(
    built.versions[0]!,
    new Set(built.packages.map((pkg) => pkg.slug)),
    pkg,
  );

  const readme = pkg.readme
    ? await renderMarkdown(readmeBody(pkg.readme), {resolveLink})
    : null;

  const recentReleases = await Promise.all(
    pkg.releases.slice(0, 3).map(async (release) => ({
      version: release.version,
      date: release.date ?? null,
      html: (await renderMarkdown(release.notes, {resolveLink})).html,
    })),
  );

  const latest = built.versions.find((version) => version.source.latest)!;
  const mention = new RegExp(
    `@quilted/${escapeRegExp(slug)}(?![\\w-])|/packages/${escapeRegExp(slug)}(?![\\w-])`,
    'g',
  );
  // The pages that lean on the package most come first; a package everything
  // uses (like `@quilted/quilt`) would otherwise list half the docs.
  const mentions = [...latest.docs.values()]
    .map((doc) => ({doc, count: doc.raw.match(mention)?.length ?? 0}))
    .filter(({count}) => count > 0)
    .sort(
      (a, b) => b.count - a.count || a.doc.title.localeCompare(b.doc.title),
    );
  const titleCounts = new Map<string, number>();
  for (const {doc} of mentions) {
    titleCounts.set(doc.title, (titleCounts.get(doc.title) ?? 0) + 1);
  }
  const mentionedIn = mentions.slice(0, MENTION_LIMIT).map(({doc}) => ({
    slug: doc.slug,
    // Two pages can share a title (“GraphQL” is a feature and a guide).
    title:
      titleCounts.get(doc.title)! > 1
        ? `${doc.title} (${doc.slug.split('/')[0]!.replace(/-/g, ' ')})`
        : doc.title,
  }));

  return `export default ${JSON.stringify({
    readme: readme ? {html: readme.html, toc: readme.toc} : null,
    recentReleases,
    mentionedIn,
    mentionedInTotal: mentions.length,
  })};`;
}

async function changelogModule(built: BuiltContent, slug: string) {
  const pkg = built.packages.find((pkg) => pkg.slug === slug);
  if (pkg == null) throw new Error(`Unknown package: ${slug}`);

  const resolveLink = packageLinkResolver(
    built.versions[0]!,
    new Set(built.packages.map((pkg) => pkg.slug)),
    pkg,
  );

  const releases = await Promise.all(
    pkg.releases.map(async (release, index) => {
      const next = pkg.releases[index + 1];
      return {
        version: release.version,
        date: release.date ?? null,
        bump: next ? bumpKind(next.version, release.version) : 'initial',
        html: (await renderMarkdown(release.notes, {resolveLink})).html,
      };
    }),
  );

  return `export default ${JSON.stringify({releases})};`;
}

function searchModule(built: BuiltContent) {
  const latest = built.versions.find((version) => version.source.latest)!;
  const entries: {
    title: string;
    heading?: string;
    url: string;
    text: string;
    kind: 'doc' | 'section' | 'package';
  }[] = [];

  for (const doc of latest.docs.values()) {
    const url = `/docs/${doc.slug}`;
    for (const section of doc.sections) {
      const isPage = section.id == null;
      entries.push({
        title: doc.title,
        heading: isPage ? undefined : section.heading,
        url: isPage ? url : `${url}#${section.id}`,
        text: (isPage ? doc.description || section.text : section.text).slice(
          0,
          180,
        ),
        kind: isPage ? 'doc' : 'section',
      });
    }
  }

  for (const pkg of built.packages) {
    entries.push({
      title: pkg.name,
      url: `/packages/${pkg.slug}`,
      text: plainText(pkg.description),
      kind: 'package',
    });
  }

  return `export default ${JSON.stringify(entries)};`;
}

// #endregion

function packageLinkResolver(
  latest: BuiltVersion,
  packageSlugs: Set<string>,
  pkg: PackageSource,
  problems?: string[],
) {
  return createLinkResolver({
    file: `${pkg.directory}/README.md`,
    docsBase: '/docs',
    hasDoc: (slug) => slug === '' || latest.docs.has(slug),
    hasPackage: (slug) => packageSlugs.has(slug),
    githubBlob: (repoPath) => githubBlob(latest.source, repoPath),
    onBrokenLink: problems
      ? (href, reason) =>
          problems.push(`${pkg.directory}/README.md: ${reason} (${href})`)
      : undefined,
  });
}

function bumpKind(previous: string, current: string) {
  const [pMajor, pMinor] = previous.split('.').map(Number);
  const [cMajor, cMinor] = current.split('.').map(Number);
  if (cMajor !== pMajor) return 'major';
  if (cMinor !== pMinor) return 'minor';
  return 'patch';
}

function truncate(text: string, length: number) {
  if (text.length <= length) return text;
  return `${text.slice(0, text.lastIndexOf(' ', length))}…`;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
