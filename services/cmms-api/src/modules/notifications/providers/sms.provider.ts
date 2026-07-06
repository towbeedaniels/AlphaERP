import { Injectable, Logger } from '@nestjs/common';

export interface SmsPayload {
  to: string;
  message: string;
}

@Injectable()
export class SmsProvider {
  private readonly logger = new Logger(SmsProvider.name);

  async send(payload: SmsPayload): Promise<boolean> {
    try {
      // TODO: integrate with AfricasTalking for Nigeria
      // const at = new AfricasTalking({ username: process.env.AT_USERNAME, apiKey: process.env.AT_API_KEY });
      // await at.SMS.send({ to: [payload.to], message: payload.message, from: 'AlphaERP' });
      this.logger.log(`[SMS] To: ${payload.to} | Message: ${payload.message.substring(0, 50)}...`);
      return true;
    } catch (error) {
      this.logger.error(`SMS send failed: ${error.message}`);
      return false;
    }
  }
}
