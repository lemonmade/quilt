import {describe, it, expect} from 'vitest';

import {EmailManager} from '../manager.ts';

describe('EmailManager', () => {
  it('clears all state, including plain text, on reset()', () => {
    const email = new EmailManager();

    email.setSubject('Hello');
    email.setSender('sender@example.com');
    email.sendTo('to@example.com');
    email.sendCC('cc@example.com');
    email.sendBCC('bcc@example.com');
    email.setPlainText('Hello world');

    email.reset();

    expect(email.state).toStrictEqual({
      subject: undefined,
      sender: undefined,
      to: undefined,
      cc: undefined,
      bcc: undefined,
      plainText: undefined,
    });
  });
});
