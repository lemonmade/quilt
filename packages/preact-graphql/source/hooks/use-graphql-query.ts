import {useMemo, useRef} from 'preact/hooks';
import {
  GraphQLQuery,
  type GraphQLFetch,
  type GraphQLAnyOperation,
  type GraphQLCache,
} from '@quilted/graphql';
import {
  resolveSignalOrValue,
  type ReadonlySignal,
} from '@quilted/preact-signals';
import {
  useAsync,
  type AsyncActionCacheKey,
  type UseAsyncActionOptions,
} from '@quilted/preact-async';

import {useGraphQLFetch} from './use-graphql-fetch.ts';
import {useGraphQLCache} from './use-graphql-cache.ts';

/**
 * Creates a `GraphQLQuery` for the provided operation, and runs it whenever
 * the component is mounted (or when its `variables` change).
 *
 * The `cache` option controls where the query is stored:
 *
 * - omitted: the `GraphQLCache` from context is used, if one is available.
 * - `true`: the `GraphQLCache` from context is required (an error is thrown
 *   if there is none).
 * - `false`: no cache is used; a standalone `GraphQLQuery` is created.
 * - a `GraphQLCache` instance: that cache is used instead of the one from context.
 *
 * The query is recreated when the operation, fetch function, cache, `key`
 * (which defaults to the variables), or `tags` change.
 */
export function useGraphQLQuery<Data, Variables>(
  query: GraphQLAnyOperation<Data, Variables>,
  {
    variables,
    tags,
    signal,
    suspend,
    key,
    active,
    cached,
    cache: explicitCache,
    fetch: explicitFetch,
  }: NoInfer<
    {
      fetch?: GraphQLFetch<any>;
      variables?: Variables | ReadonlySignal<Variables>;
      cache?: GraphQLCache | boolean;
      key?: AsyncActionCacheKey;
    } & Pick<
      UseAsyncActionOptions<Data, Variables>,
      'active' | 'signal' | 'suspend' | 'tags' | 'cached'
    >
  > = {},
) {
  const internalsRef = useRef<
    Pick<
      UseAsyncActionOptions<Data, Variables>,
      'tags' | 'signal' | 'cached'
    > & {variables?: Variables | ReadonlySignal<Variables>}
  >();
  internalsRef.current ??= {};
  Object.assign(internalsRef.current, {
    tags,
    signal,
    cached,
    variables,
  });

  const fetchFromContext = useGraphQLFetch({optional: true});
  const fetch = explicitFetch ?? fetchFromContext;

  const cacheFromContext = useGraphQLCache({
    optional: explicitCache !== true,
  });
  // - `cache: true` requires the cache from context.
  // - `cache: false` disables caching for this query.
  // - a `GraphQLCache` instance is used as-is, instead of the context cache.
  // - omitted, the context cache is used if one exists.
  const cache =
    typeof explicitCache === 'boolean'
      ? explicitCache
        ? cacheFromContext
        : undefined
      : (explicitCache ?? cacheFromContext);

  if (cache == null && Boolean(explicitCache)) {
    throw new Error('No cache provided for GraphQL query.');
  }

  // When the key is not provided, assume that the query is keyed to its full variables.
  // If the user wants to keep old results around while changing variables, they can provide
  // a custom key that excludes the variables they do not want to restart the query on.
  let resolvedKey = key ?? resolveSignalOrValue(variables);

  const queryAction = useMemo(() => {
    if (cache == null) {
      if (fetch == null) {
        throw new Error('No GraphQL fetch function provided.');
      }

      return new GraphQLQuery(query, {fetch});
    }

    const {cached, variables} = internalsRef.current!;

    return cache.create(query, {
      fetch,
      tags,
      key: resolvedKey,
      cached: cached
        ? {input: resolveSignalOrValue(variables, {peek: true}), ...cached}
        : undefined,
    });
  }, [
    query,
    fetch,
    cache,
    typeof resolvedKey === 'string' ? resolvedKey : JSON.stringify(resolvedKey),
    tags == null ? undefined : JSON.stringify(tags),
  ]);

  useAsync(queryAction, {input: variables, active, signal, suspend});

  return queryAction;
}
