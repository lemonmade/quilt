/**
 * The kinds of projects that `@quilted/create` knows how to generate.
 */
export type ProjectKind = 'app' | 'package' | 'module' | 'server';

/**
 * Maps every accepted command-line spelling of a project kind to the
 * canonical kind. `service` is accepted as an alias for `server`, since
 * Quilt documentation and help text refer to these projects as services.
 */
const PROJECT_KIND_ALIASES = new Map<string, ProjectKind>([
  ['app', 'app'],
  ['package', 'package'],
  ['module', 'module'],
  ['server', 'server'],
  ['service', 'server'],
]);

/**
 * The project kind names accepted on the command line, in the order they
 * should be listed in error messages.
 */
export const ACCEPTED_PROJECT_KINDS = ['app', 'service', 'package', 'module'];

/**
 * Resolves a user-provided project kind (case-insensitive) to its canonical
 * name, or returns `undefined` if the kind is not recognized.
 */
export function resolveProjectKind(kind: string): ProjectKind | undefined {
  return PROJECT_KIND_ALIASES.get(kind.trim().toLowerCase());
}
