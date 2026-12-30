---
'@quilted/graphql-tools': patch
---

Fix the `@quilted/graphql-tools/jest` transformer, which was written as CommonJS and could not load in this ESM-only package. It is now a valid ES module with a default export, and resolves `#import`ed documents when each file is transformed (changes to imported documents also invalidate Jest’s cache). Also fixes the `typesVersions` entry for `@quilted/graphql-tools/typescript`, and corrects the `repository.directory` metadata.
