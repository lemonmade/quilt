import {describe, it, expect} from 'vitest';

import {deno} from './craft.ts';

describe('deno()', () => {
  it('can be called without any options', () => {
    const runtime = deno();
    expect(runtime.hono()).toContain(
      `const port = Number.parseInt(Deno.env.get('PORT') ?? '8080', 10);`,
    );
    expect(runtime.hono()).toContain(`const hostname = undefined;`);
  });

  it('resolves packages with the deno export condition', () => {
    expect(deno().resolve.exportConditions).toContain('deno');
  });

  it('inlines a numeric port', () => {
    expect(deno({port: 3000}).hono()).toContain(`const port = 3000;`);
  });

  it('quotes and parses a string port', () => {
    expect(deno({port: '3000'}).hono()).toContain(
      `const port = Number.parseInt("3000", 10);`,
    );
  });

  it('quotes the host', () => {
    expect(deno({host: '0.0.0.0'}).hono()).toContain(
      `const hostname = "0.0.0.0";`,
    );
  });
});
