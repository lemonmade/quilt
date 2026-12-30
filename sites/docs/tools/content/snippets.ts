/**
 * The code samples on the home page — the same three files this site is
 * built from, trimmed down. Highlighted at build time like every other block.
 */

export const SNIPPETS = [
  {
    file: 'App.tsx',
    language: 'tsx',
    code: `import {QuiltFrameworkContext} from '@quilted/quilt/context';
import {Link, Routes, route, type Navigation} from '@quilted/quilt/navigation';
import {Title} from '@quilted/quilt/browser';
import {NotFound} from '@quilted/quilt/server';

const routes = [
  route('/', {render: <Home />}),
  route('/patterns', {render: <Patterns />}),
  route('*', {render: <NotFound />}),
];

export function App({navigation}: {navigation: Navigation}) {
  return (
    <QuiltFrameworkContext navigation={navigation}>
      <Routes list={routes} />
    </QuiltFrameworkContext>
  );
}

function Home() {
  return (
    <>
      <Title>A cozy little app</Title>
      <Link to="/patterns">Browse patterns</Link>
    </>
  );
}`,
  },
  {
    file: 'server.tsx',
    language: 'tsx',
    code: `import {Navigation} from '@quilted/quilt/navigation';
import {renderAppToHTMLResponse} from '@quilted/quilt/server';
import {BrowserAssets} from 'quilt:module/assets';

import {App} from './App.tsx';

const assets = new BrowserAssets();

export default {
  fetch(request: Request) {
    return renderAppToHTMLResponse(
      <App navigation={new Navigation(request.url)} />,
      {request, assets},
    );
  },
};`,
  },
  {
    file: 'browser.tsx',
    language: 'tsx',
    code: `import {BrowserApp} from '@quilted/quilt/browser';
import {Navigation} from '@quilted/quilt/navigation';

import {App} from './App.tsx';

const navigation = new Navigation(location.href);
const app = new BrowserApp(<App navigation={navigation} />, {
  context: {navigation},
});

await app.hydrate();`,
  },
];
