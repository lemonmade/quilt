# Priorities

The design priorities behind Quilt, in order of importance, and the tradeoffs each one asks you to accept.

My name is [Chris Sauve](https://github.com/lemonmade), and I wrote Quilt. The framework is a generalization of patterns I worked on over the years, primarily while building [Shopify’s](https://shopify.com) merchant admin and checkout applications. I hope you like Quilt, but it has an opinionated design that not everyone will like. It has also focused on a few design goals that make it well suited for some projects, and poorly suited for others.

This document outlines the priorities that were chosen, and some examples of how those decisions affect developers using Quilt. These priorities are listed in descending order of importance; when they are in conflict, we try to prefer the priority listed first.

## Performance

Quilt wants to give you all the core capabilities you need to build even the most complex projects, but does not want to force end users to pay the cost of that convenience.

When using Quilt, you only ship what you actually use. Even if you build an app that uses routing, async loading, HTML management, and localization, Quilt only contributes about 20 KB of bundle size (minified and compressed), and that includes [Preact](./technology/preact.md)!

Building a performance-focused framework in JavaScript is not easy, and it comes with some tradeoffs you should consider:

- Quilt builds your projects in multiple formats to produce the smallest end-user bundle sizes. For example, when you build an app, Quilt builds your browser assets once for each [group of browsers](./projects/apps/browser.md#browser-targets) you target. These builds are smaller and faster for users, but take more time to produce, and take up more storage space on your deployment platform.
- Quilt uses [Preact instead of React](./technology/preact.md), because the “real” React is several times larger than Preact. Quilt uses a special setup that should make most packages targeting React work just fine in your project, but you may still run into compatibility mismatches in some cases.
- When using Quilt, you generally need to explicitly opt in to using some features, rather than them being enabled automatically. For example, features like [routing](./features/routing.md), [HTML document management](./features/html.md), and [localization](./features/localization.md) require you to render components or provide context in your app in order to be enabled.

## Type safety

In my experience, type safety is critical for projects as they get complicated, and especially as multiple developers start contributing. I also find that I personally benefit from the structure of starting with a type system to describe the important parts of a particular technical domain, before filling out an implementation that satisfies the types.

Quilt tries to deliver excellent support for using [TypeScript](./technology/typescript.md) across your project. Quilt is authored in TypeScript, so you get excellent TypeScript types for all of its APIs. Quilt also builds [type declarations for your own packages](./projects/packages/builds.md#typescript-declarations-build).

Not everyone likes types in general, or TypeScript specifically. They can sometimes make code more verbose, and can add a higher barrier to entry for contributions. You’ll also need some additional configuration files in your project to manage TypeScript.

Here are a few of the impacts of focusing on strong type safety in Quilt:

- Some API patterns you may be familiar with in other web frameworks are not available in Quilt because they can’t be made type safe. For example, Quilt’s router has no named route parameters (like `/users/:id`) that get collected into an untyped `params` object. Instead, a route reads the part of the URL it matched, and passes it to your components as typed props. See [routing](./features/routing.md#reading-parts-of-the-pathname-as-parameters).
- Quilt has its own version of some popular community libraries to provide type-safe implementations. Quilt has its own [GraphQL type generation](./features/graphql.md), instead of using a tool like [GraphQL Codegen](https://the-guild.dev/graphql/codegen), in order to provide automatic type safety for usage of GraphQL documents in runtime and test code.

## Component-first

Quilt’s runtime features are exposed as components, hooks, and context, rather than as configuration files or special exports. You set the page title by rendering `<Title>`, set a status code by rendering `<ResponseStatus>`, declare routes with `<Routes>` or `useRoutes()`, and split code with `AsyncComponent`. Every component in your app has the same capabilities: there are no “page” or “layout” components that get special treatment.

This means you can compose features however you like. A component deep in your tree can decide the response should be a `404`, a route can be defined conditionally based on data you fetched, and the same component can be reused in several places without any framework-specific wiring. The tradeoff is that Quilt can’t discover these details ahead of time, like a framework with file-based routing could. For example, Quilt doesn’t know your app’s routes until it renders them.

## Flexibility

Quilt generates the boring parts of a project for you, but lets you take over any of them. An app doesn’t need a browser or server entry: Quilt can create both from your `App` component. As soon as you need more control, you can write your own [browser entry](./projects/apps/browser.md#browser-entrypoint) or [server](./projects/apps/server.md), and Quilt uses yours instead.

The server you write is a regular [Hono](./integrations/hono.md) app, so you can add API routes, middleware, or anything else Hono supports next to your server-rendered pages. The same server can be built for Node.js, [Cloudflare](./deploy/cloudflare.md), or other runtimes by swapping a build option.

## Explicitness

Quilt prefers code that says what it does over conventions you have to memorize. Features are off until you use them, and the templates show the full setup, like the `QuiltFrameworkContext` that provides navigation and localization, or the headers your server sets on each response, instead of hiding it inside the framework.

This makes Quilt projects a bit more verbose than projects in some other frameworks, but it means you can read your app’s entry files and understand exactly what is running.

## Match community best practices

Quilt tries to use the same tools and standards as the rest of the JavaScript ecosystem, instead of inventing its own. Projects are configured with standard `package.json`, `tsconfig.json`, `vite.config.js`, and `rollup.config.js` files, and Quilt’s build tools are plugins for [Vite](./build-tools/vite.md) and [Rollup](./build-tools/rollup.md). Servers use the web-standard `Request` and `Response` objects. Tests run with [Vitest](./build-tools/vitest.md), and formatting uses [Prettier](./features/linting.md).

When the community already has a good answer to a problem, Quilt integrates with it rather than replacing it.

## Small-but-mighty

Quilt aims to provide a small set of curated tools that pack a serious punch, but that you can easily replace as your project evolves. Each feature lives in its own package, so you can use Quilt’s router without its localization library, and you only pay for the packages you import. The [development tools](./tools.md) Quilt sets up are ones you can swap out for others when your needs change.
