/*
 * From Mocha Habits (backend/src/mail/mail.templates.ts), in English only, as
 * the demo is. The only sentences the API writes: an e-mail is read outside
 * the app, so there is no UI to word it.
 *
 * Nothing a person typed goes in (not even their name): anyone can sign up
 * with someone else's address, and the message must not carry their text.
 */
export interface MailContent {
  subject: string;
  text: string;
  html: string;
}

interface Words {
  subject: string;
  intro: string;
  expires: string;
  ignore: string;
}

const codeWords = (minutes: number): Words => ({
  subject: 'Your Mocha Habits confirmation code',
  intro: 'Use this code to confirm your e-mail:',
  expires: `The code is valid for ${minutes} minutes.`,
  ignore:
    "If you didn't create a Mocha Habits account, ignore this e-mail and don't share the code with anyone.",
});

const resetWords = (minutes: number): Words & { button: string } => ({
  subject: 'Reset your Mocha Habits password',
  intro: 'We received a request to reset the password of your account. Create a new one here:',
  button: 'Create new password',
  expires: `The link is valid for ${minutes} minutes and can only be used once.`,
  ignore: "If this wasn't you, ignore this e-mail: your password stays the same.",
});

// E-mail clients ignore stylesheets and variables: inline styles, theme colors by value.
const layout = ({ intro, expires, ignore }: Words, action: string) =>
  `<!doctype html><html lang="en-US"><body style="margin:0;padding:24px;font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#222">` +
  `<div style="max-width:480px;margin:0 auto"><p style="font-weight:bold;color:#047d3f">Mocha Habits</p>` +
  `<p>${intro}</p>${action}<p>${expires}</p><p style="font-size:14px;color:#666">${ignore}</p></div></body></html>`;

const plain = ({ intro, expires, ignore }: Words, action: string) =>
  [intro, action, expires, ignore].join('\n\n');

export function verificationCodeMail(code: string, minutes: number): MailContent {
  const words = codeWords(minutes);
  return {
    subject: words.subject,
    text: plain(words, code),
    html: layout(words, `<p style="font-size:32px;font-weight:bold;letter-spacing:6px">${code}</p>`),
  };
}

export function passwordResetMail(link: string, minutes: number): MailContent {
  const words = resetWords(minutes);
  return {
    subject: words.subject,
    text: plain(words, link),
    html: layout(
      words,
      `<p><a href="${link}" style="display:inline-block;padding:12px 20px;border-radius:8px;background:#047d3f;color:#fff;text-decoration:none">${words.button}</a></p>` +
        `<p style="font-size:14px;word-break:break-all">${link}</p>`,
    ),
  };
}
