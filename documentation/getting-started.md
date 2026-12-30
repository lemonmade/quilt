# Getting started

Create your first Quilt app, package, or server in a couple of minutes with the `@quilted/create` command.

Quilt lets you build projects as simple as a single web application, all the way up to a workspace filled with multiple [apps, packages, and backend services](./projects/README.md). Regardless of the size of the project, the easiest way to get started is [`@quilted/create`](/packages/create). This guide covers the most common “shapes” of projects you can create with it.

## Before you begin

There are two things you’ll need before you create your first project:

- **A modern version of [Node.js](https://nodejs.org/en/)**. Quilt’s project templates require Node.js `20.19` or later on the 20.x line, `22.12` or later on the 22.x line, or any version from `24.0` onward. We recommend the latest [long-term support release](https://nodejs.org/en/about/previous-releases); new workspaces include an `.nvmrc` file that pins a Node 24 release. If you don’t know how to manage your Node.js version, try [`nvm`](https://github.com/nvm-sh/nvm) or [`fnm`](https://github.com/Schniz/fnm).

  Run `node --version` to check which version you have.

- **A package manager**. Quilt’s templates and documentation use [pnpm](https://pnpm.io), and we recommend it: it’s fast, takes up less space on disk, and produces a strict installation that enforces good dependency hygiene. `@quilted/create` can also set up projects for [npm](https://docs.npmjs.com/about-npm) or [yarn](https://yarnpkg.com).

You’ve now got the tools you need. Open your favorite terminal, go to the directory where you’d like to create your new project, and follow the instructions below.

## Creating an app

A [Quilt app](./projects/apps/README.md) is a web application, rendered on the server and hydrated in the browser. To create one, run:

```bash
pnpm create @quilted app
```

You can also use `npm create @quilted app` or `yarn create @quilted app`.

This command downloads [`@quilted/create`](/packages/create) and runs it. It will ask you a few questions about your app:

- What **name** you want to use for the app
- Which [**template**](#app-templates) you want to start from
- If you aren’t already in a workspace, whether to create the app as a **monorepo** with room for more projects (the app goes in an `app` directory), or as a single-project repository
- If you aren’t already in a workspace, which **extra tools** to configure: a VSCode settings folder, and a GitHub Actions CI workflow

If you run this command from a workspace that already has a `pnpm-workspace.yaml` file, the new app is added alongside your existing projects instead.

Once the command finishes, it installs your dependencies and prints the steps needed to start your app’s development server. From your app’s directory, run:

```bash
pnpm develop
```

This starts a hot-reloading development server powered by Vite. See [Developing apps](./features/developing/apps.md) for what happens behind the scenes.

> [!TIP]
> Every question can also be answered with a flag, which is handy for scripts. Run `pnpm create @quilted app --help` to see them all, or pass `--yes` to accept the defaults.

Your new project also comes with scripts for [building](./projects/apps/README.md), testing, [linting](./features/linting.md), and [type-checking](./features/type-checking.md). When you’re ready to share your app with the world, follow one of the [deployment guides](./deploy/node.md).

### App templates

`@quilted/create` can start your app from one of these templates (pass `--template <name>` to skip the question):

- **The basics** (`basic`) is a good starting point for most projects. It includes a minimal file structure with [routing](./features/routing.md), [HTML document management](./features/html.md), a test setup, and a `server.tsx` file you can customize with your own API routes.

- **GraphQL** (`graphql`) adds a type-safe [GraphQL](./technology/graphql.md) API, served by your app’s server, with queries made through Quilt’s own GraphQL hooks.

- **tRPC** (`trpc`) adds a type-safe [tRPC](./integrations/trpc.md) API, served by your app’s server, with queries made through [`@tanstack/react-query`](https://tanstack.com/query/latest).

- **Empty** (`empty`) is a minimal Preact app that is ready to develop and deploy, but doesn’t use any of Quilt’s runtime libraries. Use it as a blank slate when you want to bring your own libraries for routing, data loading, and state management.

Unless you pick the empty template, your application gets all of Quilt’s tools for building fast, flexible applications: [server-side rendering](./features/server-rendering.md), [async loading](./features/async.md), managing [HTML](./features/html.md) and [HTTP](./features/http.md), [localization](./features/localization.md), and more.

## Creating a package

A [Quilt package](./projects/packages/README.md) is code meant to be shared with other projects. Packages are often published to a registry like npm, but can also be private, for use by other projects in the same repository. Quilt uses itself to build and test all of its own packages.

To create a package, run:

```bash
pnpm create @quilted package
```

`@quilted/create` will ask you a few questions about the package:

- What **name** you want to use for the package. If you intend to publish it with a [scoped name](https://docs.npmjs.com/about-scopes), include the scope (for example, `@my-team/my-package`).
- A short **description** of what the package does
- Whether you will **publish** the package for use in other projects

If your package will include Preact or React components, pass the `--react` flag to add React-compatible peer dependencies to the new package.

Once you generate a package, `@quilted/create` points out a few keys in the new `package.json` you should fill in. After that, you’re ready to [build](./projects/packages/builds.md), test, lint, and type-check it.

### Using a new package inside a monorepo

If you have a monorepo, you likely want to import your new package from another project in your repository. To do so, take a few more steps.

In the project that depends on your new package, add the dependency to its `package.json`. Quilt recommends `devDependencies`, because Quilt’s server builds bundle development dependencies into their output by default, while leaving `dependencies` to be installed at runtime:

```jsonc title="app/package.json"
{
  "devDependencies": {
    // Use the name of your new package
    "my-new-package": "workspace:*",
  },
}
```

Quilt also uses [TypeScript project references](https://www.typescriptlang.org/docs/handbook/project-references.html) to type-check multi-project workspaces. In the project that depends on your new package, add it to the `references` array in its `tsconfig.json`:

```jsonc title="app/tsconfig.json"
{
  "references": [
    // Use the relative path from this tsconfig.json to the new package
    {"path": "../packages/my-new-package"},
  ],
}
```

`@quilted/create` already added the new package to your root `tsconfig.json` and your workspace configuration. Finally, from the root of your repository, install dependencies to link everything together:

```bash
pnpm install
```

See [Type checking](./features/type-checking.md) for more on how project references work in Quilt.

## Creating a server

A [Quilt service](./projects/services/README.md) is code that runs on the backend, usually an HTTP server that returns HTML or JSON responses. Quilt services are built around [Hono](https://hono.dev).

To create one, run:

```bash
pnpm create @quilted server
```

`@quilted/create` will ask you for:

- What **name** you want to use for the service. We recommend a dash-case name, since it’s also used as the default directory name.
- What **entry** file to use for the service.

The new service starts with a single Hono app:

```ts title="server.ts"
import {Hono} from 'hono';

const app = new Hono();

app.get('/', () => new Response('Hello, world!'));

export default app;
```

Once you generate a service, you’re ready to [build and run it](./projects/services/README.md). See [Developing services](./features/developing/services.md) for a local development workflow.

## Creating a module

`@quilted/create` supports one more kind of project: a **module**, a standalone JavaScript file built for browsers (for example, a script you embed on another site).

```bash
pnpm create @quilted module
```

See [Workspaces and projects](./projects/README.md) for how modules fit alongside apps, packages, and services.

## Need help?

Did this guide not leave you with a working project? Are you unsure of what to do next? We’d really appreciate you [raising an issue](https://github.com/lemonmade/quilt/issues/new) so we can help you out, and so we can make getting started with Quilt smoother for others.
