/**
 * The docs sidebar comes from `documentation/README.md`, the docs’ own table
 * of contents: each `## Heading` is a section, and each list item linking to a
 * page is an entry, in order, labelled with its link text. Nested lists are
 * flattened. Keeping the order in Markdown means GitHub readers and the site
 * see the same structure, and there is no second list to keep in sync.
 *
 * A page that isn't listed still gets built, and lands in a "More" section —
 * `pnpm docs.check` flags it so it gets a proper home.
 */

import * as path from 'node:path';

import {docSlug} from './markdown.ts';

export const INDEX_FILE = 'documentation/README.md';

export interface NavigationSource {
  /** The README's `# Heading`. */
  title: string;
  /** The README's first paragraph. */
  description: string;
  sections: {
    title: string;
    block: string;
    /** `depth` is 1 for pages nested under another list item. */
    pages: {slug: string; title: string; depth: number}[];
  }[];
}

/** Decorative quilt block beside each section title; unknown sections cycle. */
const SECTION_BLOCKS: Record<string, string> = {
  'Start here': 'pinwheel',
  Projects: 'log-cabin',
  Features: 'star',
  'Build tools': 'flying-geese',
  Libraries: 'hourglass',
  Deploy: 'diamond',
  'Under the hood': 'nine-patch',
};

const FALLBACK_BLOCKS = ['four-patch', 'half-square', 'pinwheel', 'star'];

export function parseNavigation(markdown: string): NavigationSource {
  const withoutComments = markdown.replace(/<!--[\s\S]*?-->/g, '');
  const lines = withoutComments.split('\n');

  const title =
    lines
      .find((line) => line.startsWith('# '))
      ?.slice(2)
      .trim() ?? '';

  const sections: NavigationSource['sections'] = [];
  const descriptionLines: string[] = [];
  let seenTitle = false;

  for (const line of lines) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      const sectionTitle = heading[1]!;
      sections.push({
        title: sectionTitle,
        block:
          SECTION_BLOCKS[sectionTitle] ??
          FALLBACK_BLOCKS[sections.length % FALLBACK_BLOCKS.length]!,
        pages: [],
      });
      continue;
    }

    if (line.startsWith('# ')) {
      seenTitle = true;
      continue;
    }

    const section = sections.at(-1);

    if (section == null) {
      // Everything between the title and the first section is the intro; the
      // first paragraph of it is the description.
      if (!seenTitle) continue;
      if (line.trim() === '') {
        if (descriptionLines.length > 0) seenTitle = false;
        continue;
      }
      descriptionLines.push(line.trim());
      continue;
    }

    const item = /^(\s*)[-*]\s+\[([^\]]+)\]\(([^)\s]+)\)/.exec(line);
    if (item == null) continue;

    const [, indent, label, href] = item;
    const repoPath = path.normalize(
      path.join(path.dirname(INDEX_FILE), href!.split('#')[0]!),
    );
    const slug = docSlug(repoPath);
    if (slug) {
      section.pages.push({
        slug,
        title: label!.trim(),
        depth: indent!.length >= 2 ? 1 : 0,
      });
    }
  }

  return {
    title,
    description: descriptionLines.join(' '),
    sections: sections.filter((section) => section.pages.length > 0),
  };
}
