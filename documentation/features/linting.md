# Linting and formatting

Quilt projects check code style with [Prettier](https://prettier.io), and leave room for you to add any other linter your team prefers.

## What the `lint` command does

When you create a new workspace with [`@quilted/create`](../getting-started.md), the root `package.json` gets two scripts that run Prettier over the whole repository:

```json title="package.json"
{
  "scripts": {
    "format": "prettier --write --cache .",
    "lint": "prettier --check --cache ."
  }
}
```

- `pnpm lint` checks that every file is formatted, and fails if any are not. This is the command to run in CI.
- `pnpm format` rewrites files in place so they match your Prettier configuration.

Both commands use Prettier’s `--cache` flag, so repeat runs only look at files that changed.

> [!NOTE]
> Quilt doesn’t ship an ESLint configuration. The `lint` script is purely a formatting check. If you want static analysis rules, add ESLint (or another linter) yourself and extend the `lint` script to run it alongside Prettier.

## Prettier configuration

The workspace template writes Quilt’s preferred Prettier options directly into the root `package.json`:

```json title="package.json"
{
  "prettier": {
    "arrowParens": "always",
    "bracketSpacing": false,
    "singleQuote": true,
    "trailingComma": "all"
  }
}
```

These are the same options published as [`@quilted/prettier`](/packages/prettier). If you’d rather depend on the shared configuration than copy it, install the package and reference it by name:

```json title="package.json"
{
  "prettier": "@quilted/prettier"
}
```

This is how the Quilt repository itself is configured.

### Ignoring files

The workspace template also adds a `.prettierignore` so Prettier skips installed dependencies and build output:

```text title=".prettierignore"
# Dependencies
node_modules/
pnpm-lock.yaml

# Build outputs
.quilt/
build/
bin/
```

The GraphQL app template adds generated files (`*.graphql.d.ts` and `graphql/schema.ts`) to this list, since they are rewritten every time types are generated.

## Editor integration

When you create a new workspace, `@quilted/create` asks which extra tools to configure. Choosing **VSCode** (or passing `--extras vscode`) adds a `.vscode/settings.json` that formats on save with the Prettier extension, and recommends installing it:

```json title=".vscode/settings.json"
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "typescript.tsdk": "node_modules/typescript/lib"
}
```

## Running in CI

Choosing **GitHub** (or passing `--extras github`) adds a GitHub Actions workflow (`.github/workflows/ci.yml`) with a dedicated lint job that runs `pnpm run lint`, next to jobs for [type checking](./type-checking.md), unit tests, and builds.
