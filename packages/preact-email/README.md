# `@quilted/preact-email`

Write emails as Preact components, then render them to HTML, plain text and metadata (subject, sender, recipients) with one small function call.

## Installation

```bash
# npm
npm install @quilted/preact-email --save
# pnpm
pnpm add @quilted/preact-email
# yarn
yarn add @quilted/preact-email
```

This package isn’t re-exported from `@quilted/quilt`, so install it directly.

## Usage

### Declaring email metadata

Components set the email’s metadata with hooks, the same way Quilt components set a page’s title:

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

export function WelcomeEmail({name, email}: {name: string; email: string}) {
  useSubject(`Welcome aboard, ${name}!`);
  useSender({email: 'hello@example.com', name: 'The Example Team'});
  useSendTo(email);
  usePlainTextContent(`Hi ${name}, thanks for signing up!`);

  return (
    <table width="100%" cellPadding={0} cellSpacing={0}>
      <tr>
        <td style={{fontFamily: 'sans-serif', padding: '24px'}}>
          <h1>Hi {name}</h1>
          <p>Thanks for signing up.</p>
        </td>
      </tr>
    </table>
  );
}
```

The head components from `@quilted/preact-browser`, like `Title` and `Meta`, also work inside emails. Outside of `renderEmail()`, these hooks do nothing, so the same components can render in other contexts.

### Rendering an email

`renderEmail()`, from the `@quilted/preact-email/server` entry, renders the component with Preact’s async renderer (so components can suspend), wraps the result in an XHTML document, and returns it with the collected metadata:

```tsx
import {renderEmail} from '@quilted/preact-email/server';

import {WelcomeEmail} from './emails/WelcomeEmail.tsx';

const {subject, sender, to, cc, bcc, html, plainText} = await renderEmail(
  <WelcomeEmail name="Winston" email="winston@example.com" />,
  {locale: 'en'},
);
```

Hand those values to any email provider’s API. `sender` is always normalized to an `{email, name?}` object.

### Lower-level access

`useEmailManager()` returns the `EmailManager` collecting the current render’s metadata, or `undefined` outside of `renderEmail()`. You can create your own `EmailManager` and read its `state` if you’re building a custom renderer.

## Learn more

- [Email](../../documentation/integrations/email.md)
- [HTML document](../../documentation/features/html.md)
