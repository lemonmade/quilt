# Versioning

Quilt publishes each of its packages independently under the `@quilted` scope on npm, following semantic versioning, with most packages still in the `0.x` range.

## Independent package versions

Quilt is a monorepo of roughly forty packages, and each one has its own version number and changelog. A release of [`@quilted/preact-router`](/packages/preact-router) doesn’t bump [`@quilted/threads`](/packages/threads), for example. When a package picks up a new version of another Quilt package it depends on, its changelog lists those updated dependencies, so you can trace changes through umbrella packages like [`@quilted/quilt`](/packages/quilt).

Every package has a `CHANGELOG.md` in its directory of the [Quilt repository](https://github.com/lemonmade/quilt). Changelog entries link to the pull request and commit for each change.

## What version numbers mean

Quilt follows [semantic versioning](https://semver.org), with the usual rules for packages that haven’t reached `1.0`.

### Packages below `1.0`

Most Quilt packages, including `@quilted/quilt`, `@quilted/vite`, `@quilted/rollup`, and all the `@quilted/preact-*` packages, have a `0.x` version. For these packages:

- A **minor** release (for example, `0.10.x` → `0.11.0`) can contain breaking changes.
- A **patch** release (for example, `0.10.4` → `0.10.5`) is intended for fixes and additive changes.

> [!WARNING]
> Quilt is still evolving quickly. Breaking changes are called out in each changelog entry, but a few have shipped in patch releases of `0.x` packages. Read the changelog before upgrading, and lean on [type checking](./features/type-checking.md) to catch API changes.

The `^` ranges package managers add by default are a good fit for `0.x` packages: `^0.10.0` accepts any `0.10.x` release, but not `0.11.0`.

### Packages at `1.0` and above

A handful of packages have stable, semver-major versions, where breaking changes only ship in a new major version:

| Package                                           | Version line |
| ------------------------------------------------- | ------------ |
| [`@quilted/events`](/packages/events)             | `2.x`        |
| [`@quilted/graphql`](/packages/graphql)           | `3.x`        |
| [`@quilted/threads`](/packages/threads)           | `4.x`        |
| [`@quilted/useful-types`](/packages/useful-types) | `2.x`        |
| [`@quilted/react-query`](/packages/react-query)   | `1.x`        |
| [`@quilted/react`](/packages/react)               | `19.x`       |
| [`@quilted/react-dom`](/packages/react-dom)       | `19.x`       |

`@quilted/react` and `@quilted/react-dom` are a special case. They re-export Preact under the React package names (see [Preact](./technology/preact.md#using-react-libraries)), and their major version tracks the React major version they stand in for, so libraries with a `react@^19` peer dependency accept them.

## How releases happen

Quilt uses [Changesets](https://github.com/changesets/changesets) to manage versions and changelogs:

1. Every pull request that changes a published package includes a changeset: a small Markdown file in the `.changeset` directory, created with `pnpm changeset`, that names the affected packages, the kind of bump (patch, minor, or major), and a description of the change. A bot comments on pull requests that touch package source without one.
2. When changes land on `main`, the Changesets GitHub Action opens (or updates) a **“Publish packages”** pull request that applies all pending changesets: it bumps versions, updates dependent packages, and writes changelog entries.
3. Merging that pull request publishes the new versions to npm.

Packages are published from CI using npm trusted publishing, with [provenance attestations](https://docs.npmjs.com/generating-provenance-statements).

### Preview versions

While a “Publish packages” pull request is open, CI also publishes snapshot builds of the pending changes to npm under the `preview` dist-tag. If you want to try an unreleased fix, you can install it with the tag:

```bash
pnpm add @quilted/quilt@preview
```

> [!NOTE]
> Preview versions are snapshots of in-progress work. Use them to test a fix, not in production.

## Contributing a change

If you’re contributing to Quilt, run `pnpm changeset` from the repository root after making your change, pick the packages you touched, and edit the generated file to explain what changed and why. Changes that only affect documentation, tests, or repository tooling don’t need a changeset. See [`CONTRIBUTING.md`](https://github.com/lemonmade/quilt/blob/main/CONTRIBUTING.md) for more.
