import { jsonResponse, optionsResponse } from '../../lib/cors.js';
import {
  isAdminConfigured,
  signAdminToken,
  verifyAdminRequest,
  verifyPassword,
} from '../../lib/adminAuth.js';

export function OPTIONS(request) {
  return optionsResponse(request);
}

export async function GET(request) {
  if (!isAdminConfigured()) {
    return jsonResponse(
      request,
      { ok: false, authenticated: false, error: 'Super Admin no configurado.' },
      503
    );
  }
  const check = verifyAdminRequest(request);
  if (!check.ok) {
    return jsonResponse(
      request,
      { ok: false, authenticated: false, error: check.error },
      401
    );
  }
  return jsonResponse(request, { ok: true, authenticated: true });
}

export async function POST(request) {
  try {
    if (!isAdminConfigured()) {
      return jsonResponse(
        request,
        { ok: false, error: 'Super Admin no configurado en Vercel.' },
        503
      );
    }

    const body = await request.json();
    const password = String(body?.password || '');

    if (!verifyPassword(password)) {
      return jsonResponse(
        request,
        { ok: false, error: 'Contraseña incorrecta.' },
        401
      );
    }

    const { token, expiresAt } = signAdminToken();
    return jsonResponse(request, {
      ok: true,
      token,
      expiresAt,
    });
  } catch (err) {
    console.error('[Admin Auth] Error:', err);
    return jsonResponse(
      request,
      { ok: false, error: 'Error al iniciar sesión.' },
      500
    );
  }
}
