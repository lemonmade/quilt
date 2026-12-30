import {
  GITHUB,
  VERSIONS,
  NAVIGATION,
  PAGES,
  PACKAGES,
  CATEGORIES,
} from 'quilt-docs:manifest';

import type {VersionSummary} from './types.ts';

export {GITHUB, VERSIONS, NAVIGATION, PAGES, PACKAGES, CATEGORIES};

export const LATEST = VERSIONS.find((version) => version.latest)!;

export function versionById(
  id: string | undefined,
): VersionSummary | undefined {
  if (id == null) return LATEST;
  return VERSIONS.find((version) => version.id === id);
}

export function docURL(version: VersionSummary, slug: string) {
  return slug ? `${version.base}/${slug}` : version.base;
}

/** The page in sidebar order, with its neighbours, for prev/next links. */
export function neighbours(version: VersionSummary, slug: string) {
  const flat = (NAVIGATION[version.id] ?? []).flatMap((section) =>
    section.items.map((item) => ({...item, section: section.title})),
  );
  const index = flat.findIndex((item) => item.slug === slug);

  return {
    section: flat[index]?.section,
    previous: index > 0 ? flat[index - 1] : undefined,
    next: index >= 0 && index < flat.length - 1 ? flat[index + 1] : undefined,
  };
}

export function packageBySlug(slug: string) {
  return PACKAGES.find((pkg) => pkg.slug === slug);
}

export const STABILITY = {
  stable: {
    label: 'Stable',
    short: 'Stable',
    description:
      'Version 1.0 or later. Breaking changes only ever ship in a new major version.',
  },
  'pre-1.0': {
    label: 'Pre-1.0',
    short: 'Pre-1.0',
    description:
      'Still settling. Minor releases (0.x → 0.y) can include breaking changes, so read the changelog before upgrading.',
  },
  prerelease: {
    label: 'Prerelease',
    short: 'Pre',
    description: 'A prerelease build. Expect changes before the final release.',
  },
  compat: {
    label: 'Compat alias',
    short: 'Compat',
    description:
      'Version numbers track the React release this alias stands in for, not this package’s own API.',
  },
} as const;
