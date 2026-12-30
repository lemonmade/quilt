import {readFileSync} from 'fs';
import {createHash} from 'crypto';
import {createRequire} from 'module';
import {fileURLToPath} from 'url';

import type {Transformer} from '@jest/transform';
import {parse, type DocumentNode} from 'graphql';

import {
  cleanGraphQLDocument,
  extractGraphQLImports,
  toGraphQLOperation,
} from './transform.ts';

const THIS_FILE = readFileSync(fileURLToPath(import.meta.url));

/**
 * A Jest transformer for `.graphql` and `.gql` files. Each file is turned
 * into a CommonJS module whose `module.exports` is a `GraphQLOperation`
 * (`{id, name, source}`). `#import` statements are resolved (relative to the
 * importing file) when the file is transformed, and the imported definitions
 * are included in the resulting operation.
 *
 * @example
 * // jest.config.js
 * export default {
 *   transform: {
 *     '\\.(gql|graphql)$': '@quilted/graphql-tools/jest',
 *   },
 * };
 */
const transformer: Transformer = {
  getCacheKey(sourceText, sourcePath) {
    const hash = createHash('md5').update(THIS_FILE).update(sourcePath);

    // Imported documents are inlined into this module, so changes to any of
    // them must invalidate the cached transform for this file.
    for (const [file, contents] of loadDocumentSources(
      sourceText,
      sourcePath,
    )) {
      hash.update(file).update(contents);
    }

    return hash.digest('hex');
  },
  process(sourceText, sourcePath) {
    const sources = loadDocumentSources(sourceText, sourcePath);

    const document: DocumentNode = {kind: 'Document' as any, definitions: []};

    for (const contents of sources.values()) {
      const {source} = extractGraphQLImports(contents);
      (document.definitions as any[]).push(...parse(source).definitions);
    }

    const operation = toGraphQLOperation(
      cleanGraphQLDocument(document, {removeUnused: false}),
    );

    return {
      code: `module.exports = JSON.parse(${JSON.stringify(
        JSON.stringify(operation),
      )});`,
    };
  },
};

export default transformer;

/**
 * Returns the source of the GraphQL document at `file`, along with the sources
 * of all documents it (transitively) imports. The map is ordered so that the
 * entry document comes first, and each document only appears once.
 */
function loadDocumentSources(
  sourceText: string,
  file: string,
  sources = new Map<string, string>(),
) {
  sources.set(file, sourceText);

  const {imports} = extractGraphQLImports(sourceText);

  if (imports.length === 0) return sources;

  const require = createRequire(file);

  for (const imported of imports) {
    const resolved = require.resolve(imported);
    if (sources.has(resolved)) continue;
    loadDocumentSources(readFileSync(resolved, 'utf8'), resolved, sources);
  }

  return sources;
}
