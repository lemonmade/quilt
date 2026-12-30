import {QuiltFrameworkContext} from '@quilted/quilt/context';
import {Routes, type Navigation} from '@quilted/quilt/navigation';
import {useModuleAssets} from '@quilted/quilt/server';

import {Frame} from './components/Frame.tsx';
import {ROUTES} from './routes.tsx';
import {moduleForPath} from './shared/modules.ts';

/**
 * The one component both the worker and the browser render. Quilt's router
 * matches the same route table on both sides, so a page rendered by the worker
 * and the same page reached by a client-side navigation are the same tree.
 */
export function App({navigation}: {navigation: Navigation}) {
  // Ask the renderer to `modulepreload` this page's content chunk, so the
  // browser fetches it alongside the entry instead of after it.
  useModuleAssets(
    moduleForPath(navigation.currentRequest.url.pathname)?.assetId,
    {
      scripts: 'preload',
    },
  );

  return (
    <QuiltFrameworkContext
      navigation={navigation}
      // No route uses `load` — page content comes from `shared/modules.ts`,
      // preloaded before every render — so there's nothing to serialize.
      serialize={false}
    >
      <Frame>
        <Routes list={ROUTES} />
      </Frame>
    </QuiltFrameworkContext>
  );
}
