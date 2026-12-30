import {describe, it, expect} from 'vitest';

import * as server from '../server.ts';
import * as serverBrowser from '../server.browser.ts';

describe('server.browser.ts', () => {
  it('exports every name exported by the server entry', () => {
    const missing = Object.keys(server).filter(
      (name) => !(name in serverBrowser),
    );

    expect(missing).toStrictEqual([]);
  });

  it('provides HTMLTemplate sub-components', () => {
    for (const key of Object.keys(server.HTMLTemplate)) {
      expect(serverBrowser.HTMLTemplate).toHaveProperty(key);
    }
  });
});
