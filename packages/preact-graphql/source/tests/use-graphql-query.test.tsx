// @vitest-environment jsdom

import {describe, it, expect, afterEach} from 'vitest';
import {render} from 'preact';
import {act} from 'preact/test-utils';
import {GraphQLCache, type GraphQLQuery} from '@quilted/graphql';
import {QuiltFrameworkContextPreact} from '@quilted/preact-context';

import {useGraphQLQuery} from '../hooks/use-graphql-query.ts';

const query = {
  id: 'Greeting',
  name: 'Greeting',
  type: 'query',
  source: 'query Greeting { greeting }',
} as any;

const fetch = async () => ({data: {greeting: 'Hello'}}) as any;

describe('useGraphQLQuery()', () => {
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

  it('uses an explicitly passed GraphQLCache instead of the context cache', () => {
    const contextCache = new GraphQLCache({fetch});
    const explicitCache = new GraphQLCache({fetch});
    let action: GraphQLQuery<any, any> | undefined;

    function Query() {
      action = useGraphQLQuery(query, {cache: explicitCache, active: false});
      return null;
    }

    mount(
      <QuiltFrameworkContextPreact.Provider
        value={{graphql: {fetch, cache: contextCache}} as any}
      >
        <Query />
      </QuiltFrameworkContextPreact.Provider>,
    );

    expect(action).toBeDefined();
    expect(explicitCache.get(query)).toBe(action);
    expect(contextCache.get(query)).toBeUndefined();
  });

  it('uses the context cache when no cache option is passed', () => {
    const contextCache = new GraphQLCache({fetch});
    let action: GraphQLQuery<any, any> | undefined;

    function Query() {
      action = useGraphQLQuery(query, {active: false});
      return null;
    }

    mount(
      <QuiltFrameworkContextPreact.Provider
        value={{graphql: {fetch, cache: contextCache}} as any}
      >
        <Query />
      </QuiltFrameworkContextPreact.Provider>,
    );

    expect(contextCache.get(query)).toBe(action);
  });

  it('does not use any cache when `cache: false` is passed', () => {
    const contextCache = new GraphQLCache({fetch});
    let action: GraphQLQuery<any, any> | undefined;

    function Query() {
      action = useGraphQLQuery(query, {cache: false, active: false});
      return null;
    }

    mount(
      <QuiltFrameworkContextPreact.Provider
        value={{graphql: {fetch, cache: contextCache}} as any}
      >
        <Query />
      </QuiltFrameworkContextPreact.Provider>,
    );

    expect(action).toBeDefined();
    expect(contextCache.get(query)).toBeUndefined();
  });
});
