// From Mocha Habits (backend/src/mail/mail.service.ts).
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.js';
import type { MailContent } from './mail.templates.js';

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';
const TIMEOUT_MS = 10_000;

export interface Mail extends MailContent {
  to: string;
}

/**
 * Sends e-mail through Brevo's HTTP API (MAIL_TRANSPORT=brevo) or prints it
 * in the log (`log`, for local use). HTTP instead of SMTP because Render's
 * free plan blocks the SMTP ports; plain fetch, so the bundle gains nothing.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly config: ConfigService<Env, true>) {}

  /** Throws when the provider did not accept the message. */
  async send({ to, subject, text, html }: Mail) {
    if (this.config.get('MAIL_TRANSPORT', { infer: true }) !== 'brevo') {
      this.logger.log(`E-mail to ${to}: ${subject}\n\n${text}\n`);
      return;
    }

    const response = await fetch(BREVO_URL, {
      method: 'POST',
      headers: {
        'api-key': this.config.get('BREVO_API_KEY', { infer: true })!,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'Mocha Habits', email: this.config.get('MAIL_FROM', { infer: true }) },
        to: [{ email: to }],
        subject,
        textContent: text,
        htmlContent: html,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      // Brevo's error code says what to fix; its message may hold the address.
      const body = (await response.json().catch(() => ({}))) as { code?: unknown };
      const code = typeof body.code === 'string' ? ` (${body.code})` : '';
      throw new Error(`Brevo answered ${response.status}${code}`);
    }
    // Read to the end, so the connection can be reused.
    await response.arrayBuffer();
  }
}
