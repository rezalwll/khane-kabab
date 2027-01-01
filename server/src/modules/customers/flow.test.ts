import { randomUUID } from 'node:crypto';
import { expect, it, vi } from 'vitest';
import pino from 'pino';
import sharp from 'sharp';
import { createApp } from '../../app.js';
import { loadEnv } from '../../config/env.js';
import { createDatabase } from '../../db/client.js';
import { workNotifications } from '../notifications/worker.js';
import { createSessionToken, hashSessionToken } from '../admin/security.js';

// Run against an already migrated development DB. All writes are confined to
// temporary tables on one connection. No customer or admin records are copied.
it.runIf(process.env.KK_TEST_DATABASE_URL)(
  'covers SMS login, owner alerts, photos and guest checkout end to end',
  async () => {
    const env = loadEnv({
      NODE_ENV: 'test',
      DATABASE_URL: process.env.KK_TEST_DATABASE_URL,
      DB_POOL_MAX: '1',
      SMS_PROVIDER: 'melipayamak',
      SMS_PROVIDER_CONFIGURED: 'true',
      SMS_PROVIDER_USERNAME: 'test',
      SMS_PROVIDER_API_KEY: 'test',
      SMS_PROVIDER_OTP_TEMPLATE: '11',
      SMS_ADMIN_ORDER_TEMPLATE: '12',
      OTP_SECRET: randomUUID(),
    });
    const { db, pool } = createDatabase(env);
    const logger = pino({ level: 'silent' });
    const deliveries: URLSearchParams[] = [];
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      deliveries.push(init.body as URLSearchParams);
      return Response.json({ RetStatus: 1, Value: '123456789' });
    });
    try {
      await pool.query('SET search_path TO pg_temp');
      for (const table of [
        'customers',
        'customer_codes',
        'customer_sessions',
        'admin_users',
        'admin_sessions',
        'admin_audit_logs',
        'categories',
        'products',
        'menu_photos',
        'product_images',
        'restaurant_settings',
        'notification_settings',
        'payment_settings',
        'option_groups',
        'product_option_groups',
        'options',
        'orders',
        'order_items',
        'order_item_options',
        'notification_outbox',
        'service_heartbeats',
      ]) {
        await pool.query(
          'CREATE TEMP TABLE ' +
            table +
            ' (LIKE public.' +
            table +
            ' INCLUDING ALL)',
        );
      }
      const adminToken = createSessionToken();
      await pool.query(
        "insert into admin_users(username,display_name,password_hash,role) values('test','test','unused','manager')",
      );
      await pool.query(
        "insert into admin_sessions(admin_user_id,token_hash,expires_at) select id,$1,now()+interval '1 hour' from admin_users",
        [hashSessionToken(adminToken)],
      );
      await pool.query(
        "insert into restaurant_settings(restaurant_name,phone,instagram,city) values ('test','','','')",
      );
      await pool.query('insert into notification_settings default values');
      const app = createApp({ db, env, logger });
      const guestApp = createApp({
        db,
        env: { ...env, SMS_PROVIDER_CONFIGURED: false },
        logger,
      });
      const origin = 'http://localhost:3000';
      const admin = 'kk_admin_session=' + adminToken;
      const mobile = '09120000001';
      const manager = '09120000002';
      const call = (
        path: string,
        body?: unknown,
        cookie = '',
        method = body ? 'POST' : 'GET',
        server = app,
      ) =>
        server.request('/api/v1/' + path, {
          method,
          headers: { origin, cookie, 'content-type': 'application/json' },
          body: body ? JSON.stringify(body) : undefined,
        });
      const adminCall = (path: string, body?: unknown, method?: string) =>
        call('admin/' + path, body, admin, method);
      expect(
        (await adminCall('integrations', { adminMobile: 'bad' }, 'PATCH'))
          .status,
      ).toBe(422);
      expect(
        (
          await adminCall(
            'integrations',
            {
              smsEnabled: true,
              adminMobile: manager,
              notifyOrderSubmitted: false,
            },
            'PATCH',
          )
        ).status,
      ).toBe(200);
      const png = await sharp({
        create: { width: 80, height: 40, channels: 3, background: 'red' },
      })
        .png()
        .toBuffer();
      const sendFile = (bytes: Uint8Array, cookie: string) =>
        app.request('/api/v1/admin/products/photo', {
          method: 'POST',
          headers: { origin, cookie, 'content-type': 'image/png' },
          body: new Uint8Array(bytes),
        });
      expect((await sendFile(png, '')).status).toBe(401);
      expect((await sendFile(new Uint8Array(2), admin)).status).toBe(422);
      const photo = await sendFile(png, admin);
      expect(photo.status).toBe(201);
      const { url } = (await photo.json()) as { url: string };
      const image = await app.request(url);
      expect(image.headers.get('Content-Type')).toContain('image/webp');
      expect((await sharp(await image.arrayBuffer()).metadata()).width).toBe(
        80,
      );
      const cat = await adminCall('categories', {
        name: 'کباب',
        slug: 'kabab',
      });
      const { category } = (await cat.json()) as { category: { id: string } };
      const food = await adminCall('products', {
        categoryId: category.id,
        slug: 'food',
        title: 'غذا',
        priceToman: 50000,
        images: [{ url, altText: 'عکس', isPrimary: true }],
      });
      expect(food.status).toBe(201);
      const { product } = (await food.json()) as { product: { id: string } };
      expect(
        (
          await adminCall(
            'products/' + product.id,
            { priceToman: 65000 },
            'PATCH',
          )
        ).status,
      ).toBe(200);
      expect(await (await call('menu')).text()).toContain(url);
      const order = {
        clientOrderId: randomUUID(),
        customer: { name: 'آزمایشی', mobile },
        fulfillmentType: 'pickup',
        paymentMethod: 'on_delivery',
        items: [{ productId: product.id, quantity: 1 }],
      };
      expect(
        (
          await call(
            'orders',
            { ...order, clientOrderId: randomUUID() },
            '',
            'POST',
            guestApp,
          )
        ).status,
      ).toBe(201);
      expect((await call('orders', order)).status).toBe(401);
      expect(
        (await call('customer/request', { mobile }, '', 'POST', guestApp))
          .status,
      ).toBe(503);
      const request = await call('customer/request', { mobile });
      expect(request.status).toBe(200);
      const code = deliveries[0]!.get('text')!;
      expect(code).toMatch(/^\d{5}$/);
      expect(await request.text()).not.toContain(code);
      expect((await call('customer/request', { mobile })).status).toBe(429);
      expect(
        (await call('customer/verify', { mobile, code: '00000' })).status,
      ).toBe(401);
      const login = await call('customer/verify', { mobile, code });
      expect(login.status).toBe(200);
      expect(login.headers.get('set-cookie')).toContain('HttpOnly');
      const session = login.headers.get('set-cookie')!.split(';')[0]!;
      expect((await call('customer/verify', { mobile, code })).status).toBe(
        401,
      );
      expect(
        (
          await call(
            'orders',
            { ...order, customer: { ...order.customer, mobile: manager } },
            session,
          )
        ).status,
      ).toBe(403);
      const result = await call('orders', order, session);
      expect(result.status).toBe(201);
      const summary = (await result.json()) as {
        publicNumber: string;
        pricing: { totalToman: number };
      };
      expect(summary.pricing.totalToman).toBe(65000);
      expect((await call('orders', order, session)).status).toBe(200);
      expect(
        await (await call('customer/orders', undefined, session)).json(),
      ).toMatchObject({ orders: [{ publicNumber: summary.publicNumber }] });
      expect(
        (await call('orders/' + summary.publicNumber, undefined, session))
          .status,
      ).toBe(200);
      expect(await (await adminCall('orders/recent')).json()).toMatchObject({
        ids: [expect.any(String), expect.any(String)],
      });
      expect(await (await adminCall('orders')).text()).toContain(
        summary.publicNumber,
      );
      expect(await workNotifications(db, env)).toMatchObject({
        claimed: 1,
        sent: 1,
      });
      expect(await workNotifications(db, env)).toMatchObject({ claimed: 0 });
      expect(deliveries).toHaveLength(2);
      expect(deliveries[1]!.get('to')).toBe(manager);
      expect(deliveries[1]!.get('bodyId')).toBe('12');
      expect(deliveries[1]!.get('text')).toBe(summary.publicNumber);
      // Clearing or changing the recipient must suppress queued deliveries.
      expect(
        (
          await call(
            'orders',
            { ...order, clientOrderId: randomUUID() },
            session,
          )
        ).status,
      ).toBe(201);
      expect(
        (await adminCall('integrations', { adminMobile: '' }, 'PATCH')).status,
      ).toBe(200);
      expect(await workNotifications(db, env)).toMatchObject({
        claimed: 1,
        sent: 0,
      });
      expect(deliveries).toHaveLength(2);
      expect((await call('customer/logout', {}, session)).status).toBe(200);
      expect(
        (await call('orders/' + summary.publicNumber, undefined, session))
          .status,
      ).toBe(404);
      const otherMobile = '09120000003';
      await call('customer/request', { mobile: otherMobile });
      const otherCode = deliveries.at(-1)!.get('text');
      for (let i = 0; i < 5; i++)
        expect(
          (
            await call('customer/verify', {
              mobile: otherMobile,
              code: '00000',
            })
          ).status,
        ).toBe(401);
      expect(
        (
          await call('customer/verify', {
            mobile: otherMobile,
            code: otherCode,
          })
        ).status,
      ).toBe(401);
      await pool.query(
        "update customer_codes set sent_at=now()-interval '2 minutes'",
      );
      await call('customer/request', { mobile });
      const loginAgain = await call('customer/verify', {
        mobile,
        code: deliveries.at(-1)!.get('text'),
      });
      const newSession = loginAgain.headers.get('set-cookie')!.split(';')[0]!;
      expect(
        (await call('orders/' + summary.publicNumber, undefined, newSession))
          .status,
      ).toBe(200);
      expect(
        (await pool.query('select count(*)::int as total from customers'))
          .rows[0].total,
      ).toBe(1);
    } finally {
      vi.unstubAllGlobals();
      await pool.end();
    }
  },
  20000,
);
