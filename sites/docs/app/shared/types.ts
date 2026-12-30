export interface VersionSummary {
  id: string;
  label: string;
  latest: boolean;
  ref: string | null;
  /** Site path this version's docs live under: `/docs` or `/docs/v0.9`. */
  base: string;
  pageCount: number;
  /** The docs index's title and lede, from `documentation/README.md`. */
  index: {title: string; description: string};
}

export interface NavigationSection {
  title: string;
  block: string;
  items: {slug: string; title: string; depth?: number}[];
}

export interface PageSummary {
  title: string;
  description: string;
}

export type Stability = 'stable' | 'pre-1.0' | 'prerelease' | 'compat';

export interface PackageSummary {
  slug: string;
  name: string;
  version: string;
  description: string;
  stability: Stability;
  category: string;
  directory: string;
  entries: string[];
  peerDependencies: string[];
  quiltDependencies: string[];
  releaseCount: number;
  lastReleased: string | null;
}

export interface CategorySummary {
  id: string;
  title: string;
  blurb: string;
}

export interface TocEntry {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface DocContent {
  slug: string;
  title: string;
  description: string;
  html: string;
  toc: TocEntry[];
  sourcePath: string;
  editUrl: string;
}

export interface PackageContent {
  readme: {html: string; toc: TocEntry[]} | null;
  recentReleases: {version: string; date: string | null; html: string}[];
  mentionedIn: {slug: string; title: string}[];
  /** All pages mentioning the package; `mentionedIn` is the top few. */
  mentionedInTotal: number;
}

export interface ChangelogContent {
  releases: {
    version: string;
    date: string | null;
    bump: 'major' | 'minor' | 'patch' | 'initial';
    html: string;
  }[];
}

export interface SearchEntry {
  title: string;
  heading?: string;
  url: string;
  text: string;
  kind: 'doc' | 'section' | 'package';
}
