const EXACT_ALLOWED_ORIGINS = new Set([
  'https://maestrivodnizza.cl',
  'https://www.maestrivodnizza.cl',
  'https://pagina3.github.io',
  'http://localhost:5173',
  'http://localhost:3001',
]);

export function resolveAllowedOrigin(request) {
  const origin = request.headers.get('origin') || '';
  if (!origin) return 'https://maestrivodnizza.cl';
  if (EXACT_ALLOWED_ORIGINS.has(origin)) return origin;
  if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)) {
    return origin;
  }
  return 'https://maestrivodnizza.cl';
}

export function getCorsHeaders(request) {
  return {
    'Access-Control-Allow-Origin': resolveAllowedOrigin(request),
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Vary': 'Origin',
  };
}

export function jsonResponse(request, data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...getCorsHeaders(request),
    },
  });
}

export function optionsResponse(request) {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}
