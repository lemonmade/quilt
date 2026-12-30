import {ThreadWebWorker} from '@quilted/threads';
import type {Thread, ThreadOptions, ThreadImports} from '@quilted/threads';

import {
  createWorker,
  type CustomWorker,
  type CustomWorkerModuleResolver,
} from './basic.ts';

/**
 * A worker created by `createThreadWorker()`, with a `thread` for communicating
 * with it.
 *
 * - `Target`: the functions exported by the worker (available on `imports`).
 * - `Self`: the functions this side exports to the worker.
 */
export interface CustomThreadWorker<Target, Self> extends CustomWorker {
  readonly url?: URL;
  readonly thread: Thread<Target, Self>;
  readonly imports: ThreadImports<Target>;
}

/**
 * The constructor returned by `createThreadWorker()`. Type parameters follow the
 * same `<Target, Self>` order as `Thread` and `CustomThreadWorker`.
 */
export interface CustomThreadWorkerConstructor<Target, Self> {
  new (options?: ThreadOptions<Target, Self>): CustomThreadWorker<Target, Self>;
}

/**
 * Creates a `Worker` subclass that runs the provided module, and that wraps the
 * worker in a `ThreadWebWorker` so you can call the module’s exports from the
 * main thread.
 *
 * Note that the type parameters of this function are in `<Self, Target>` order,
 * which is the reverse of the returned `CustomThreadWorkerConstructor<Target, Self>`
 * (and of `Thread<Target, Self>`). `Target` is normally inferred from the module
 * resolver, so you rarely need to pass type arguments explicitly.
 *
 * @example
 * ```ts
 * const MyWorker = createThreadWorker(() => import('./worker.ts'));
 * const worker = new MyWorker();
 * await worker.imports.someExportedFunction();
 * ```
 */
export function createThreadWorker<Self = unknown, Target = unknown>(
  moduleResolver: CustomWorkerModuleResolver<Target>,
): CustomThreadWorkerConstructor<Target, Self> {
  const CustomWorker = createWorker(moduleResolver);

  class ThreadWorker extends CustomWorker {
    readonly thread: Thread<Target, Self>;
    readonly imports: ThreadImports<Target>;

    constructor(options?: ThreadOptions<Target, Self>) {
      super();

      if (this.url) {
        this.thread = new ThreadWebWorker(this, {
          signal: this.signal,
          ...options,
        });
      } else {
        this.thread = {
          imports: new Proxy(
            {},
            {
              get(_target, _property) {
                return () => {
                  throw new Error(
                    'You can’t call a method on a worker on the server.',
                  );
                };
              },
            },
          ),
        } as any;
      }

      this.imports = this.thread.imports;
    }
  }

  return ThreadWorker;
}
