/**
 * Browser entry: hydrates the server-rendered page, then takes over
 * navigation so moving between pages only fetches the next page's content.
 */

import {BrowserApp} from '@quilted/quilt/browser';
import {Navigation} from '@quilted/quilt/navigation';

import {App} from './App.tsx';
import {interceptLinks} from './shared/links.ts';
import {preloadForURL} from './shared/modules.ts';

import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/prose.css';
import './styles/components.css';
import './styles/home.css';

const navigation = new Navigation(location.href);
const app = new BrowserApp(<App navigation={navigation} />, {context: {}});

interceptLinks(navigation);

// The current page's chunk is already being fetched (the renderer lists it as
// a module preload); waiting for it means hydration renders exactly what the
// server did instead of suspending.
void preloadForURL(location.href).finally(() => {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => void app.hydrate(), {
      once: true,
    });
  } else {
    void app.hydrate();
  }
});
