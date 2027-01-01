import { describe, expect, it, vi } from 'vitest';
import { loadEnv } from '../../config/env.js';
import { MelipayamakSmsProvider } from './melipayamak.js';

const env = loadEnv({
  NODE_ENV: 'test',
  DATABASE_URL: 'postgres://local/test',
  SMS_PROVIDER: 'melipayamak',
  SMS_PROVIDER_CONFIGURED: 'true',
  SMS_PROVIDER_USERNAME: 'mock',
  SMS_PROVIDER_API_KEY: 'mock',
  SMS_PROVIDER_OTP_TEMPLATE: '41',
  OTP_SECRET: 'test'.repeat(8),
});
const input = {
  mobile: '+989120000001',
  template: 'OTP_LOGIN',
  value: '35791',
  idempotencyKey: 'test',
} as const;

describe('Kiashi-compatible SMS transport', () => {
  it('uses the OTP template with the local mobile format and only returns the receipt', async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        Response.json({ RetStatus: '1', Value: '1234567890123' }),
      );
    const client = new MelipayamakSmsProvider(env, request);
    expect(await client.send(input)).toEqual({
      providerMessageId: '1234567890123',
    });
    const [url, init] = request.mock.calls[0]!;
    expect(url).toBe(
      'https://rest.payamak-panel.com/api/SendSMS/BaseServiceNumber',
    );
    expect(init?.method).toBe('POST');
    const form = init?.body as URLSearchParams;
    expect(form.get('to')).toBe('09120000001');
    expect(form.get('text')).toBe(input.value);
    expect(form.get('bodyId')).toBe('41');
  });
  it.each([
    { RetStatus: 0, Value: '-6' },
    { RetStatus: 1, Value: 0 },
    { error: 'malformed' },
  ])('rejects invalid receipts without resending the OTP', async (payload) => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json(payload));
    await expect(
      new MelipayamakSmsProvider(env, request).send(input),
    ).rejects.toThrow('SMS rejected');
    expect(request).toHaveBeenCalledTimes(1);
  });
  it('does not reuse the login template for an unconfigured manager message', async () => {
    const request = vi.fn<typeof fetch>();
    const client = new MelipayamakSmsProvider(env, request);
    await expect(
      client.send({
        ...input,
        template: 'ADMIN_NEW_ORDER',
        value: 'KT-260101-1234',
      }),
    ).rejects.toThrow();
    expect(request).not.toHaveBeenCalled();
  });
});
