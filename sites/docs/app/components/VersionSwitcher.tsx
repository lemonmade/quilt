import {useNavigation} from '@quilted/quilt/navigation';

import {PAGES, VERSIONS, docURL} from '../shared/content.ts';
import type {VersionSummary} from '../shared/types.ts';
import {preloadForURL} from '../shared/modules.ts';
import {Icon} from './Icon.tsx';

/**
 * Moves between docs versions, staying on the same page when the other
 * version has it, and landing on that version's overview when it doesn't.
 */
export function VersionSwitcher({
  version,
  slug,
}: {
  version: VersionSummary;
  slug: string;
}) {
  const navigation = useNavigation();

  return (
    <label class="VersionSwitcher">
      <span class="VisuallyHidden">Docs version</span>
      <Icon name="history" size={16} />
      <select
        value={version.id}
        onChange={(event) => {
          const target = VERSIONS.find(
            (v) => v.id === event.currentTarget.value,
          );
          if (target == null) return;

          const url =
            slug && PAGES[target.id]?.[slug]
              ? docURL(target, slug)
              : target.base;
          void preloadForURL(url).then(() => navigation.navigate(url));
        }}
      >
        {VERSIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.latest ? `v${option.label} (latest)` : `v${option.label}`}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" size={14} />
    </label>
  );
}

export function OutdatedVersionBanner({
  version,
  slug,
}: {
  version: VersionSummary;
  slug: string;
}) {
  if (version.latest) return null;

  const latest = VERSIONS.find((v) => v.latest)!;
  const href =
    slug && PAGES[latest.id]?.[slug] ? docURL(latest, slug) : latest.base;

  return (
    <aside class="VersionBanner" role="note">
      <p>
        You’re reading the docs for <strong>Quilt {version.label}</strong>, an
        older release line. They’re kept as they shipped with{' '}
        <code>{version.ref}</code>.
      </p>
      <a href={href} class="Button Button--small">
        View latest (v{latest.label}) <Icon name="arrowRight" size={14} />
      </a>
    </aside>
  );
}
