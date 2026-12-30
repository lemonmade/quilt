# Technology

Quilt is designed around three core technologies — Preact, TypeScript, and GraphQL — and tries to make using them together feel seamless.

You can build a Quilt project without leaning on all three, but Quilt’s APIs, templates, and tooling are tuned for the combination. These pages explain what each technology is, why Quilt chose it, and how Quilt integrates with it:

- **[Preact](./preact.md)**, the small, fast UI library that renders every Quilt app. Quilt includes a compatibility layer so most React libraries work too.
- **[TypeScript](./typescript.md)**, the language Quilt is written in, and the one it expects you to use. Quilt provides shared configuration and build support so types flow across your whole workspace.
- **[GraphQL](./graphql.md)**, an optional but first-class way to fetch data, with types generated from your queries.

For the development tools Quilt builds on — Vite, Rollup, Vitest, Prettier, and friends — see [Development tools](../tools.md). For the reasoning behind these choices, see Quilt’s [priorities](../priorities.md).
