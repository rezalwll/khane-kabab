import { eq } from 'drizzle-orm';
import type { Handler } from 'hono';
import sharp from 'sharp';
import { z } from 'zod';
import type { AppDb } from '../../db/client.js';
import { menuPhotos } from '../../db/schema.js';
import { ApiError, notFound } from '../../lib/errors.js';

export const uploadPhoto =
  (db: AppDb): Handler =>
  async (c) => {
    const bytes = Buffer.from(await c.req.arrayBuffer());
    let content: Buffer;
    try {
      const photo = sharp(bytes, { limitInputPixels: 32_000_000 });
      const meta = await photo.metadata();
      if (
        !['jpeg', 'png', 'webp'].includes(meta.format ?? '') ||
        (meta.pages ?? 1) > 1
      )
        throw new Error('Unsupported photo');
      content = await photo
        .rotate()
        .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 86 })
        .toBuffer();
    } catch {
      throw new ApiError(
        422,
        'INVALID_IMAGE',
        'تصویر معتبر JPG، PNG یا WebP با حداکثر ۳۲ مگاپیکسل انتخاب کنید.',
      );
    }
    const [row] = await db
      .insert(menuPhotos)
      .values({ content })
      .returning({ id: menuPhotos.id });
    if (!row) throw new Error('Photo insert failed');
    return c.json({ url: '/api/v1/photos/' + row.id }, 201);
  };

export const readPhoto =
  (db: AppDb): Handler =>
  async (c) => {
    const id = z.uuid().safeParse(c.req.param('id'));
    if (!id.success) throw notFound();
    const [row] = await db
      .select()
      .from(menuPhotos)
      .where(eq(menuPhotos.id, id.data));
    if (!row) throw notFound();
    return c.body(new Uint8Array(row.content), 200, {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Cross-Origin-Resource-Policy': 'cross-origin',
    });
  };
