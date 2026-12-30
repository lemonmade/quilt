/**
 * Markdown → HTML, at build time.
 *
 * Everything expensive happens here, once: syntax highlighting with Shiki,
 * heading anchors, GitHub-style alerts, and rewriting the repo-relative links
 * the docs are written with (so they work on GitHub) into the site's routes.
 * The browser receives finished HTML and never loads a Markdown parser or a
 * grammar.
 */

import * as path from 'node:path/posix';
import {Marked, type Tokens} from 'marked';
import {createHighlighter, type Highlighter} from 'shiki';

export interface TocEntry {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface RenderedMarkdown {
  title: string;
  description: string;
  html: string;
  toc: TocEntry[];
  /** Plain-text sections for the search index, one per heading. */
  sections: {id: string | null; heading: string; text: string}[];
}

export interface LinkResolver {
  /**
   * Resolves an href written in the Markdown. Return `null` to drop the link
   * and keep its text (used for links to pages that don't exist).
   */
  (href: string): string | null;
}

const LANGUAGES = [
  'ts',
  'tsx',
  'js',
  'jsx',
  'json',
  'jsonc',
  'bash',
  'shell',
  'html',
  'css',
  'yaml',
  'toml',
  'graphql',
  'diff',
  'markdown',
  'dockerfile',
  'ini',
] as const;

const LANGUAGE_ALIASES: Record<string, string> = {
  typescript: 'ts',
  javascript: 'js',
  sh: 'bash',
  zsh: 'bash',
  console: 'bash',
  jsonc: 'jsonc',
  json5: 'jsonc',
  yml: 'yaml',
  gql: 'graphql',
  md: 'markdown',
  mjs: 'js',
  cjs: 'js',
  mts: 'ts',
  env: 'ini',
};

let highlighterPromise: Promise<Highlighter> | undefined;

function highlighter() {
  highlighterPromise ??= createHighlighter({
    themes: ['rose-pine-dawn', 'rose-pine-moon'],
    langs: [...LANGUAGES],
  });
  return highlighterPromise;
}

const ALERTS: Record<string, string> = {
  NOTE: 'Note',
  TIP: 'Tip',
  IMPORTANT: 'Important',
  WARNING: 'Warning',
  CAUTION: 'Caution',
};

export async function renderMarkdown(
  source: string,
  {resolveLink}: {resolveLink: LinkResolver},
): Promise<RenderedMarkdown> {
  const shiki = await highlighter();
  const toc: TocEntry[] = [];
  const sections: RenderedMarkdown['sections'] = [];
  const usedIds = new Map<string, number>();

  let title = '';
  let description = '';
  const headingIds: string[] = [];

  const marked = new Marked({gfm: true});
  const tokens = marked.lexer(stripFrontmatter(source));

  // The first `# Heading` is the page title (rendered by the page chrome, not
  // the article) and the first paragraph after it is the description.
  const titleIndex = tokens.findIndex(
    (token) => token.type === 'heading' && token.depth === 1,
  );
  if (titleIndex !== -1) {
    title = plainText((tokens[titleIndex] as Tokens.Heading).text);
    tokens.splice(titleIndex, 1);

    const firstParagraph = tokens
      .slice(titleIndex)
      .find((token) => token.type !== 'space');
    if (firstParagraph?.type === 'paragraph') {
      description = plainText(firstParagraph.text);
    }
  }

  function uniqueId(text: string) {
    const base = slugify(text) || 'section';
    const count = usedIds.get(base) ?? 0;
    usedIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  }

  marked.use({
    renderer: {
      heading(this: any, token: Tokens.Heading) {
        const inner = this.parser.parseInline(token.tokens);
        const text = plainText(token.text);
        const id = uniqueId(text);
        headingIds.push(id);

        if (token.depth === 2 || token.depth === 3) {
          toc.push({id, text, depth: token.depth});
        }

        const level = Math.min(Math.max(token.depth, 2), 6);
        return `<h${level} id="${id}"><a class="Heading-anchor" href="#${id}" aria-hidden="true" tabindex="-1"></a>${inner}</h${level}>\n`;
      },

      code(token: Tokens.Code) {
        const {language, title} = parseFence(token.lang ?? '');
        const lang = normalizeLanguage(language);
        const highlighted = shiki.codeToHtml(token.text.replace(/\n$/, ''), {
          lang,
          themes: {light: 'rose-pine-dawn', dark: 'rose-pine-moon'},
          defaultColor: false,
        });

        const label = title ?? (language ? languageLabel(language) : '');

        return `<figure class="CodeBlock" data-language="${escapeHTML(language)}">${
          label
            ? `<figcaption class="CodeBlock-title"><span>${escapeHTML(label)}</span></figcaption>`
            : ''
        }${highlighted}<button type="button" class="CodeBlock-copy" data-copy aria-label="Copy code">Copy</button></figure>\n`;
      },

      blockquote(this: any, token: Tokens.Blockquote) {
        const match = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i.exec(
          token.text,
        );

        if (match == null) {
          return `<blockquote>${this.parser.parse(token.tokens)}</blockquote>\n`;
        }

        const kind = match[1]!.toUpperCase();
        const first = token.tokens[0];
        if (first?.type === 'paragraph') {
          const paragraph = first as Tokens.Paragraph;
          paragraph.text = paragraph.text.replace(match[0], '');
          paragraph.tokens = marked.Lexer.lexInline(paragraph.text);
        }

        return `<aside class="Callout" data-kind="${kind.toLowerCase()}"><p class="Callout-title">${ALERTS[kind]}</p>${this.parser.parse(token.tokens)}</aside>\n`;
      },

      link(this: any, token: Tokens.Link) {
        const inner = this.parser.parseInline(token.tokens);
        const href = resolveLink(token.href);
        if (href == null) return inner;

        const external = /^https?:\/\//.test(href);
        const titleAttribute = token.title
          ? ` title="${escapeHTML(token.title)}"`
          : '';

        return external
          ? `<a href="${escapeHTML(href)}"${titleAttribute} rel="noreferrer" target="_blank">${inner}</a>`
          : `<a href="${escapeHTML(href)}"${titleAttribute}>${inner}</a>`;
      },

      table(this: any, token: Tokens.Table) {
        const header = token.header
          .map(
            (cell, index) =>
              `<th${align(token.align[index])}>${this.parser.parseInline(cell.tokens)}</th>`,
          )
          .join('');
        const rows = token.rows
          .map(
            (row) =>
              `<tr>${row
                .map(
                  (cell, index) =>
                    `<td${align(token.align[index])}>${this.parser.parseInline(cell.tokens)}</td>`,
                )
                .join('')}</tr>`,
          )
          .join('');

        return `<div class="Table"><table><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></div>\n`;
      },
    },
  });

  const html = marked.parser(tokens);

  // Split the plain text by heading for the search index. Top-level headings
  // render in document order, so their ids line up with `headingIds`.
  let headingIndex = 0;
  let current: RenderedMarkdown['sections'][number] = {
    id: null,
    heading: title,
    text: '',
  };
  sections.push(current);

  for (const token of tokens) {
    if (token.type === 'heading') {
      current = {
        id: headingIds[headingIndex++] ?? null,
        heading: plainText((token as Tokens.Heading).text),
        text: '',
      };
      sections.push(current);
    } else if (token.type === 'paragraph' || token.type === 'list') {
      current.text += ` ${plainText(token.raw)}`;
    }
  }

  for (const section of sections) {
    section.text = section.text.replace(/\s+/g, ' ').trim().slice(0, 400);
  }

  return {
    title,
    description,
    html,
    toc,
    sections: sections.filter(
      (section) => section.text.length > 0 || section.id != null,
    ),
  };
}

function align(value: string | null | undefined) {
  return value ? ` style="text-align:${value}"` : '';
}

function parseFence(info: string) {
  const [language = '', ...rest] = info.trim().split(/\s+/);
  const meta = rest.join(' ');
  const titleMatch = /title=(?:"([^"]+)"|'([^']+)'|(\S+))/.exec(meta);
  const title = titleMatch?.[1] ?? titleMatch?.[2] ?? titleMatch?.[3];
  return {language: language.toLowerCase(), title};
}

