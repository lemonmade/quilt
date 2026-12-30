export interface CustomWorker extends Worker {
  readonly url?: URL;
  readonly signal: AbortSignal;
}

export interface CustomWorkerConstructor {
  new (): CustomWorker;
}

export type CustomWorkerModuleResolver<T = unknown> =
  | (() => Promise<T>)
  | ({source: string} & WorkerOptions)
  | string;

const BaseWorker =
  typeof Worker === 'undefined'
    ? (class FakeWorker {} as typeof Worker)
    : Worker;

export function createWorker(
  moduleResolver: CustomWorkerModuleResolver<any>,
): CustomWorkerConstructor {
  const resolvedWorkerModule = resolveWorkerModule(moduleResolver);
  const workerURL =
    resolvedWorkerModule &&
    getSameOriginWorkerUrl(
      resolvedWorkerModule.url,
      resolvedWorkerModule.options,
    );

  class Worker extends BaseWorker implements Disposable {
    readonly url = workerURL;

    private readonly abort = new AbortController();
    readonly signal = this.abort.signal;
    readonly [Symbol.dispose]!: () => void;

    constructor() {
      super(workerURL!, resolvedWorkerModule?.options);

      if (workerURL && workerURL.href !== resolvedWorkerModule?.url.href) {
        this.signal.addEventListener(
          'abort',
          () => {
            URL.revokeObjectURL(workerURL.href);
          },
          {once: true},
        );
      }

      if (Symbol.dispose) {
        this[Symbol.dispose] = () => {
          this.terminate();
        };
      }
    }

    terminate() {
      this.abort.abort();
      super.terminate();
    }
  }

  return Worker;
}

function resolveWorkerModule(moduleResolver: CustomWorkerModuleResolver<any>) {
  if (typeof window === 'undefined') return undefined;

  if (typeof moduleResolver === 'string') {
    return {url: new URL(moduleResolver, window.location.href)};
  }

  if ('source' in moduleResolver) {
    const {source, ...options} = moduleResolver;
    return {url: new URL(source, window.location.href), options};
  }

  return undefined;
}

/**
 * Browsers refuse to construct a `Worker` from a cross-origin URL. To support
 * assets served from another origin (like a CDN), we create a same-origin `blob:`
 * URL whose only job is to load the real worker script. Classic workers load it
 * with `importScripts()`, while module workers (where `importScripts()` throws)
 * use a static `import` statement, so the real worker module is fully evaluated
 * (and has attached its message listeners) before the worker receives messages.
 * Note that the cross-origin module must be served with appropriate CORS headers.
 */
export function getSameOriginWorkerUrl(
  url: URL,
  options?: Pick<WorkerOptions, 'type'>,
) {
  if (typeof window === 'undefined' || url.origin === window.location.origin) {
    return url;
  }

  const source = JSON.stringify(url.href);
  const content =
    options?.type === 'module'
      ? `import ${source};`
      : `importScripts(${source});`;

  return new URL(
    URL.createObjectURL(new Blob([content], {type: 'text/javascript'})),
  );
}
