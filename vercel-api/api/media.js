import { get } from '@vercel/blob';
import { getCorsHeaders, optionsResponse } from '../lib/cors.js';

const SAFE_PATH_RE = /^products\/[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/i;

const MIME_MAP = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export function OPTIONS(request) {
  return optionsResponse(request);
}

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const pathname = String(url.searchParams.get('path') || '').trim();
    if (!SAFE_PATH_RE.test(pathname)) {
      return new Response('Invalid media path', {
        status: 400,
        headers: getCorsHeaders(request),
      });
    }

    const result = await get(pathname, { access: 'private' });
    if (!result || result.statusCode !== 200 || !result.stream) {
      return new Response('Not found', {
        status: 404,
        headers: getCorsHeaders(request),
      });
    }

    const ext = pathname.split('.').pop().toLowerCase();
    const contentType = result.blob?.contentType || MIME_MAP[ext] || 'image/jpeg';

    return new Response(result.stream, {
      status: 200,
      headers: {
        ...getCorsHeaders(request),
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (err) {
    console.error('[Media] Error:', err);
    return new Response('Error reading media', {
      status: 500,
      headers: getCorsHeaders(request),
    });
  }
}
