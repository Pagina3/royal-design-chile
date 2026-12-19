import { jsonResponse, optionsResponse } from '../../lib/cors.js';
import { verifyAdminRequest } from '../../lib/adminAuth.js';
import { getCatalogOverrides, saveCatalogOverrides } from '../../lib/store.js';

function sanitizeNumber(val) {
  if (val === null || val === undefined || val === '') return undefined;
  const n = Math.round(Number(val));
  if (!Number.isFinite(n) || n < 0 || n > 100_000_000) return undefined;
  return n;
}

function sanitizeImageUrl(url) {
  if (url === null || url === '') return null;
  const str = String(url || '').trim();
  if (!str) return null;
  if (str.startsWith('https://') || str.startsWith('http://') || str.startsWith('/api/media?') || str.startsWith('./images/')) {
    return str;
  }
  return undefined;
}

export function OPTIONS(request) {
  return optionsResponse(request);
}

export async function GET(request) {
  const check = verifyAdminRequest(request);
  if (!check.ok) {
    return jsonResponse(request, { ok: false, error: check.error }, 401);
  }
  try {
    const overrides = await getCatalogOverrides();
    return jsonResponse(request, { ok: true, ...overrides });
  } catch (err) {
    console.error('[Admin Products GET] Error:', err);
    return jsonResponse(request, { ok: false, error: 'No se pudieron cargar los cambios.' }, 500);
  }
}

export async function POST(request) {
  const check = verifyAdminRequest(request);
  if (!check.ok) {
    return jsonResponse(request, { ok: false, error: check.error }, 401);
  }

  try {
    const body = await request.json();
    const productId = String(body?.productId || '').trim();
    if (!productId || !/^[a-z0-9-]+$/i.test(productId)) {
      return jsonResponse(request, { ok: false, error: 'productId inválido.' }, 400);
    }

    const current = await getCatalogOverrides();
    const products = { ...(current.products || {}) };

    if (body?.reset === true) {
      delete products[productId];
      const saved = await saveCatalogOverrides({ products });
      return jsonResponse(request, { ok: true, ...saved });
    }

    const patch = body?.patch || {};
    const prev = products[productId] || {};
    const next = { ...prev };

    if ('basePrice' in patch) {
      const bp = sanitizeNumber(patch.basePrice);
      if (bp !== undefined) next.basePrice = bp;
    }

    if ('compareAtPrice' in patch) {
      if (patch.compareAtPrice === null || patch.compareAtPrice === '' || Number(patch.compareAtPrice) <= 0) {
        delete next.compareAtPrice;
      } else {
        const cap = sanitizeNumber(patch.compareAtPrice);
        if (cap !== undefined) next.compareAtPrice = cap;
      }
    }

    if ('priceOnRequest' in patch) {
      next.priceOnRequest = Boolean(patch.priceOnRequest);
    }

    if ('hidden' in patch) {
      next.hidden = Boolean(patch.hidden);
    }

    if ('image' in patch) {
      const img = sanitizeImageUrl(patch.image);
      if (img === null) {
        delete next.image;
      } else if (img !== undefined) {
        next.image = img;
      }
    }

    if (patch.sizePrices && typeof patch.sizePrices === 'object') {
      const cleanSizes = {};
      for (const [sizeId, val] of Object.entries(patch.sizePrices)) {
        const num = sanitizeNumber(val);
        if (num !== undefined && /^[a-z0-9_-]+$/i.test(sizeId)) {
          cleanSizes[sizeId] = num;
        }
      }
      if (Object.keys(cleanSizes).length > 0) {
        next.sizePrices = { ...(prev.sizePrices || {}), ...cleanSizes };
      }
    }

    if (patch.colorImages && typeof patch.colorImages === 'object') {
      const cleanColorImgs = { ...(prev.colorImages || {}) };
      for (const [colorId, rawUrl] of Object.entries(patch.colorImages)) {
        if (!/^[a-z0-9_-]+$/i.test(colorId)) continue;
        const img = sanitizeImageUrl(rawUrl);
        if (img === null) {
          delete cleanColorImgs[colorId];
        } else if (img !== undefined) {
          cleanColorImgs[colorId] = img;
        }
      }
      if (Object.keys(cleanColorImgs).length > 0) {
        next.colorImages = cleanColorImgs;
      } else {
        delete next.colorImages;
      }
    }

    next.updatedAt = new Date().toISOString();
    products[productId] = next;

    const saved = await saveCatalogOverrides({ products });
    return jsonResponse(request, { ok: true, ...saved });
  } catch (err) {
    console.error('[Admin Products POST] Error:', err);
    return jsonResponse(
      request,
      { ok: false, error: err?.message || 'Error al guardar cambios del producto.' },
      500
    );
  }
}
