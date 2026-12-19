import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function sha256(str) {
  return createHash('sha256').update(String(str || ''), 'utf8').digest();
}

function getSessionSecret() {
  const secret = (process.env.ADMIN_SESSION_SECRET || '').trim();
  if (!secret) {
    throw new Error('ADMIN_SESSION_SECRET no configurado en el servidor.');
  }
  return secret;
}

export function isAdminConfigured() {
  return Boolean((process.env.ADMIN_PASSWORD || '').trim() && (process.env.ADMIN_SESSION_SECRET || '').trim());
}

export function verifyPassword(inputPassword) {
  const expected = (process.env.ADMIN_PASSWORD || '').trim();
  if (!expected || typeof inputPassword !== 'string' || !inputPassword.trim()) {
    return false;
  }
  const a = sha256(inputPassword.trim());
  const b = sha256(expected);
  return timingSafeEqual(a, b);
}

export function signAdminToken() {
  const now = Date.now();
  const exp = now + TOKEN_TTL_MS;
  const payloadObj = { role: 'superadmin', iat: now, exp };
  const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  return {
    token: `${payload}.${sig}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== 'string') {
    return { ok: false, error: 'Falta token de sesión.' };
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return { ok: false, error: 'Token inválido.' };
  }
  const [payload, sig] = parts;
  let expectedSig;
  try {
    expectedSig = createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  } catch {
    return { ok: false, error: 'Sesión no configurada.' };
  }

  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return { ok: false, error: 'Token no autorizado.' };
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed || parsed.role !== 'superadmin' || typeof parsed.exp !== 'number') {
      return { ok: false, error: 'Token malformado.' };
    }
    if (Date.now() > parsed.exp) {
      return { ok: false, error: 'Sesión expirada. Inicia sesión nuevamente.' };
    }
    return { ok: true, payload: parsed };
  } catch {
    return { ok: false, error: 'Token ilegible.' };
  }
}

export function verifyAdminRequest(request) {
  const auth = request.headers.get('authorization') || request.headers.get('Authorization') || '';
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return { ok: false, error: 'No autorizado.' };
  }
  return verifyAdminToken(match[1].trim());
}
