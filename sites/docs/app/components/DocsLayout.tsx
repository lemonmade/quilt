import type {ComponentChildren} from 'preact';
import {useEffect, useRef} from 'preact/hooks';

import {NAVIGATION, docURL} from '../shared/content.ts';
import type {TocEntry, VersionSummary} from '../shared/types.ts';
import {sidebarOpen} from '../shared/ui-state.ts';
import {QuiltBlock} from './QuiltBlock.tsx';
import {VersionSwitcher} from './VersionSwitcher.tsx';
import {TableOfContents} from './TableOfContents.tsx';
import {Icon} from './Icon.tsx';

export function DocsLayout({
  version,
  slug,
  toc,
  children,
}: {
  version: VersionSummary;
  slug: string;
  toc?: TocEntry[];
  children: ComponentChildren;
}) {
  const open = sidebarOpen.value;

  return (
    <div class="DocsLayout" data-has-toc={toc != null && toc.length > 0}>
      <div
        class="DocsLayout-scrim"
        data-open={open}
        onClick={() => (sidebarOpen.value = false)}
        aria-hidden="true"
      />
      <Sidebar version={version} slug={slug} open={open} />
      <div class="DocsLayout-content">{children}</div>
      {toc != null && toc.length > 0 && (
        <aside class="DocsLayout-toc" aria-label="On this page">
          <TableOfContents toc={toc} key={slug} />
        </aside>
      )}
    </div>
  );
}

function Sidebar({
  version,
  slug,
  open,
}: {
  version: VersionSummary;
  slug: string;
  open: boolean;
}) {
  const sections = NAVIGATION[version.id] ?? [];
  const container = useRef<HTMLElement>(null);

  // Bring the current page into view in a long sidebar, without scrolling
  // the page itself.
  useEffect(() => {
    const current = container.current?.querySelector<HTMLElement>(
      '[aria-current="page"]',
    );
    const scroller =
      container.current?.querySelector<HTMLElement>('.Sidebar-scroll');
    if (current == null || scroller == null) return;

    const top = current.offsetTop - scroller.offsetTop;
    if (
      top < scroller.scrollTop ||
      top > scroller.scrollTop + scroller.clientHeight - 40
    ) {
      scroller.scrollTop = top - scroller.clientHeight / 3;
    }
  }, [slug, version.id]);

  return (
    <nav
      ref={container}
      class="Sidebar"
      data-open={open}
      aria-label="Documentation"
    >
      <div class="Sidebar-top">
        <VersionSwitcher version={version} slug={slug} />
        <button
          type="button"
          class="IconButton Sidebar-close"
          aria-label="Close navigation"
          onClick={() => (sidebarOpen.value = false)}
        >
          <Icon name="close" />
        </button>
      </div>
      <div class="Sidebar-scroll">
        <a
          href={version.base}
          class="Sidebar-overview"
          aria-current={slug === '' ? 'page' : undefined}
        >
          Overview
        </a>
        {sections.map((section) => (
          <div class="Sidebar-section" key={section.title}>
            <h2 class="Sidebar-heading">
              <QuiltBlock
                pattern={section.block}
                colors={sectionColors(section.title)}
                size={16}
                stitches={false}
              />
              {section.title}
            </h2>
            <ul>
              {section.items.map((item) => (
                <li key={item.slug} data-depth={item.depth || undefined}>
                  <a
                    href={docURL(version, item.slug)}
                    aria-current={item.slug === slug ? 'page' : undefined}
                  >
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}

const SECTION_COLORS: Record<
  string,
  Parameters<typeof QuiltBlock>[0]['colors']
> = {
  'Start here': ['cream', 'rose', 'lavender'],
  Projects: ['cream', 'peach', 'butter', 'rose'],
  Features: ['cream', 'sky', 'lavender', 'butter'],
  'Build tools': ['cream', 'mint', 'sky'],
  Libraries: ['cream', 'lilac', 'peach'],
  Deploy: ['cream', 'butter', 'mint', 'rose'],
  'Under the hood': ['cream', 'sage', 'lavender'],
};

export function sectionColors(title: string) {
  return SECTION_COLORS[title] ?? ['cream', 'lavender', 'mint'];
}
