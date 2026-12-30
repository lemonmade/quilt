import {useEffect, useMemo, useRef, useState} from 'preact/hooks';
import {useNavigation} from '@quilted/quilt/navigation';
import {searchLoader} from 'quilt-docs:loaders';

import type {SearchEntry} from '../shared/types.ts';
import {preloadForURL} from '../shared/modules.ts';
import {searchOpen} from '../shared/ui-state.ts';
import {Icon} from './Icon.tsx';
import {QuiltBlock, blockFor} from './QuiltBlock.tsx';

let indexPromise: Promise<SearchEntry[]> | undefined;

function loadIndex() {
  indexPromise ??= searchLoader().then((module) => module.default);
  return indexPromise;
}

const SUGGESTIONS = [
  {title: 'Getting started', url: '/docs/getting-started'},
  {title: 'Routing', url: '/docs/features/routing'},
  {title: 'Using Quilt with Vite', url: '/docs/build-tools/vite'},
  {
    title: 'Cloudflare Workers',
    url: '/docs/build-tools/cloudflare-vite-plugin',
  },
  {title: 'All packages', url: '/packages'},
];

export function Search() {
  const open = searchOpen.value;
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [active, setActive] = useState(0);
  const navigation = useNavigation();

  useEffect(() => {
    const element = dialog.current;
    if (element == null) return;

    if (open && !element.open) {
      element.showModal();
      input.current?.select();
      void loadIndex().then(setIndex);
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  const results = useMemo(
    () => (index && query.trim() ? search(index, query) : []),
    [index, query],
  );

  useEffect(() => setActive(0), [query]);

  function go(url: string) {
    searchOpen.value = false;
    setQuery('');
    void preloadForURL(url).then(() => navigation.navigate(url));
  }

  function onKeyDown(event: KeyboardEvent) {
    const count = query.trim() ? results.length : SUGGESTIONS.length;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((value) => (value + 1) % Math.max(count, 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((value) => (value - 1 + count) % Math.max(count, 1));
    } else if (event.key === 'Enter') {
      const target = query.trim() ? results[active] : SUGGESTIONS[active];
      if (target) {
        event.preventDefault();
        go(target.url);
      }
    }
  }

  useEffect(() => {
    dialog.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({block: 'nearest'});
  }, [active]);

  return (
    <dialog
      ref={dialog}
      class="Search"
      aria-label="Search the docs"
      onClose={() => (searchOpen.value = false)}
      onClick={(event) => {
        if (event.target === dialog.current) searchOpen.value = false;
      }}
    >
      <div class="Search-panel">
        <div class="Search-field">
          <Icon name="search" />
          <input
            ref={input}
            type="search"
            placeholder="Search docs and packages…"
            value={query}
            onInput={(event) => setQuery(event.currentTarget.value)}
            onKeyDown={onKeyDown}
            aria-controls="search-results"
            autocomplete="off"
            spellcheck={false}
          />
          <kbd>esc</kbd>
        </div>

        <div class="Search-results" id="search-results" role="listbox">
          {!query.trim() ? (
            <>
              <p class="Search-heading">Popular</p>
              {SUGGESTIONS.map((suggestion, position) => (
                <a
                  key={suggestion.url}
                  href={suggestion.url}
                  class="Search-result"
                  role="option"
                  data-active={position === active}
                  aria-selected={position === active}
                  onClick={(event) => {
                    event.preventDefault();
                    go(suggestion.url);
                  }}
                >
                  <span class="Search-resultTitle">{suggestion.title}</span>
                </a>
              ))}
            </>
          ) : index == null ? (
            <p class="Search-empty">Threading the needle…</p>
          ) : results.length === 0 ? (
            <div class="Search-empty">
              <QuiltBlock
                pattern="nine-patch"
                colors={['cream', 'lavender', 'rose']}
                size={44}
              />
              <p>No patches match “{query}”.</p>
            </div>
          ) : (
            results.map((result, position) => {
              const block = blockFor(result.title);
              return (
                <a
                  key={result.url}
                  href={result.url}
                  class="Search-result"
                  role="option"
                  data-active={position === active}
                  aria-selected={position === active}
                  onMouseMove={() => setActive(position)}
                  onClick={(event) => {
                    event.preventDefault();
                    go(result.url);
                  }}
                >
                  <QuiltBlock
                    {...block}
                    size={22}
                    stitches={false}
                    class="Search-resultBlock"
                  />
                  <span class="Search-resultBody">
                    <span class="Search-resultTitle">
                      {result.heading ? (
                        <>
                          <span class="Search-resultParent">
                            {result.title}
                          </span>
                          <span aria-hidden="true"> › </span>
                          {result.heading}
                        </>
                      ) : (
                        result.title
                      )}
                      {result.kind === 'package' && (
                        <span class="Search-resultKind">package</span>
                      )}
                    </span>
                    {result.text && (
                      <span class="Search-resultText">{result.text}</span>
                    )}
                  </span>
                </a>
              );
            })
          )}
        </div>
        <footer class="Search-footer">
          <span class="Search-hint">
            <kbd>↑</kbd>
            <kbd>↓</kbd> to move
          </span>
          <span class="Search-hint">
            <kbd>↵</kbd> to open
          </span>
          <span>Searching the latest docs</span>
        </footer>
      </div>
    </dialog>
  );
}

function search(index: SearchEntry[], query: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);

  const scored: {entry: SearchEntry; score: number}[] = [];

  for (const entry of index) {
    const title = entry.title.toLowerCase();
    const heading = entry.heading?.toLowerCase() ?? '';
    const text = entry.text.toLowerCase();
    let score = 0;
    let matchedAll = true;

    for (const term of terms) {
      let termScore = 0;
      if (title === term) termScore += 30;
      if (title.startsWith(term)) termScore += 12;
      if (title.includes(term)) termScore += 8;
      if (heading.startsWith(term)) termScore += 9;
      if (heading.includes(term)) termScore += 6;
      if (text.includes(term)) termScore += 2;
      if (termScore === 0) {
        matchedAll = false;
        break;
      }
      score += termScore;
    }

    if (!matchedAll) continue;
    if (entry.kind === 'doc') score += 10;
    if (entry.kind === 'package') score += 2;
    scored.push({entry, score});
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map(({entry}) => entry);
}
