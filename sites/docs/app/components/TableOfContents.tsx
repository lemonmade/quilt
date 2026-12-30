import {useEffect, useState} from 'preact/hooks';

import type {TocEntry} from '../shared/types.ts';

/** "On this page", with the heading you're reading highlighted. */
export function TableOfContents({toc}: {toc: TocEntry[]}) {
  const [active, setActive] = useState<string | undefined>(toc[0]?.id);

  useEffect(() => {
    const headings = toc
      .map((entry) => document.getElementById(entry.id))
      .filter((element): element is HTMLElement => element != null);

    if (headings.length === 0) return;

    function update() {
      // The last heading whose top has passed a line a little below the header.
      const line = 120;
      let current = headings[0]!.id;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= line) current = heading.id;
        else break;
      }
      // At the very bottom, the last heading may never reach the line.
      if (
        window.innerHeight + window.scrollY >=
        document.body.scrollHeight - 4
      ) {
        current = headings[headings.length - 1]!.id;
      }
      setActive(current);
    }

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, [toc]);

  return (
    <nav class="Toc">
      <p class="Toc-title">On this page</p>
      <ul>
        {toc.map((entry) => (
          <li key={entry.id} data-depth={entry.depth}>
            <a
              href={`#${entry.id}`}
              aria-current={entry.id === active ? 'location' : undefined}
            >
              {entry.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
