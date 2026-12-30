import {useEffect, useRef, useState} from 'preact/hooks';

import type {
  ThreadOptions,
  CustomThreadWorker,
  CustomThreadWorkerConstructor,
} from '@quilted/workers';

/**
 * Creates an instance of a worker created by `createThreadWorker()`, and returns
 * the thread for communicating with it. The worker is terminated when the
 * component unmounts.
 *
 * The `Target` type parameter describes the functions exported by the worker
 * (available on `thread.imports`), and `Self` describes the functions this
 * side of the thread exports to the worker (provided with `options.exports`).
 * Both are usually inferred from the worker constructor.
 *
 * The worker is created during the first render so that the thread is available
 * immediately. On the server, `createThreadWorker()` creates a placeholder whose
 * imports throw when called, so no real worker is started. If the effect is
 * cleaned up and run again (for example, by tooling that double-invokes effects),
 * a fresh worker replaces the terminated one.
 *
 * @example
 * ```tsx
 * const MyWorker = createThreadWorker(() => import('./worker.ts'));
 *
 * function MyComponent() {
 *   const thread = useThreadWorker(MyWorker);
 *   // `thread.imports` is typed from the worker module’s exports.
 * }
 * ```
 */
export function useThreadWorker<Target, Self = Record<string, never>>(
  CustomWorker: CustomThreadWorkerConstructor<Target, Self>,
  options?: ThreadOptions<Target, Self>,
): CustomThreadWorker<Target, Self>['thread'] {
  const [, forceUpdate] = useState(0);
  const workerRef = useRef<CustomThreadWorker<Target, Self>>();
  const optionsRef = useRef(options);
  optionsRef.current = options;

  if (workerRef.current == null) {
    workerRef.current = new CustomWorker(options);
  }

  useEffect(() => {
    let worker = workerRef.current;

    // The worker from a previous effect run was terminated by its cleanup;
    // replace it, and re-render so callers receive the new thread.
    if (worker == null || worker.signal.aborted) {
      worker = new CustomWorker(optionsRef.current);
      workerRef.current = worker;
      forceUpdate((value) => value + 1);
    }

    return () => {
      worker.terminate();

      if (workerRef.current === worker) {
        workerRef.current = undefined;
      }
    };
  }, []);

  return workerRef.current.thread;
}
