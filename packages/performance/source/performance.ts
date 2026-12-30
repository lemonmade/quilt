import {EventEmitter} from '@quilted/events';

export interface PerformanceNavigationTimingOptions<
  Metadata = Record<string, unknown>,
> {
  at?: number;
  metadata?: Metadata;
}

export interface PerformanceInflightNavigation<
  Metadata = Record<string, unknown>,
> {
  readonly index: number;
  readonly target: URL;
  readonly start: number;
  readonly metadata: Metadata;
  /**
   * Marks this navigation as completed, records it, and emits a `navigation`
   * event. Calling `end()` or `cancel()` again after the navigation has
   * finished does nothing, and returns the originally-recorded navigation.
   */
  end(
    options?: PerformanceNavigationTimingOptions<Metadata>,
  ): PerformanceNavigation<Metadata>;
  /**
   * Marks this navigation as cancelled, records it, and emits a `navigation`
   * event. Calling `end()` or `cancel()` again after the navigation has
   * finished does nothing, and returns the originally-recorded navigation.
   */
  cancel(
    options?: PerformanceNavigationTimingOptions<Metadata>,
  ): PerformanceNavigation<Metadata>;
}

export interface PerformanceNavigation<Metadata = Record<string, unknown>> {
  readonly index: number;
  readonly target: URL;
  readonly status: 'cancelled' | 'completed';
  readonly start: number;
  readonly duration: number;
  readonly metadata: Metadata;
  toJSON(): object;
}

interface PerformanceEventMap<Metadata = Record<string, unknown>> {
  navigation: PerformanceNavigation<Metadata>;
}

export interface Performance<Metadata = Record<string, unknown>>
  extends Pick<EventEmitter<PerformanceEventMap<Metadata>>, 'on' | 'once'> {
  readonly currentNavigation?: PerformanceInflightNavigation<Metadata>;
  readonly navigationCount: number;
  readonly navigations: PerformanceNavigation<Metadata>[];
  start(
    options: {target: URL} & PerformanceNavigationTimingOptions<Metadata>,
  ): PerformanceInflightNavigation<Metadata>;
}

export function createPerformance<Metadata = Record<string, unknown>>() {
  let currentNavigation: PerformanceInflightNavigation<Metadata> | undefined;
  let navigationCount = 0;

  const navigations: PerformanceNavigation<Metadata>[] = [];
  const emitter = new EventEmitter<PerformanceEventMap<Metadata>>();

  const performance: Performance<Metadata> = {
    get currentNavigation() {
      return currentNavigation;
    },
    get navigationCount() {
      return navigationCount;
    },
    get navigations() {
      return navigations;
    },
    start({at, target, metadata = {} as Metadata}) {
      const oldNavigation = currentNavigation;
      let finishedNavigation: PerformanceNavigation<Metadata> | undefined;

      const inflightNavigation: PerformanceInflightNavigation<Metadata> = {
        index: navigationCount,
        target,
        start: at ?? now(),
        metadata,
        end(options) {
          return finishNavigation('completed', options);
        },
        cancel(options) {
          return finishNavigation('cancelled', options);
        },
      };

      navigationCount += 1;
      currentNavigation = inflightNavigation;

      oldNavigation?.cancel();

      return inflightNavigation;

      function finishNavigation(
        status: PerformanceNavigation['status'],
        options?: PerformanceNavigationTimingOptions<Metadata>,
      ): PerformanceNavigation<Metadata> {
        // Each navigation is only recorded once; subsequent calls to `end()`
        // or `cancel()` return the navigation that was already recorded.
        if (finishedNavigation) return finishedNavigation;

        const end = options?.at ?? now();
        const navigation: PerformanceNavigation<Metadata> = {
          index: inflightNavigation.index,
          target,
          status,
          start: inflightNavigation.start,
          duration: end - inflightNavigation.start,
          metadata: options?.metadata
            ? {...inflightNavigation.metadata, ...options.metadata}
            : inflightNavigation.metadata,
        } as any;

        finishedNavigation = navigation;

        Reflect.defineProperty(navigation, 'toJSON', {
          enumerable: false,
          value: function toJSON() {
            const {index, target, status, start, duration, metadata} =
              navigation;

            return {
              index,
              target: target.href,
              status,
              start,
              end,
              duration,
              metadata,
            };
          },
        });

        if (currentNavigation === inflightNavigation) {
          currentNavigation = undefined;
        }

        navigations.push(navigation);

        emitter.emit('navigation', navigation);

        return navigation;
      }
    },
    on: emitter.on,
    once: emitter.once,
  };

  return performance;
}

function now() {
  return typeof performance === 'undefined'
    ? Date.now()
    : performance.now() + performance.timeOrigin;
}
