import { get, list, put } from '@vercel/blob';

const OVERRIDES_PATH = 'store/overrides.json';
const ORDERS_PREFIX = 'orders/';

function sanitizeSegment(str, fallback = 'item') {
  const clean = String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  return clean || fallback;
}

export async function readPrivateJson(pathname) {
  const res = await get(pathname, { access: 'private', useCache: false });
  if (!res || res.statusCode !== 200 || !res.stream) {
    return null;
  }
  return new Response(res.stream).json();
}

export async function writePrivateJson(pathname, data) {
  return put(pathname, JSON.stringify(data), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json; charset=utf-8',
  });
}

export async function getCatalogOverrides() {
  try {
    const data = await readPrivateJson(OVERRIDES_PATH);
    if (!data || typeof data !== 'object') {
      return { updatedAt: null, products: {} };
    }
    return {
      updatedAt: data.updatedAt || null,
      products: data.products && typeof data.products === 'object' ? data.products : {},
    };
  } catch (err) {
    console.error('[Store] getCatalogOverrides error:', err);
    return { updatedAt: null, products: {} };
  }
}

export async function saveCatalogOverrides(overrides) {
  const payload = {
    updatedAt: new Date().toISOString(),
    products: overrides?.products && typeof overrides.products === 'object' ? overrides.products : {},
  };
  await writePrivateJson(OVERRIDES_PATH, payload);
  return payload;
}

export async function saveOrder(order) {
  if (!order || !order.orderId) return null;
  const pathname = `${ORDERS_PREFIX}${sanitizeSegment(order.orderId, 'order')}.json`;
  const record = {
    ...order,
    fulfillmentStatus: order.fulfillmentStatus || order.status || 'PENDIENTE',
    updatedAt: new Date().toISOString(),
  };
  await writePrivateJson(pathname, record);
  return record;
}

export async function getOrder(orderId) {
  if (!orderId) return null;
  const pathname = `${ORDERS_PREFIX}${sanitizeSegment(orderId, 'order')}.json`;
  try {
    return await readPrivateJson(pathname);
  } catch {
    return null;
  }
}

export async function updateOrder(orderId, patch) {
  if (!orderId) return null;
  const existing = await getOrder(orderId);
  if (!existing) return null;
  const merged = {
    ...existing,
    ...patch,
    paymentDetails: patch?.paymentDetails
      ? { ...(existing.paymentDetails || {}), ...patch.paymentDetails }
      : existing.paymentDetails,
    updatedAt: new Date().toISOString(),
  };
  await writePrivateJson(`${ORDERS_PREFIX}${sanitizeSegment(orderId, 'order')}.json`, merged);
  return merged;
}

export async function listAllOrders() {
  const allBlobs = [];
  let cursor;
  do {
    const page = await list({ prefix: ORDERS_PREFIX, limit: 250, cursor });
    if (Array.isArray(page.blobs)) {
      allBlobs.push(...page.blobs);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor && allBlobs.length < 500);

  const orders = [];
  const batchSize = 15;
  for (let i = 0; i < allBlobs.length; i += batchSize) {
    const slice = allBlobs.slice(i, i + batchSize);
    const results = await Promise.all(
      slice.map(async (b) => {
        try {
          return await readPrivateJson(b.pathname);
        } catch {
          return null;
        }
      })
    );
    for (const r of results) {
      if (r && r.orderId) orders.push(r);
    }
  }

  orders.sort((a, b) => {
    const ta = Date.parse(a.createdAt || a.updatedAt || 0) || 0;
    const tb = Date.parse(b.createdAt || b.updatedAt || 0) || 0;
    return tb - ta;
  });

  return orders;
}

export async function uploadProductImage({ productId, colorId, buffer, contentType, ext, apiBaseUrl }) {
  const safeProd = sanitizeSegment(productId, 'producto');
  const safeCol = colorId ? sanitizeSegment(colorId, 'color') : 'main';
  const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(String(ext || '').toLowerCase())
    ? String(ext).toLowerCase()
    : 'jpg';
  const pathname = `products/${safeProd}-${safeCol}-${Date.now()}.${safeExt}`;

  await put(pathname, buffer, {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: contentType || 'image/jpeg',
  });

  const cleanBase = String(apiBaseUrl || process.env.APP_BASE_URL || 'https://maestrivodnizza.cl').replace(/\/+$/, '');
  return {
    pathname,
    url: `${cleanBase}/api/media?path=${encodeURIComponent(pathname)}`,
  };
}
