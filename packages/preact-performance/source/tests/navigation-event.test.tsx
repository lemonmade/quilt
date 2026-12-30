// @vitest-environment jsdom

import {describe, it, expect, vi, beforeEach, afterEach} from 'vitest';
import {render} from 'preact';
import {act} from 'preact/test-utils';
import {createPerformance, type Performance} from '@quilted/performance';

import {PerformanceContext} from '../PerformanceContext.tsx';
import {usePerformanceNavigationEvent} from '../hooks/navigation-event.ts';

describe('usePerformanceNavigationEvent()', () => {
  let container: HTMLElement;
  let performance: Performance;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.append(container);
    performance = createPerformance();
  });

  afterEach(() => {
    act(() => {
      render(null, container);
    });
    container.remove();
  });

  function Listener({
    listener,
  }: {
    count?: number;
    listener: Parameters<typeof usePerformanceNavigationEvent>[0];
  }) {
    usePerformanceNavigationEvent(listener);
    return null;
  }

  function mount(element: preact.ComponentChild) {
    act(() => {
      render(
        <PerformanceContext performance={performance}>
          {element}
        </PerformanceContext>,
        container,
      );
    });
  }

  it('replays past navigations once, and does not replay them on re-render', () => {
    performance.start({target: new URL('https://example.com/one')}).end();

    const listener = vi.fn();

    mount(<Listener count={1} listener={listener} />);
    mount(<Listener count={2} listener={listener} />);
    mount(<Listener count={3} listener={listener} />);

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('calls the latest listener for new navigations, once each', () => {
    const first = vi.fn();
    const second = vi.fn();

    mount(<Listener count={1} listener={first} />);
    mount(<Listener count={2} listener={second} />);

    performance.start({target: new URL('https://example.com/two')}).end();

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