function normalizeLanguage(language: string) {
  const aliased = LANGUAGE_ALIASES[language] ?? language;
  return (LANGUAGES as readonly string[]).includes(aliased) ? aliased : 'text';
}

function languageLabel(language: string) {
  const labels: Record<string, string> = {
    ts: 'TypeScript',
    typescript: 'TypeScript',
    tsx: 'TSX',
    js: 'JavaScript',
    javascript: 'JavaScript',
    jsx: 'JSX',
    json: 'JSON',
    jsonc: 'JSON',
    bash: 'Terminal',
    sh: 'Terminal',
    shell: 'Terminal',
    zsh: 'Terminal',
    console: 'Terminal',
    html: 'HTML',
    css: 'CSS',
    yaml: 'YAML',
    yml: 'YAML',
    toml: 'TOML',
    graphql: 'GraphQL',
    gql: 'GraphQL',
    diff: 'Diff',
    dockerfile: 'Dockerfile',
  };
  return labels[language] ?? '';
}

export function stripFrontmatter(source: string) {
  return source.replace(/^---\n[\s\S]*?\n---\n/, '');
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[`'"’“”]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function plainText(markdown: string) {
  return decodeEntities(
    markdown
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/[*_`~]/g, '')
      .replace(/^\s*[-*+]\s+/gm, '')
      .replace(/^\s*#+\s+/gm, '')
      .replace(/\s+/g, ' ')
      .trim(),
  );
}

