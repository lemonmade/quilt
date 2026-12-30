import {
  multiline,
  MAGIC_MODULE_HONO,
  type ServerRuntime,
} from '@quilted/rollup';

export interface DenoRuntimeOptions {
  /**
   * The port that the server will listen on when it runs.
   *
   * If you do not provide a value, the server will listen for
   * requests on the port specified by `Deno.env.get('PORT')`.
   */
  port?: number | string;

  /**
   * The host that the server will listen on when it runs.
   */
  host?: string;
}

/**
 * Creates a Quilt server runtime for Deno. The server build resolves
 * packages using the `deno` export condition, reads environment variables
 * from `Deno.env`, and (for Hono servers) starts listening with `Deno.serve()`.
 */
export function deno({port, host}: DenoRuntimeOptions = {}) {
  return {
    env: 'Deno.env.toObject()',
    resolve: {
      exportConditions: ['deno'],
    },
    hono() {
      return multiline`
        import app from ${JSON.stringify(MAGIC_MODULE_HONO)};

        const port = ${
          typeof port === 'number'
            ? String(port)
            : typeof port === 'string'
              ? `Number.parseInt(${JSON.stringify(port)}, 10)`
              : `Number.parseInt(Deno.env.get('PORT') ?? '8080', 10)`
        };
        const hostname = ${host ? JSON.stringify(host) : 'undefined'};

        Deno.serve({port, hostname}, app.fetch);
      `;
    },
  } satisfies ServerRuntime;
}
