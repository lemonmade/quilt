import {hydrate} from '@quilted/quilt/browser';

import {App} from './App.tsx';

// Quilt’s `hydrate()` wraps the app in the same framework context that
// `renderAppToHTMLResponse()` provides on the server (including browser
// details like the head, cookies, and serialized server data), so that
// Quilt hooks work the same way in both environments.
hydrate(<App />, {element: '#app'});
