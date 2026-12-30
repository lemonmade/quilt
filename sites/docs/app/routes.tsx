import {route} from '@quilted/quilt/navigation';

import {HomePage} from './pages/HomePage.tsx';
import {DocsIndexPage} from './pages/DocsIndexPage.tsx';
import {DocPage} from './pages/DocPage.tsx';
import {PackagesPage} from './pages/PackagesPage.tsx';
import {PackagePage} from './pages/PackagePage.tsx';
import {ChangelogPage} from './pages/ChangelogPage.tsx';
import {NotFoundPage} from './pages/NotFoundPage.tsx';

/**
 * Every page on the site. Docs routes share one `key`, so moving between docs
 * pages re-renders in place instead of remounting — the sidebar keeps its
 * scroll position, the way a book keeps its place.
 */
export const ROUTES = [
  route('/', {key: 'home', render: <HomePage />}),
  route(/^\/docs(?:\/(v\d+\.\d+))?\/?$/, {
    key: 'docs',
    render: (_, {matched}) => <DocsIndexPage versionId={matched[1]} />,
  }),
  route(/^\/docs(?:\/(v\d+\.\d+))?\/(.+?)\/?$/, {
    key: 'docs',
    render: (_, {matched}) => (
      <DocPage versionId={matched[1]} slug={matched[2]!} />
    ),
  }),
  route(/^\/packages\/?$/, {key: 'packages', render: <PackagesPage />}),
  route(/^\/packages\/([\w.-]+)\/changelog\/?$/, {
    key: 'package',
    render: (_, {matched}) => <ChangelogPage slug={matched[1]!} />,
  }),
  route(/^\/packages\/([\w.-]+)\/?$/, {
    key: 'package',
    render: (_, {matched}) => <PackagePage slug={matched[1]!} />,
  }),
  route('*', {key: 'not-found', render: <NotFoundPage />}),
];
