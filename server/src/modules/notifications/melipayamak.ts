// Adapted from Kiashi's server/providers/melipayamak.ts for this project's outbox.
import { z } from 'zod';
import type { Env } from '../../config/env.js';
import type { SmsProvider } from './provider.js';
import { normalizeIranianMobile } from '../../lib/phone.js';

const responseSchema = z.object({
  Value: z.union([z.string(), z.number()]).transform(String),
  RetStatus: z.coerce.number().int(),
});
export const smsTemplates = (env: Env) => ({
  OTP_LOGIN: env.SMS_PROVIDER_OTP_TEMPLATE,
  ADMIN_NEW_ORDER: env.SMS_ADMIN_ORDER_TEMPLATE,
  ORDER_SUBMITTED: env.SMS_ORDER_SUBMITTED_TEMPLATE,
  ORDER_CONFIRMED: env.SMS_ORDER_CONFIRMED_TEMPLATE,
  READY_PICKUP: env.SMS_READY_PICKUP_TEMPLATE,
  DISPATCHED: env.SMS_DISPATCHED_TEMPLATE,
  CANCELLED: env.SMS_CANCELLED_TEMPLATE,
  PAYMENT_CONFIRMED: '',
});

export class MelipayamakSmsProvider implements SmsProvider {
  readonly name = 'melipayamak';
  constructor(
    private readonly env: Env,
    private readonly request = fetch,
  ) {}
  isConfigured() {
    return (
      this.env.SMS_PROVIDER_CONFIGURED && this.env.SMS_PROVIDER === this.name
    );
  }

  async send(input: Parameters<SmsProvider['send']>[0]) {
    const bodyId = smsTemplates(this.env)[input.template];
    const pattern =
      input.template === 'OTP_LOGIN' ? /^\d{5}$/ : /^KT-\d{6}-\d{4}$/;
    if (
      !this.isConfigured() ||
      !/^\d+$/.test(bodyId) ||
      !pattern.test(input.value)
    )
      throw new Error('Invalid SMS configuration or value');
    // BaseServiceNumber has no idempotency contract. Do not retry OTP sends.
    const response = await this.request(
      'https://rest.payamak-panel.com/api/SendSMS/BaseServiceNumber',
      {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(6500),
        body: new URLSearchParams({
          username: this.env.SMS_PROVIDER_USERNAME,
          password: this.env.SMS_PROVIDER_API_KEY,
          text: input.value,
          to: normalizeIranianMobile(input.mobile).replace(/^\+98/, '0'),
          bodyId,
        }),
      },
    );
    if (!response.ok) throw new Error('SMS provider unavailable');
    const parsed = responseSchema.safeParse(await response.json());
    if (
      !parsed.success ||
      parsed.data.RetStatus !== 1 ||
      !/^[1-9]\d*$/.test(parsed.data.Value)
    )
      throw new Error('SMS rejected');
    return { providerMessageId: parsed.data.Value };
  }
}
