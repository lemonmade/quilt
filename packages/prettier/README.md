# `@quilted/prettier`

The shared Prettier configuration for Quilt projects: single quotes, trailing commas, no bracket spacing, and parentheses around every arrow function argument.

## Installation

```bash
# npm
npm install @quilted/prettier prettier --save-dev
# pnpm
pnpm add --save-dev @quilted/prettier prettier
# yarn
yarn add @quilted/prettier prettier --dev
```

Projects made with `pnpm create @quilted` don’t install this package. The workspace template copies the same options straight into its root `package.json` instead, so you can change them freely.

## Usage

Reference the package by name from the `prettier` field in your root `package.json`:

```json
{
  "prettier": "@quilted/prettier"
}
```

The configuration sets these options, and leaves everything else at Prettier’s defaults:

```js
module.exports = {
  arrowParens: 'always',
  bracketSpacing: false,
  singleQuote: true,
  trailingComma: 'all',
};
```

To override some of them, import the package from a [Prettier config file](https://prettier.io/docs/en/configuration.html) and spread it:

```js
// prettier.config.cjs
module.exports = {
  ...require('@quilted/prettier'),
  printWidth: 100,
};
```

Then add `format` and `lint` scripts:

```json
{
  "scripts": {
    "format": "prettier --write --cache .",
    "lint": "prettier --check --cache ."
  }
}
```

## Learn more

- [Linting and formatting](../../documentation/features/linting.md)
