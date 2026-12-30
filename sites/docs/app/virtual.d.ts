/// <reference types="@quilted/quilt/modules" />

declare module 'quilt-docs:manifest' {
  import type {
    CategorySummary,
    NavigationSection,
    PackageSummary,
    PageSummary,
    VersionSummary,
  } from '~/shared/types.ts';

  export const GITHUB: string;
  export const VERSIONS: VersionSummary[];
  export const NAVIGATION: Record<string, NavigationSection[]>;
  export const PAGES: Record<string, Record<string, PageSummary>>;
  export const PACKAGES: PackageSummary[];
  export const CATEGORIES: CategorySummary[];
}

declare module 'quilt-docs:loaders' {
  import type {
    ChangelogContent,
    DocContent,
    PackageContent,
    SearchEntry,
  } from '~/shared/types.ts';

  type Loader<T> = () => Promise<{default: T}>;

  export function docLoader(
    version: string,
    slug: string,
  ): Loader<DocContent> | undefined;
  export function packageLoader(
    slug: string,
  ): Loader<PackageContent> | undefined;
  export function changelogLoader(
    slug: string,
  ): Loader<ChangelogContent> | undefined;
  export function searchLoader(): Promise<{default: SearchEntry[]}>;
}

declare module 'quilt-docs:snippets' {
  const snippets: {file: string; html: string}[];
  export default snippets;
}
