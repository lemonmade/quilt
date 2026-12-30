import {callProcedure, type AnyTRPCRouter} from '@trpc/server';
import {observable} from '@trpc/server/observable';
import {
  TRPCClientError,
  createTRPCUntypedClient,
  type CreateTRPCClientOptions,
  type TRPCLink,
} from '@trpc/client';

/**
 * Creates an untyped tRPC client that calls procedures on the provided
 * router directly, in the same process, without going over the network.
 * Any additional `links` you provide run before the direct link.
 */
export function createDirectClient<Router extends AnyTRPCRouter>(
  router: Router,
  {links = [] as any}: Partial<CreateTRPCClientOptions<Router>> = {},
) {
  return createTRPCUntypedClient<Router>({
    links: [...links, directLink(router)],
  });
}

/**
 * A tRPC link that resolves operations by calling procedures on the provided
 * router directly. Because the result never crosses a network boundary, the
 * router’s data transformer is not applied in either direction: inputs are
 * passed to procedures as-is, and procedure results are returned to the
 * client as-is.
 */
export function directLink<Router extends AnyTRPCRouter>(
  router: Router,
): TRPCLink<Router> {
  return function fancyLink() {
    return function operationLink({op}) {
      return observable((observer) => {
        const {path, input, type} = op;

        const result = callProcedure({
          path,
          getRawInput: () => Promise.resolve(input),
          type,
          ctx: {},
          procedures: router._def.procedures,
        });

        result
          .then((data) => {
            // The result was never serialized with the router’s transformer
            // (it didn’t go over the network), so we must not run the
            // transformer’s deserialization on it either.
            observer.next({
              result: {type: 'data', data},
            });
            observer.complete();
          })
          .catch((cause) => {
            observer.error(TRPCClientError.from(cause));
          });

        return () => {
          // noop
        };
      });
    };
  };
}
