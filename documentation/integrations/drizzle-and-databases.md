# Databases and Drizzle

Query a database from your Quilt server with [Drizzle ORM](https://orm.drizzle.team) (or any database client), and get the results into your server-rendered Preact app without shipping database code to the browser.

Quilt doesn't include a database layer, and doesn't need one. Your app server is a regular [Hono](./hono.md) app, so any Node- or Workers-compatible database client works. This guide focuses on the Quilt-specific part: the boundary between server-only code and your universal `App` component, and the ways to get data across it.

The examples use Drizzle with SQLite (through [libSQL](https://github.com/tursodatabase/libsql)), but the patterns apply to any ORM or query builder.

## Install

```bash
pnpm add drizzle-orm @libsql/client
pnpm add --save-dev drizzle-kit
```

## Keep database code on the server

Your `App.tsx` and everything it imports are bundled for the browser. Your `server.tsx` and anything imported only from it are not. Put your schema and client in a server-only directory:

```ts title="server/database/schema.ts"
import {sqliteTable, integer, text} from 'drizzle-orm/sqlite-core';

export const posts = sqliteTable('posts', {
  id: integer('id').primaryKey({autoIncrement: true}),
  title: text('title').notNull(),
  createdAt: integer('created_at', {mode: 'timestamp'}).notNull(),
});

export type Post = typeof posts.$inferSelect;
```

```ts title="server/database.ts"
import {drizzle} from 'drizzle-orm/libsql';
import {createClient} from '@libsql/client';

import * as schema from './database/schema.ts';

export const db = drizzle(
  createClient({url: process.env.DATABASE_URL ?? 'file:local.db'}),
  {schema},
);

export {schema};
```

Components can still use the `Post` _type_. A type-only import is erased at build time, so it never pulls the database client into the browser bundle:

```ts
import type {Post} from '../../server/database/schema.ts';
```

> [!WARNING]
> A regular (non-`type`) import of `server/database.ts` from any component would bundle your database client, and possibly credentials read at module scope, into the browser build. Only import it from server code.

## Pass data from the server to your app

The simplest pattern is to load data in the Hono route handler and hand it to the app through **serialization**. Pass `serializations` to `renderAppToHTMLResponse()`, and read the value in any component with `useSerialized()`:

```tsx title="server.tsx"
import {Hono} from 'hono';
import {desc} from 'drizzle-orm';
import {renderAppToHTMLResponse} from '@quilted/quilt/server';
import {BrowserAssets} from 'quilt:module/assets';

const app = new Hono();
const assets = new BrowserAssets();

app.get('/', async (c) => {
  const request = c.req.raw;

  const [{App}, {db, schema}] = await Promise.all([
    import('./App.tsx'),
    import('./server/database.ts'),
  ]);

  const posts = await db
    .select()
    .from(schema.posts)
    .orderBy(desc(schema.posts.createdAt))
    .limit(20);

  return renderAppToHTMLResponse(<App />, {
    request,
    assets,
    serializations: [['app:posts', posts]],
  });
});

export default app;
```

```tsx title="features/posts/PostList.tsx"
import {useSerialized} from '@quilted/quilt/browser';
import type {Post} from '../../server/database/schema.ts';

export function PostList() {
  const posts = useSerialized<Post[] | undefined>('app:posts') ?? [];

  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>
          {post.title}{' '}
          <time dateTime={post.createdAt.toISOString()}>
            {post.createdAt.toLocaleDateString()}
          </time>
        </li>
      ))}
    </ul>
  );
}
```

On the server, `useSerialized()` reads the value you passed in. Quilt then writes it into the HTML as a `<script type="quilt/serialization">` tag, and in the browser `useSerialized()` reads it back during hydration, so both renders see the same data. Quilt's serializer preserves `Date`, `Map`, `Set`, `URL`, and `RegExp` values, so `post.createdAt` is still a `Date` in the browser.

This pattern works best for data tied to the initial page load. Serialized data doesn't update on client-side navigation. For data that changes as users navigate, use an API, as described next.

## Use an API for client-side updates

When the browser needs fresh data after the first load, expose it from your Hono server and fetch it with a data library:

- **[tRPC](./trpc.md):** call `db` from your procedures. During server rendering, `createDirectClient()` runs them in-process, and in the browser they go over HTTP.
- **[GraphQL](./graphql.md):** call `db` from your resolvers. Quilt's resolver builder accepts a context type for exactly this:

  ```ts title="server/graphql.ts"
  import {graphql} from 'graphql';
  import {createGraphQLResolverBuilder} from '@quilted/quilt/graphql/server';

  import {db, schema} from './database.ts';
  import type {Schema} from '../graphql/schema.ts';

  interface GraphQLContext {
    db: typeof db;
  }

  const {createQueryResolver} = createGraphQLResolverBuilder<
    Schema,
    {},
    GraphQLContext
  >();

  const Query = createQueryResolver({
    posts: (_, __, {db}) => db.select().from(schema.posts),
  });

  // ...then pass `contextValue: {db}` to `graphql({schema, source, contextValue})`.
  ```

- **[TanStack Query](./tanstack-query.md):** add JSON routes like `app.get('/api/posts', ...)` and query them with `useSuspenseQuery()`.

## Writes with plain forms

For simple mutations, a regular HTML form posting to a Hono route works with no client JavaScript at all:

```tsx title="server.tsx"
app.post('/posts', async (c) => {
  const form = await c.req.formData();
  const title = String(form.get('title') ?? '').trim();

  if (title) {
    const {db, schema} = await import('./server/database.ts');
    await db.insert(schema.posts).values({title, createdAt: new Date()});
  }

  return c.redirect('/', 303);
});
```

```tsx title="features/posts/NewPost.tsx"
export function NewPost() {
  return (
    <form method="post" action="/posts">
      <input name="title" required />
      <button type="submit">Add post</button>
    </form>
  );
}
```

## Cloudflare D1

On [Cloudflare Workers](./cloudflare.md), use Drizzle's D1 driver with the binding from `c.env`. Create the client per request, because bindings arrive with each request:

```tsx title="server.tsx"
import {Hono} from 'hono';
import {drizzle} from 'drizzle-orm/d1';
import type {D1Database} from '@cloudflare/workers-types';

import * as schema from './server/database/schema.ts';

const app = new Hono<{Bindings: {DB: D1Database}}>();

app.get('/api/posts', async (c) => {
  const db = drizzle(c.env.DB, {schema});
  return c.json(await db.select().from(schema.posts));
});
```

## Gotchas

- **Serialized data is public.** Everything you pass to `serializations` ends up in the HTML. Select only the columns the page needs, and never serialize secrets, password hashes, or other users' private data.
- **Bindings aren't available in `pnpm develop` on Cloudflare.** Quilt's dev server runs on Node, so use a local database (like a libSQL file) in development, or test against `wrangler dev`.
- **Pick a serialization ID per dataset.** IDs share a namespace with Quilt's own serializations (which use the `quilt:` prefix), so prefix yours too, for example `app:posts`.
- **Migrations are up to you.** Run `drizzle-kit` (or your migration tool) as part of deployment. Quilt's build doesn't touch your database.

## Next steps

- Read the [Drizzle docs](https://orm.drizzle.team/docs/overview) for queries, relations, and migrations.
- Learn more about [serializing data](../features/html.md#serializing-data-from-the-server-to-the-browser) in Quilt.
- Choose an API layer: [tRPC](./trpc.md), [GraphQL](./graphql.md), or [TanStack Query](./tanstack-query.md).
