# @quilted/graphql

## 0.3.1

### Patch Changes

- [#1004](https://github.com/lemonmade/quilt/pull/1004) [`c2331ae`](https://github.com/lemonmade/quilt/commit/c2331aef2022b385c21022fddb5cb053d013ac7a) Thanks [@lemonmade](https://github.com/lemonmade)! - Add a full README to every package that was missing one (or had only a title), and fix stale READMEs that described APIs which no longer exist: the `@quilted/threads` examples, `@quilted/graphql-tools` (now covering the `quilt-graphql-typescript` CLI, `graphql.config.ts`, and the Rollup plugin), and `@quilted/cloudflare` (no more Craft or `@quilted/request-router`). Each package’s `package.json` `description` now matches the first paragraph of its README. No code changes.

  <!-- no-docs: this change is the documentation -->

- Updated dependencies []:
  - @quilted/graphql@3.5.1

## 0.3.0

### Minor Changes

- [#962](https://github.com/lemonmade/quilt/pull/962) [`7f4a42d`](https://github.com/lemonmade/quilt/commit/7f4a42df646df777e3cdeb36f1664aec0b183102) Thanks [@lemonmade](https://github.com/lemonmade)! - Support `graphql@17`

  - Widen the `graphql` version range to `^16.8.0 || ^17.0.0` (`^16.14.0 || ^17.0.0` for `@quilted/quilt`'s peer dependency) so consumers can adopt graphql-js 17.
  - Fix custom scalar coercion under graphql 17: `createGraphQLSchema` now also assigns the renamed `coerceOutputValue` / `coerceInputValue` / `coerceInputLiteral` methods, not only the legacy `serialize` / `parseValue` / `parseLiteral`. graphql-js 17 reads the new names at execution and fixes them at construction, so without this a custom scalar's input validation silently stopped running (e.g. a bad value passed through a variable was accepted). No effect on graphql 16, where the extra properties are ignored.

### Patch Changes

- Updated dependencies [[`7f4a42d`](https://github.com/lemonmade/quilt/commit/7f4a42df646df777e3cdeb36f1664aec0b183102)]:
  - @quilted/graphql@3.5.0

## 0.2.12

### Patch Changes

- [`a2f9cbd`](https://github.com/lemonmade/quilt/commit/a2f9cbdee1f81b1fbc32d832c96511a194084a4b) Thanks [@lemonmade](https://github.com/lemonmade)! - More development dependency updates

## 0.2.11

### Patch Changes

- [`572db46`](https://github.com/lemonmade/quilt/commit/572db46a6034e279c19b54b066837d515235814f) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix missing GraphQL type export

## 0.2.10

### Patch Changes

- [`fa1c385`](https://github.com/lemonmade/quilt/commit/fa1c385b71aca6b0de663be2f0724f95d42293df) Thanks [@lemonmade](https://github.com/lemonmade)! - Remove `Other` type in favor of dedicated types for each unmatched object type

## 0.2.9

### Patch Changes

- [#821](https://github.com/lemonmade/quilt/pull/821) [`e1f5f2e`](https://github.com/lemonmade/quilt/commit/e1f5f2eb4a092ca97faa9a9124b34390731f99b9) Thanks [@lemonmade](https://github.com/lemonmade)! - Correctly handle AST parsing of union and interface types

- Updated dependencies [[`e1f5f2e`](https://github.com/lemonmade/quilt/commit/e1f5f2eb4a092ca97faa9a9124b34390731f99b9)]:
  - @quilted/graphql@3.3.5

## 0.2.8

### Patch Changes

- [`f775fdf`](https://github.com/lemonmade/quilt/commit/f775fdfb1a5d3473dd6f8d2ea9c66f96aa77606c) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix `__typename` inclusion in GraphQL types

## 0.2.7

### Patch Changes

- [`759b46c`](https://github.com/lemonmade/quilt/commit/759b46c6b47efb14889b9ac80c416893bf90e83e) Thanks [@lemonmade](https://github.com/lemonmade)! - Upgrade Vite and Vitest dependencies

## 0.2.6

### Patch Changes

- [`ea74e05`](https://github.com/lemonmade/quilt/commit/ea74e05eb95fc39009dfb22b16f1f9b0ce3dc6ee) Thanks [@lemonmade](https://github.com/lemonmade)! - Ignore `node_modules` directory for GraphQL types by default

## 0.2.5

### Patch Changes

- [`150d978`](https://github.com/lemonmade/quilt/commit/150d978cff37d6acb11317b3cf4fc28c9ca99560) Thanks [@lemonmade](https://github.com/lemonmade)! - Add `type` field to `GraphQLOperation` for determining the original operation type

- Updated dependencies [[`150d978`](https://github.com/lemonmade/quilt/commit/150d978cff37d6acb11317b3cf4fc28c9ca99560)]:
  - @quilted/graphql@3.3.0

## 0.2.4

### Patch Changes

- [`01945eb`](https://github.com/lemonmade/quilt/commit/01945ebd1b437abe878ee0386d727a749647c12c) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix schema generation for schemas with backticks

- [`f6bc262`](https://github.com/lemonmade/quilt/commit/f6bc262ea020a94a1ecc0de4cda8ef6d6371ee23) Thanks [@lemonmade](https://github.com/lemonmade)! - Add options to output GraphQL documents to a string, and to omit the source

- Updated dependencies [[`ab9d73b`](https://github.com/lemonmade/quilt/commit/ab9d73bd56c4f43d207a9f01e4a7265b4f953a40), [`729163a`](https://github.com/lemonmade/quilt/commit/729163a3270a3dcfc6ae55511c31dbf1a46715ca)]:
  - @quilted/graphql@3.2.0

## 0.2.3

### Patch Changes

- [`473928a`](https://github.com/lemonmade/quilt/commit/473928a44115f8c27521d66cfe68cc5e213c5a54) Thanks [@lemonmade](https://github.com/lemonmade)! - Update development dependencies

## 0.2.2

### Patch Changes

- [#714](https://github.com/lemonmade/quilt/pull/714) [`d4bda43`](https://github.com/lemonmade/quilt/commit/d4bda430900d0e4afd5ccecb04abe9ac81245486) Thanks [@lemonmade](https://github.com/lemonmade)! - Update GraphQL dependencies

- Updated dependencies [[`d4bda43`](https://github.com/lemonmade/quilt/commit/d4bda430900d0e4afd5ccecb04abe9ac81245486)]:
  - @quilted/graphql@3.0.2

## 0.2.1

### Patch Changes

- [`f85e7a59`](https://github.com/lemonmade/quilt/commit/f85e7a59e266010b0623d403b9971a984937a768) Thanks [@lemonmade](https://github.com/lemonmade)! - Update Rollup, Vite, and ESBuild

## 0.2.0

### Minor Changes

- [#645](https://github.com/lemonmade/quilt/pull/645) [`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca) Thanks [@lemonmade](https://github.com/lemonmade)! - Removed CommonJS support

  The `require` export condition is no longer provided by any package. Quilt only supports ESModules, so if you need to use the CommonJS version, you will need to pre-process Quilt’s output code on your own.

### Patch Changes

- [#645](https://github.com/lemonmade/quilt/pull/645) [`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca) Thanks [@lemonmade](https://github.com/lemonmade)! - Add dedicated Babel package

- Updated dependencies [[`302ed847`](https://github.com/lemonmade/quilt/commit/302ed8479f9c035ef39d48137de958dba50690ca), [`5d346a24`](https://github.com/lemonmade/quilt/commit/5d346a240ca95592c8623560ab1721935d6df1fa)]:
  - @quilted/graphql@3.0.0
  - @quilted/useful-types@2.0.0

## 0.1.7

### Patch Changes

- Updated dependencies [[`772fd3d1`](https://github.com/lemonmade/quilt/commit/772fd3d1ae845cf990c7b6c1fef0d92669dea660), [`055ffe19`](https://github.com/lemonmade/quilt/commit/055ffe19fdfde694d24f700d8cd8c7636491556a), [`055ffe19`](https://github.com/lemonmade/quilt/commit/055ffe19fdfde694d24f700d8cd8c7636491556a)]:
  - @quilted/graphql@2.0.0

## 0.1.6

### Patch Changes

- [`be6e9c40`](https://github.com/lemonmade/quilt/commit/be6e9c40daa76a6568767c58cb373c3de7015ca5) Thanks [@lemonmade](https://github.com/lemonmade)! - Update Rollup, Vite, and ESBuild dependencies

## 0.1.5

### Patch Changes

- [`bbdb541b`](https://github.com/lemonmade/quilt/commit/bbdb541bd0816554b7f7578967b6337ec15c5cf9) Thanks [@lemonmade](https://github.com/lemonmade)! - Add GraphQL manifest generation

## 0.1.4

### Patch Changes

- Updated dependencies [[`3bdd0dd3`](https://github.com/lemonmade/quilt/commit/3bdd0dd39654e64e52465c46aea95c7c06f2e1cb), [`9122cbbc`](https://github.com/lemonmade/quilt/commit/9122cbbce965bf5b432027e0707b2d619857fa67)]:
  - @quilted/graphql@1.0.0
  - @quilted/useful-types@1.0.0

## 0.1.3

### Patch Changes

- [`0a5e1036`](https://github.com/lemonmade/quilt/commit/0a5e10369e2687b967fdf36387f2c4c72e45b70e) Thanks [@lemonmade](https://github.com/lemonmade)! - Mark GraphQL variables as readonly

## 0.1.2

### Patch Changes

- [`345e40b7`](https://github.com/lemonmade/quilt/commit/345e40b73bbc95e23b6d2ecf822b2ea2a705363a) Thanks [@lemonmade](https://github.com/lemonmade)! - Update build dependencies

- [`039d6572`](https://github.com/lemonmade/quilt/commit/039d6572ffe0a16054fa52c67261fe163407c3df) Thanks [@lemonmade](https://github.com/lemonmade)! - Update Babel dependencies

- [`839c33f6`](https://github.com/lemonmade/quilt/commit/839c33f6d22a5db0d97989e8c6ef9fa049698182) Thanks [@lemonmade](https://github.com/lemonmade)! - Random assortment of other dependency updates

## 0.1.1

### Patch Changes

- Updated dependencies [[`553ff0fd`](https://github.com/lemonmade/quilt/commit/553ff0fd5b58ea6e788ad84dd6301b13210face9)]:
  - @quilted/graphql@0.6.0

## 0.5.1

### Patch Changes

- [`2b810f91`](https://github.com/lemonmade/quilt/commit/2b810f91dab9a1c30c06d40c0e8018d59ecb77b3) Thanks [@lemonmade](https://github.com/lemonmade)! - Support DocumentNodes in GraphQL fetch()

## 0.5.0

### Minor Changes

- [`350d2074`](https://github.com/lemonmade/quilt/commit/350d2074917e22bfa77ccad6bdcfe2f0f83ceb21) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve GraphQL types and HTTP fetch utility

## 0.4.61

### Patch Changes

- [`147f7984`](https://github.com/lemonmade/quilt/commit/147f798467b77b39b92b833efaeb8511bba0a6b7) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix duplicate custom scalar exports

## 0.4.60

### Patch Changes

- [`2f187348`](https://github.com/lemonmade/quilt/commit/2f1873489b508bf4333739e784d0f2139bdb33ed) Thanks [@lemonmade](https://github.com/lemonmade)! - Allow omiting custom scalar name when it matches the type name

- [`69402e99`](https://github.com/lemonmade/quilt/commit/69402e99ed3a8f4a08e3f4c948d8c8539de39812) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix custom scalar type generation

## 0.4.59

### Patch Changes

- [`7c4c416d`](https://github.com/lemonmade/quilt/commit/7c4c416d86624d24678485e6b6254bbbf73f203b) Thanks [@lemonmade](https://github.com/lemonmade)! - Support passing document source to simpleDocument

## 0.4.58

### Patch Changes

- [`8fac6a8d`](https://github.com/lemonmade/quilt/commit/8fac6a8d089dad2905ab9d4e1192d96b628a48eb) Thanks [@lemonmade](https://github.com/lemonmade)! - Simplify GraphQLVariableOptions type

## 0.4.57

### Patch Changes

- [#536](https://github.com/lemonmade/quilt/pull/536) [`cf6e2de1`](https://github.com/lemonmade/quilt/commit/cf6e2de186d8644fad9afcedda85c05002e909e1) Thanks [@lemonmade](https://github.com/lemonmade)! - Update to TypeScript 5.0

## 0.4.56

### Patch Changes

- [`59f08f2f`](https://github.com/lemonmade/quilt/commit/59f08f2f2ec344cb438b764e34fe62f8b0d40ebd) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix rollup plugin duplicate fragment imports

## 0.4.55

### Patch Changes

- [`be817feb`](https://github.com/lemonmade/quilt/commit/be817feb777fd056b3e868f62a2359df8c1d9e37) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix unnexpected files getting built by GraphQL type generator

## 0.4.54

### Patch Changes

- [`7978e6eb`](https://github.com/lemonmade/quilt/commit/7978e6eb62978b4ea970ceb4683d9f0a64040912) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix return value of GraphQL controller fetch

- [`7978e6eb`](https://github.com/lemonmade/quilt/commit/7978e6eb62978b4ea970ceb4683d9f0a64040912) Thanks [@lemonmade](https://github.com/lemonmade)! - Clean up schema type generation

## 0.4.53

### Patch Changes

- [`8dedbf8b`](https://github.com/lemonmade/quilt/commit/8dedbf8b263347577c534a57658de748387cb9c7) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix GraphQL test issues

## 0.4.52

### Patch Changes

- [`76e88c75`](https://github.com/lemonmade/quilt/commit/76e88c75d89e194e084d879392fb7a718197ccdf) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix typings for GraphQL utilities and add dedicated quilt entrypoint

## 0.4.51

### Patch Changes

- [`8f1d275b`](https://github.com/lemonmade/quilt/commit/8f1d275b6de0abbc6f61bcd5401555f6480eb474) Thanks [@lemonmade](https://github.com/lemonmade)! - Remove need for @babel/runtime peer dependency

## 0.4.50

### Patch Changes

- [`18edaf58`](https://github.com/lemonmade/quilt/commit/18edaf58aa66a8a138cbd36040d70cba373ccd6f) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve GraphQL types

## 0.4.49

### Patch Changes

- [#429](https://github.com/lemonmade/quilt/pull/429) [`69a5d2a1`](https://github.com/lemonmade/quilt/commit/69a5d2a1f9c2fe8d93be3157eb33506b0b8f7df7) Thanks [@lemonmade](https://github.com/lemonmade)! - Update all development dependencies to their latest versions

## 0.4.48

### Patch Changes

- [`734f60c8`](https://github.com/lemonmade/quilt/commit/734f60c8d94eb692d5e641392feeff3c20a9f29d) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix GraphQL schema types with simple projects

* [`5e64e711`](https://github.com/lemonmade/quilt/commit/5e64e711c881c2969e08f40be72f50352449fa6a) Thanks [@lemonmade](https://github.com/lemonmade)! - Add GraphQL schema output type

## 0.4.47

### Patch Changes

- [`b31472f4`](https://github.com/lemonmade/quilt/commit/b31472f45a3928f34163343351e5356312dffd67) Thanks [@lemonmade](https://github.com/lemonmade)! - Slightly better debugging of GraphQL type errors

## 0.4.46

### Patch Changes

- [`aeb9655b`](https://github.com/lemonmade/quilt/commit/aeb9655bccdcaea6a1474b7a53c70353ceda3af6) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix fragment-only GraphQL documents

## 0.4.45

### Patch Changes

- [`c5d05da9`](https://github.com/lemonmade/quilt/commit/c5d05da920c329191c90fe8aa2654958ec14293f) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix cross-platform node options for executables

## 0.4.44

### Patch Changes

- [`3e5cae74`](https://github.com/lemonmade/quilt/commit/3e5cae74ff923636cfdb371ca722b1473c617aa2) Thanks [@lemonmade](https://github.com/lemonmade)! - Only generate schema input types when needed

* [`6b18de9e`](https://github.com/lemonmade/quilt/commit/6b18de9e4ade25668bc81f2f9e3dc96b1fd82615) Thanks [@lemonmade](https://github.com/lemonmade)! - Upgrade @graphql-tools/schema

## 0.4.43

### Patch Changes

- [#390](https://github.com/lemonmade/quilt/pull/390) [`15cf0022`](https://github.com/lemonmade/quilt/commit/15cf00222e8109d9076b4e90c438429628c86095) Thanks [@lemonmade](https://github.com/lemonmade)! - Switch from binary => executable

## 0.4.42

### Patch Changes

- [`a12c3576`](https://github.com/lemonmade/quilt/commit/a12c357693b173461f51a35fb7efdd0a9267e471) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix more build issues

## 0.4.41

### Patch Changes

- [`0629288e`](https://github.com/lemonmade/quilt/commit/0629288ee4ba2e2ccfd73fbb216c3559e1a5c77e) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix missing package builds

## 0.4.40

### Patch Changes

- [#364](https://github.com/lemonmade/quilt/pull/364) [`4dc1808a`](https://github.com/lemonmade/quilt/commit/4dc1808a86d15e821b218b528617430cbd8b5b48) Thanks [@lemonmade](https://github.com/lemonmade)! - Update to simplified Quilt config

## 0.4.39

### Patch Changes

- [#359](https://github.com/lemonmade/quilt/pull/359) [`2eceac54`](https://github.com/lemonmade/quilt/commit/2eceac546fa3ee3e2c4d2887ab4a6a021acb52cd) Thanks [@lemonmade](https://github.com/lemonmade)! - Update TypeScript and ESLint to latest versions

## 0.4.38

### Patch Changes

- [#331](https://github.com/lemonmade/quilt/pull/331) [`efc54f75`](https://github.com/lemonmade/quilt/commit/efc54f75cb29ec4143a8e52f577edff518014a6b) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix React types in stricter package managers

## 0.4.37

### Patch Changes

- [`fbf35f12`](https://github.com/lemonmade/quilt/commit/fbf35f12cc5fe3d1da976e7fcd47898051620979) Thanks [@lemonmade](https://github.com/lemonmade)! - Allow passing abort signal to GraphQL fetch

## 0.4.36

### Patch Changes

- [`4c8feaac`](https://github.com/lemonmade/quilt/commit/4c8feaac8e42be19fd65954436c55377dd50a1f6) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix unnecessary requiring of GraphQL variables

## 0.4.35

### Patch Changes

- [#298](https://github.com/lemonmade/quilt/pull/298) [`86afb486`](https://github.com/lemonmade/quilt/commit/86afb486023848fba9daba81e98e3b0eeb0bfbb6) Thanks [@lemonmade](https://github.com/lemonmade)! - Simplify GraphQL libraries

## 0.4.34

### Patch Changes

- [`8a8c878b`](https://github.com/lemonmade/quilt/commit/8a8c878bd8d5214b56af3381d28c1769820d84d7) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix GraphQL document type generation CLI

* [`ce7faaf8`](https://github.com/lemonmade/quilt/commit/ce7faaf8199e88a59a0fba8b1ac19943f8294867) Thanks [@lemonmade](https://github.com/lemonmade)! - Print `Schema` type for schema `outputType` outputs

## 0.4.33

### Patch Changes

- [`4c8ca274`](https://github.com/lemonmade/quilt/commit/4c8ca274fe5b42b12c06f516f55a93733dfce415) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix passing `undefined` as the credential to `fetch()`

## 0.4.32

### Patch Changes

- [`ea331646`](https://github.com/lemonmade/quilt/commit/ea3316461bc42fe799e402a5635dd118e4a7e4a0) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve GraphQL fetch naming and type exports

## 0.4.31

### Patch Changes

- [`eb9f7d42`](https://github.com/lemonmade/quilt/commit/eb9f7d4271010a8edfd683d825e9d49cb8969c8e) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve usefulness of GraphQL client

* [#241](https://github.com/lemonmade/quilt/pull/241) [`04555fea`](https://github.com/lemonmade/quilt/commit/04555fea5652c30b27f146e10003e32fa16d66e8) Thanks [@lemonmade](https://github.com/lemonmade)! - Add react-query GraphQL hooks

## 0.4.30

### Patch Changes

- [`f6d7ae01`](https://github.com/lemonmade/quilt/commit/f6d7ae011e259a30a145cf80205143031c8223dd) Thanks [@lemonmade](https://github.com/lemonmade)! - Allow passing raw GraphQL query/ mutation strings

## 0.4.29

### Patch Changes

- [#228](https://github.com/lemonmade/quilt/pull/228) [`c7afc048`](https://github.com/lemonmade/quilt/commit/c7afc0486d37bc54da704c46cda1166690dda152) Thanks [@lemonmade](https://github.com/lemonmade)! - Upgrade to stricter typescript options

## 0.4.28

### Patch Changes

- [`28168cd4`](https://github.com/lemonmade/quilt/commit/28168cd475c8ed1f325494128c86eaa44f676cbe) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix GraphQL types not being regenerated on file changes

## 0.4.27

### Patch Changes

- [`52b01c2e`](https://github.com/lemonmade/quilt/commit/52b01c2e2fca99df929ae095d1be2748609c604b) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix type generation in multi-GraphQL project repos

## 0.4.26

### Patch Changes

- [`1f8ffd53`](https://github.com/lemonmade/quilt/commit/1f8ffd53ba84f893dd44ab0879d825b4f783910c) Thanks [@lemonmade](https://github.com/lemonmade)! - Reduce peer dependency warnings

* [#223](https://github.com/lemonmade/quilt/pull/223) [`7041e6be`](https://github.com/lemonmade/quilt/commit/7041e6be1b602efd6348ff6b377f07cf57e43f3c) Thanks [@lemonmade](https://github.com/lemonmade)! - Simplified GraphQL file loading

## 0.4.25

### Patch Changes

- [`78fe1682`](https://github.com/lemonmade/quilt/commit/78fe1682e3f258ffca719c7eaaeeac05031dfa80) Thanks [@lemonmade](https://github.com/lemonmade)! - Simplify craft and sewing-kit

## 0.4.24

### Patch Changes

- [`65db3731`](https://github.com/lemonmade/quilt/commit/65db37312192507643bafa672a29d8e63cce823f) Thanks [@lemonmade](https://github.com/lemonmade)! - Force another version bump

- Updated dependencies [[`65db3731`](https://github.com/lemonmade/quilt/commit/65db37312192507643bafa672a29d8e63cce823f)]:
  - @quilted/sewing-kit@0.2.23
  - @quilted/sewing-kit-jest@0.1.15
  - @quilted/sewing-kit-rollup@0.1.14
  - @quilted/sewing-kit-vite@0.1.11

## 0.4.23

### Patch Changes

- [`0735184`](https://github.com/lemonmade/quilt/commit/073518430d0fcabab7a2db9c76f8a69dac1fdea5) Thanks [@lemonmade](https://github.com/lemonmade)! - Publish new latest versions

- Updated dependencies [[`0735184`](https://github.com/lemonmade/quilt/commit/073518430d0fcabab7a2db9c76f8a69dac1fdea5)]:
  - @quilted/sewing-kit@0.2.22
  - @quilted/sewing-kit-jest@0.1.14
  - @quilted/sewing-kit-rollup@0.1.13
  - @quilted/sewing-kit-vite@0.1.10

## 0.4.22

### Patch Changes

- [`71213d5`](https://github.com/lemonmade/quilt/commit/71213d53f9aa19f537d08bd66e7120d8437416a2) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve GraphQL type generation for sewing-kit

## 0.4.21

### Patch Changes

- [#203](https://github.com/lemonmade/quilt/pull/203) [`2a5063f`](https://github.com/lemonmade/quilt/commit/2a5063fe8e949eaa7829dd5685901b67a06c09c8) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix test files being included in TypeScript output

- Updated dependencies [[`2a5063f`](https://github.com/lemonmade/quilt/commit/2a5063fe8e949eaa7829dd5685901b67a06c09c8)]:
  - @quilted/sewing-kit@0.2.20
  - @quilted/sewing-kit-jest@0.1.13
  - @quilted/sewing-kit-rollup@0.1.12
  - @quilted/sewing-kit-vite@0.1.9

## 0.4.20

### Patch Changes

- [`937a890`](https://github.com/lemonmade/quilt/commit/937a89009924a7b1d9e2a102028efd97928396e3) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve base TypeScript preset

- Updated dependencies [[`937a890`](https://github.com/lemonmade/quilt/commit/937a89009924a7b1d9e2a102028efd97928396e3)]:
  - @quilted/sewing-kit@0.2.19
  - @quilted/sewing-kit-jest@0.1.12
  - @quilted/sewing-kit-rollup@0.1.11
  - @quilted/sewing-kit-vite@0.1.8

## 0.4.19

### Patch Changes

- [`4d3d0fa`](https://github.com/lemonmade/quilt/commit/4d3d0fadd1dc4eedd88198506d4f05f446180430) Thanks [@lemonmade](https://github.com/lemonmade)! - Fix some type errors

## 0.4.18

### Patch Changes

- [#185](https://github.com/lemonmade/quilt/pull/185) [`3b9a758`](https://github.com/lemonmade/quilt/commit/3b9a758c5703aa63b93a736e33f88a3bfa393fb8) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve package entry declarations

- Updated dependencies [[`3b9a758`](https://github.com/lemonmade/quilt/commit/3b9a758c5703aa63b93a736e33f88a3bfa393fb8)]:
  - @quilted/sewing-kit@0.2.18
  - @quilted/sewing-kit-jest@0.1.11
  - @quilted/sewing-kit-rollup@0.1.10
  - @quilted/sewing-kit-vite@0.1.7

## 0.4.17

### Patch Changes

- [`fc1e551`](https://github.com/lemonmade/quilt/commit/fc1e551b6996626d9da8a7466244bcd95fe89a85) Thanks [@lemonmade](https://github.com/lemonmade)! - Use @quilted/quilt in GraphQL types through Craft

- Updated dependencies [[`6b1acfd`](https://github.com/lemonmade/quilt/commit/6b1acfd562f6e268c004ab31cfdeaa065696ca88)]:
  - @quilted/sewing-kit@0.2.16

## 0.4.16

### Patch Changes

- [#181](https://github.com/lemonmade/quilt/pull/181) [`c82cafa`](https://github.com/lemonmade/quilt/commit/c82cafa796feaba7221baed984f7e720b5601a62) Thanks [@lemonmade](https://github.com/lemonmade)! - Improve GraphQL configuration types

* [#181](https://github.com/lemonmade/quilt/pull/181) [`c82cafa`](https://github.com/lemonmade/quilt/commit/c82cafa796feaba7221baed984f7e720b5601a62) Thanks [@lemonmade](https://github.com/lemonmade)! - Always generate schema input types

## 0.4.15

### Patch Changes

- [`917ea19`](https://github.com/lemonmade/quilt/commit/917ea19edbd8ad210675b11ef7f2ebe0c33e0b3e) Thanks [@lemonmade](https://github.com/lemonmade)! - Fixed dependencies to support stricter pnpm-based project

- Updated dependencies [[`917ea19`](https://github.com/lemonmade/quilt/commit/917ea19edbd8ad210675b11ef7f2ebe0c33e0b3e)]:
  - @quilted/sewing-kit@0.2.14
  - @quilted/sewing-kit-jest@0.1.9
  - @quilted/sewing-kit-rollup@0.1.8
  - @quilted/sewing-kit-vite@0.1.3
