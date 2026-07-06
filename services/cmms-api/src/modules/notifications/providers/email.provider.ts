import { Injectable, Logger } from '@nestjs/common';

export interface EmailPayload {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  html: string;
  attachments?: Array<{ filename: string; content: string; encoding?: string }>;
}

@Injectable()
export class EmailProvider {
  private readonly logger = new Logger(EmailProvider.name);

  async send(payload: EmailPayload): Promise<boolean> {
    try {
      // TODO: integrate with SendGrid or AWS SES
      // const sg = new SendGrid(process.env.SENDGRID_API_KEY);
      // await sg.send({ to: payload.to, from: 'noreply@alphaerp.com', subject: payload.subject, html: payload.html });
      this.logger.log(`[EMAIL] To: ${payload.to.join(',')} | Subject: ${payload.subject}`);
      return true;
    } catch (error) {
      this.logger.error(`Email send failed: ${error.message}`);
      return false;
    }
  }
}
