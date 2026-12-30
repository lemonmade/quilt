import {type Signal} from '@preact/signals-core';
import {EventEmitter} from '@quilted/events';

/**
 * Converts a signal into an async iterator. The iterator first yields the
 * signal’s current value, and then yields each subsequent value the signal
 * changes to.
 *
 * The iterator subscribes to the signal lazily (when iteration begins), and
 * unsubscribes when iteration ends — whether that is because the consumer
 * stopped iterating (for example, with `break` in a `for await` loop), or
 * because the optional abort `signal` was aborted (including when it was
 * already aborted before iteration started).
 */
export function signalToIterator<T>(
  signal: Signal<T>,
  {signal: abortSignal}: {signal?: AbortSignal} = {},
) {
  return run();

  async function* run() {
    yield signal.peek();

    if (abortSignal?.aborted) return;

    const emitter = new EventEmitter<{value: T}>();

    const unsubscribe = signal.subscribe((value) => {
      emitter.emit('value', value);
    });

    try {
      for await (const value of emitter.on('value', {signal: abortSignal})) {
        yield value;
      }
    } finally {
      unsubscribe();
    }
  }
}
