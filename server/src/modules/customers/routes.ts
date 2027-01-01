import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { and, desc, eq, gt, lt } from 'drizzle-orm';
import { Hono, type Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { z } from 'zod';
import type { Env } from '../../config/env.js';
import type { AppDb } from '../../db/client.js';
import {
  customerCodes,
  customers,
  customerSessions,
  orders,
} from '../../db/schema.js';
import { ApiError } from '../../lib/errors.js';
import { createOrderToken, hashOrderToken } from '../../lib/order-token.js';
import { normalizeDigits, normalizeIranianMobile } from '../../lib/phone.js';
import { processRateLimit } from '../../middleware/rate-limit.js';
import { isTrustedMutationOrigin } from '../admin/auth-policy.js';
import { getSmsProvider } from '../notifications/service.js';
import { serializeOrders } from '../orders/service.js';

const cookie = 'kk_customer';
const lifetime = 30 * 24 * 60 * 60;
const phone = z.string().trim().max(24).transform(normalizeIranianMobile);
const verifyInput = z.object({
  mobile: phone,
  code: z
    .string()
    .trim()
    .transform(normalizeDigits)
    .pipe(z.string().regex(/^\d{5}$/)),
});
const digest = (env: Env, mobile: string, at: Date, code: string) =>
  createHmac('sha256', env.OTP_SECRET)
    .update([mobile, at.getTime(), code].join(':'))
    .digest('hex');
const profile = (row: typeof customers.$inferSelect) => ({
  name: row.name,
  mobile: row.mobile.replace(/^\+98/, '0'),
});

export function checkOrigin(c: Context, env: Env) {
  if (
    !isTrustedMutationOrigin(
      c.req.method,
      c.req.header('origin'),
      env.corsOrigins,
    )
  )
    throw new ApiError(403, 'FORBIDDEN', 'درخواست معتبر نیست.');
}
export async function currentCustomer(db: AppDb, c: Context) {
  const token = getCookie(c, cookie);
  if (!token) return null;
  const [row] = await db
    .select({ customer: customers })
    .from(customerSessions)
    .innerJoin(customers, eq(customers.id, customerSessions.customerId))
    .where(
      and(
        eq(customerSessions.tokenHash, hashOrderToken(token)),
        gt(customerSessions.expiresAt, new Date()),
      ),
    )
    .limit(1);
  return row?.customer ?? null;
}

export function customerRoutes(db: AppDb, env: Env) {
  const app = new Hono();
  const provider = getSmsProvider(env);
  const options = {
    path: '/api/v1',
    httpOnly: true,
    secure: env.NODE_ENV === 'production' || env.ADMIN_COOKIE_SECURE,
    sameSite: 'Lax' as const,
  };
  app.use('*', async (c, next) => {
    c.header('Cache-Control', 'private, no-store');
    checkOrigin(c, env);
    await next();
  });
  app.get('/me', async (c) => {
    const customer = await currentCustomer(db, c);
    return c.json({
      customer: customer ? profile(customer) : null,
      loginEnabled: provider.isConfigured(),
    });
  });
  app.post(
    '/request',
    processRateLimit('customer-otp', 10, 10 * 60_000),
    async (c) => {
      if (!provider.isConfigured())
        throw new ApiError(503, 'SMS_DISABLED', 'ورود پیامکی هنوز فعال نیست.');
      const parsed = z
        .object({ mobile: phone })
        .safeParse(await c.req.json().catch(() => null));
      if (!parsed.success)
        throw new ApiError(422, 'INVALID_MOBILE', 'شماره موبایل معتبر نیست.');
      const { mobile } = parsed.data;
      const code = String(randomInt(10000, 100000));
      const sentAt = new Date();
      const entry = {
        mobile,
        sentAt,
        attempts: 0,
        expiresAt: new Date(sentAt.getTime() + 120000),
        codeHash: digest(env, mobile, sentAt, code),
      };
      const [claimed] = await db
        .insert(customerCodes)
        .values(entry)
        .onConflictDoUpdate({
          target: customerCodes.mobile,
          set: entry,
          setWhere: lt(
            customerCodes.sentAt,
            new Date(sentAt.getTime() - 60000),
          ),
        })
        .returning({ mobile: customerCodes.mobile });
      if (!claimed)
        throw new ApiError(
          429,
          'RETRY_LATER',
          'برای ارسال دوباره یک دقیقه صبر کنید.',
        );
      try {
        await provider.send({
          mobile,
          template: 'OTP_LOGIN',
          value: code,
          idempotencyKey: createOrderToken(),
        });
      } catch {
        await db
          .update(customerCodes)
          .set({ expiresAt: sentAt })
          .where(eq(customerCodes.codeHash, entry.codeHash));
        throw new ApiError(
          503,
          'SMS_FAILED',
          'ارسال کد انجام نشد. یک دقیقه بعد دوباره تلاش کنید.',
        );
      }
      return c.json({ retryAfter: 60, expiresIn: 120 });
    },
  );
  app.post(
    '/verify',
    processRateLimit('customer-verify', 30, 10 * 60_000),
    async (c) => {
      if (!provider.isConfigured())
        throw new ApiError(503, 'SMS_DISABLED', 'ورود پیامکی هنوز فعال نیست.');
      const parsed = verifyInput.safeParse(
        await c.req.json().catch(() => null),
      );
      if (!parsed.success)
        throw new ApiError(422, 'INVALID_INPUT', 'کد پنج‌رقمی را وارد کنید.');
      const { mobile, code } = parsed.data;
      const token = createOrderToken();
      const customer = await db.transaction(async (tx) => {
        const [challenge] = await tx
          .select()
          .from(customerCodes)
          .where(eq(customerCodes.mobile, mobile))
          .for('update');
        const now = new Date();
        if (!challenge || challenge.expiresAt <= now || challenge.attempts >= 5)
          return null;
        if (
          !timingSafeEqual(
            Buffer.from(challenge.codeHash),
            Buffer.from(digest(env, mobile, challenge.sentAt, code)),
          )
        ) {
          await tx
            .update(customerCodes)
            .set({ attempts: challenge.attempts + 1 })
            .where(eq(customerCodes.mobile, mobile));
          return null;
        }
        // Retain the cooldown even after a successful sign-in.
        await tx
          .update(customerCodes)
          .set({ expiresAt: now })
          .where(eq(customerCodes.mobile, mobile));
        const [user] = await tx
          .insert(customers)
          .values({ mobile })
          .onConflictDoUpdate({
            target: customers.mobile,
            set: { updatedAt: now },
          })
          .returning();
        if (!user) throw new Error('Missing customer');
        await tx.insert(customerSessions).values({
          customerId: user.id,
          tokenHash: hashOrderToken(token),
          expiresAt: new Date(now.getTime() + lifetime * 1000),
        });
        return user;
      });
      if (!customer)
        throw new ApiError(
          401,
          'INVALID_OTP',
          'کد اشتباه است یا اعتبار آن تمام شده است.',
        );
      setCookie(c, cookie, token, { ...options, maxAge: lifetime });
      return c.json({ customer: profile(customer) });
    },
  );
  app.post('/logout', async (c) => {
    const token = getCookie(c, cookie);
    if (token)
      await db
        .delete(customerSessions)
        .where(eq(customerSessions.tokenHash, hashOrderToken(token)));
    deleteCookie(c, cookie, options);
    return c.json({ ok: true });
  });
  app.get('/orders', async (c) => {
    const user = await currentCustomer(db, c);
    if (!user) return c.json({ orders: [] });
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.customerId, user.id))
      .orderBy(desc(orders.createdAt));
    return c.json({ orders: await serializeOrders(db, rows) });
  });
  return app;
}
