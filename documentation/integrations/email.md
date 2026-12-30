# Email

Write transactional emails as Preact components with `@quilted/preact-email`, then render each one to HTML, plain text, and metadata (subject, sender, recipients) that you can hand to any email provider.

Emails are a lot like web pages: they're HTML, they use your app's data, and they benefit from components. `@quilted/preact-email` lets components declare the email's metadata with hooks, the same way Quilt components declare a page's [title](../features/html.md) or [HTTP headers](../features/http.md). A single `renderEmail()` call collects everything.

## Install

```bash
pnpm add @quilted/preact-email
```

## Write an email component

Use the hooks from `@quilted/preact-email` to set metadata from inside the component tree:

| Hook                        | Sets                                                                |
| --------------------------- | ------------------------------------------------------------------- |
| `useSubject(subject)`       | The subject line                                                    |
| `useSender(sender)`         | The sender, as an email string or `{email, name}`                   |
| `useSendTo(emails)`         | `to` recipients (a string or an array)                              |
| `useSendCC(emails)`         | `cc` recipients                                                     |
| `useSendBCC(emails)`        | `bcc` recipients                                                    |
| `usePlainTextContent(text)` | The plain-text alternative, as a string or a function returning one |

```tsx title="emails/WelcomeEmail.tsx"
import {
  useSubject,
  useSender,
  useSendTo,
  usePlainTextContent,
} from '@quilted/preact-email';

export interface WelcomeEmailProps {
  name: string;
  email: string;
  dashboardURL: string;
}

export function WelcomeEmail({name, email, dashboardURL}: WelcomeEmailProps) {
  useSubject(`Welcome aboard, ${name}!`);
  useSender({email: 'hello@example.com', name: 'The Example Team'});
  useSendTo(email);
  usePlainTextContent(
    `Hi ${name}, thanks for signing up! Get started: ${dashboardURL}`,
  );

  return (
    <table width="100%" cellPadding={0} cellSpacing={0}>
      <tr>
        <td style={{fontFamily: 'sans-serif', padding: '24px'}}>
          <h1 style={{fontSize: '24px'}}>Hi {name} 👋</h1>
          <p>Thanks for signing up. Your dashboard is ready.</p>
          <a
            href={dashboardURL}
            style={{
              background: '#5b21b6',
              color: '#ffffff',
              padding: '12px 20px',
              borderRadius: '6px',
              textDecoration: 'none',
            }}
          >
            Open your dashboard
          </a>
        </td>
      </tr>
    </table>
  );
}
```

> [!TIP]
> Most email clients ignore `<style>` blocks and external stylesheets, so use inline `style` props and table layouts. Quilt's CSS pipeline doesn't apply to rendered emails.

## Render and send it

Call `renderEmail()` from `@quilted/preact-email/server` in your server code. It renders the component with Preact's async renderer (so components can suspend), wraps the result in an XHTML document, and returns the collected metadata alongside it:

```tsx title="server.tsx"
import {Hono} from 'hono';
import {renderEmail} from '@quilted/preact-email/server';

import {WelcomeEmail} from './emails/WelcomeEmail.tsx';

const app = new Hono();

app.post('/api/signup', async (c) => {
  const {name, email} = await c.req.json();

  // ...create the account

  const {subject, sender, to, cc, bcc, html, plainText} = await renderEmail(
    <WelcomeEmail
      name={name}
      email={email}
      dashboardURL={new URL('/dashboard', c.req.url).href}
    />,
    {locale: 'en'},
  );

  // Send with any provider's HTTP API. This shape is illustrative.
  await fetch('https://api.your-email-provider.com/send', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      from: sender,
      to,
      cc,
      bcc,
      subject,
      html,
      text: plainText,
    }),
  });

  return c.json({ok: true});
});

export default app;
```

`renderEmail()` returns:

- `html`: the full document, including any `<title>`, `<meta>`, and `<link>` elements and `<html>` or `<body>` attributes set by components.
- `subject`, `sender` (always normalized to `{email, name?}`), `to`, `cc`, and `bcc`: whatever the hooks set, or `undefined`.
- `plainText`: the plain-text alternative, if one was set.

The optional `locale` (default `'en'`) sets the locale on the browser details that components can read during the render. Note that it doesn't add a `lang` attribute to the document. Use `useHTMLAttributes({lang})` for that.

## Reusing app components

Email rendering provides the same browser-details context that Quilt's HTML hooks use, so head-related hooks like `useTitle()` and `useHTMLAttributes()` from `@quilted/quilt/browser` work inside emails. That means you can share small presentational components between your app and your emails.

Request-specific APIs aren't available, though. There's no incoming request when you render an email, so anything that reads the request URL or cookies throws.

## Gotchas

- **Render on the server only.** Import `renderEmail()` from server code, never from your `App` component tree, so email templates and the renderer stay out of your browser bundles.
- **Effects don't run.** Like server rendering, email rendering never runs `useEffect()`. Everything must be computable during render, or loaded through suspense.
- **The last value wins.** If multiple components call the same hook (for example, two `useSubject()` calls), whichever renders last sets the value.
- **Preview emails during development.** Add a development-only Hono route that responds with `new Response(html, {headers: {'Content-Type': 'text/html'}})` to look at an email in your browser while you build it.

## Next steps

- Learn how components shape the [HTML document](../features/html.md) and the [HTTP response](../features/http.md).
- Send email from a [Hono](./hono.md) route, or from a queue consumer on [Cloudflare Workers](./cloudflare.md).
