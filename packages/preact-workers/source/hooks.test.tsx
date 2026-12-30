// @vitest-environment jsdom

import {describe, it, expect, afterEach} from 'vitest';
import {render} from 'preact';
import {act} from 'preact/test-utils';
import type {
  CustomThreadWorker,
  CustomThreadWorkerConstructor,
} from '@quilted/workers';

import {useThreadWorker} from './hooks.ts';

interface WorkerAPI {
  greet(name: string): Promise<string>;
}

function createFakeThreadWorker() {
  const instances: FakeWorker[] = [];

  class FakeWorker {
    readonly #abort = new AbortController();
    readonly signal = this.#abort.signal;
    readonly thread = {imports: {}} as any;
    readonly imports = this.thread.imports;

    constructor() {
      instances.push(this);
    }

    terminate() {
      this.#abort.abort();
    }
  }

  return {
    instances,
    Worker: FakeWorker as unknown as CustomThreadWorkerConstructor<
      WorkerAPI,
      Record<string, never>
    >,
  };
}

describe('useThreadWorker()', () => {
  let container: HTMLElement | undefined;

  afterEach(() => {
    if (container) render(null, container);
    container?.remove();
    container = undefined;
  });

  function mount(element: preact.ComponentChild) {
    container ??= document.createElement('div');
    document.body.append(container);
    act(() => {
      render(element, container!);
    });
  }

  it('types the thread’s imports from the worker’s exports', () => {
    const {Worker, instances} = createFakeThreadWorker();
    let thread: CustomThreadWorker<WorkerAPI, any>['thread'] | undefined;

    function Component() {
      const result = useThreadWorker(Worker);
      // Type-level check: `greet` must exist on the imports.
      const greet: (name: string) => Promise<string> = result.imports.greet;
      void greet;
      thread = result;
      return null;
    }

    mount(<Component />);

    expect(instances).toHaveLength(1);
    expect(thread).toBe(instances[0]!.thread);
  });

  it('creates a single worker across re-renders, and terminates it on unmount', () => {
    const {Worker, instances} = createFakeThreadWorker();

    function Component({count}: {count: number}) {
      useThreadWorker(Worker);
      void count;
      return null;
    }

    mount(<Component count={1} />);
    mount(<Component count={2} />);

    expect(instances).toHaveLength(1);
    expect(instances[0]!.signal.aborted).toBe(false);

    act(() => {
      render(null, container!);
    });

    expect(instances[0]!.signal.aborted).toBe(true);
  });
});
