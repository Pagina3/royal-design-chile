import { jsonResponse, optionsResponse } from '../../lib/cors.js';
import { getCatalogOverrides } from '../../lib/store.js';

export function OPTIONS(request) {
  return optionsResponse(request);
}

export async function GET(request) {
  try {
    const overrides = await getCatalogOverrides();
    const res = jsonResponse(request, {
      ok: true,
      updatedAt: overrides.updatedAt,
      products: overrides.products,
    });
    res.headers.set('Cache-Control', 'no-store, max-age=0');
    return res;
  } catch (err) {
    console.error('[Catalog Overrides] Error:', err);
    return jsonResponse(request, { ok: true, updatedAt: null, products: {} });
  }
}
