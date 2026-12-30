import {useEffect, useRef} from 'preact/hooks';
import {type PerformanceNavigation} from '@quilted/performance';

import {usePerformance} from './performance.ts';

/**
 * Calls `listener` for every navigation recorded by the nearest `Performance`
 * object: first for each navigation that has already completed when the
 * component mounts, and then for each new navigation as it finishes. The
 * listener is registered once per `Performance` object, so re-rendering the
 * component does not replay past navigations. The latest `listener` passed
 * to the hook is always the one called.
 */
export function usePerformanceNavigationEvent<
  Metadata = Record<string, unknown>,
>(listener: (navigation: PerformanceNavigation<Metadata>) => void) {
  const performance = usePerformance();
  const listenerRef = useRef(listener);
  listenerRef.current = listener;

  useEffect(() => {
    const abort = new AbortController();

    // Iterate over navigations that happened before we registered the listener
    for (const navigation of performance.navigations) {
      listenerRef.current(navigation as PerformanceNavigation<Metadata>);
    }

    performance.on(
      'navigation',
      (navigation) => {
        listenerRef.current(navigation as PerformanceNavigation<Metadata>);
      },
      {signal: abort.signal},
    );

    return () => {
      abort.abort();
    };
  }, [performance]);
}