function decodeEntities(text: string) {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

export function escapeHTML(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Builds the link resolver for one Markdown file.
 *
 * Docs are written with links that work on GitHub — `./routing.md`,
 * `../packages/create` — and this maps each onto the page the site serves for
 * it. Anything that isn't a docs page or a package becomes a link to the file
 * on GitHub, at the same ref the content came from.
 */
export function createLinkResolver({
  file,
  docsBase,
  hasDoc,
  hasPackage = () => true,
  githubBlob,
  onBrokenLink,
}: {
  /** Repo-relative path of the Markdown file being rendered. */
  file: string;
  /** Site path the version's docs live under, e.g. `/docs` or `/docs/v0.9`. */
  docsBase: string;
  hasDoc(slug: string): boolean;
  /** Whether a package page exists; links to removed packages are dropped. */
  hasPackage?(slug: string): boolean;
  /** Turns a repo-relative path into a GitHub URL at the right ref. */
  githubBlob(repoPath: string): string;
  /** Told about each link that renders as plain text because its target is gone. */
  onBrokenLink?(href: string, reason: string): void;
}): LinkResolver {
  const directory = path.dirname(file);

  return (href) => {
    if (!href || /TODO/.test(href)) return null;
    // GFM autolinks `@quilted/pkg@1.2.3` in changelogs as an email address.
    if (/^mailto:[^@]*@\d/.test(href)) return null;
    if (/^(https?:|mailto:)/.test(href)) return href;
    if (href.startsWith('#')) return href;

    const [pathname = '', hash = ''] = href.split('#');
    const fragment = hash ? `#${hash}` : '';

    // Site routes written directly into the docs.
    if (pathname === '/packages') return href;
    if (pathname.startsWith('/packages/')) {
      if (hasPackage(pathname.split('/')[2] ?? '')) return href;
      onBrokenLink?.(href, 'links to a package that does not exist');
      return null;
    }

    const repoPath = pathname.startsWith('/')
      ? path.normalize(pathname.slice(1))
      : path.normalize(path.join(directory, pathname));

    if (repoPath.startsWith('documentation')) {
      const slug = docSlug(repoPath);
      if (slug == null) return githubBlob(repoPath);
      if (!hasDoc(slug)) {
        onBrokenLink?.(
          href,
          `links to documentation/${slug}, which does not exist`,
        );
        return null;
      }
      return `${docsBase}${slug ? `/${slug}` : ''}${fragment}`;
    }

    const packageMatch = /^(?:packages|integrations)\/([^/]+)(?:\/(.*))?$/.exec(
      repoPath,
    );
    if (
      packageMatch &&
      !packageMatch[2]?.includes('/') &&
      hasPackage(packageMatch[1]!)
    ) {
      const rest = packageMatch[2];
      if (rest == null || rest === '' || /^README\.md$/i.test(rest)) {
        return `/packages/${packageMatch[1]}${fragment}`;
      }
      if (/^CHANGELOG\.md$/i.test(rest)) {
        return `/packages/${packageMatch[1]}/changelog`;
      }
    }

    return githubBlob(repoPath) + fragment;
  };
}

/** `documentation/features/routing.md` → `features/routing`; README → its folder. */
export function docSlug(repoPath: string): string | null {
  const relative = repoPath.replace(/^documentation\/?/, '');
  if (relative === '') return '';

  if (relative.endsWith('.md')) {
    return relative
      .replace(/\.md$/, '')
      .replace(/(^|\/)README$/i, '')
      .replace(/\/$/, '');
  }

  // A link to a directory means its README.
  if (!path.extname(relative)) return relative.replace(/\/$/, '');

  return null;
}
