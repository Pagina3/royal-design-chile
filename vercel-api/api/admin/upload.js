import { jsonResponse, optionsResponse } from '../../lib/cors.js';
import { verifyAdminRequest } from '../../lib/adminAuth.js';
import { uploadProductImage } from '../../lib/store.js';

const MAX_BYTES = 3.5 * 1024 * 1024;
const DATA_URL_RE = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/i;

export function OPTIONS(request) {
  return optionsResponse(request);
}

export async function POST(request) {
  const check = verifyAdminRequest(request);
  if (!check.ok) {
    return jsonResponse(request, { ok: false, error: check.error }, 401);
  }

  try {
    const body = await request.json();
    const productId = String(body?.productId || '').trim();
    const colorId = body?.colorId ? String(body.colorId).trim() : '';
    const dataUrl = String(body?.dataUrl || '').trim();

    if (!productId || !/^[a-z0-9-]+$/i.test(productId)) {
      return jsonResponse(request, { ok: false, error: 'productId inválido.' }, 400);
    }

    const match = dataUrl.match(DATA_URL_RE);
    if (!match) {
      return jsonResponse(
        request,
        { ok: false, error: 'Formato de imagen inválido. Usa JPG, PNG o WebP.' },
        400
      );
    }

    const rawType = match[1].toLowerCase();
    const ext = rawType === 'jpeg' ? 'jpg' : rawType;
    const contentType = `image/${rawType === 'jpg' ? 'jpeg' : rawType}`;
    const base64Data = match[2].replace(/\s+/g, '');
    const buffer = Buffer.from(base64Data, 'base64');

    if (buffer.length === 0 || buffer.length > MAX_BYTES) {
      return jsonResponse(
        request,
        { ok: false, error: 'La imagen supera el tamaño máximo permitido (3,5 MB).' },
        400
      );
    }

    const apiBaseUrl = (process.env.APP_BASE_URL || new URL(request.url).origin).trim();
    const uploaded = await uploadProductImage({
      productId,
      colorId,
      buffer,
      contentType,
      ext,
      apiBaseUrl,
    });

    return jsonResponse(request, {
      ok: true,
      pathname: uploaded.pathname,
      url: uploaded.url,
    });
  } catch (err) {
    console.error('[Admin Upload] Error:', err);
    return jsonResponse(
      request,
      { ok: false, error: err?.message || 'Error al subir la foto.' },
      500
    );
  }
}
