import { jsonResponse, optionsResponse } from '../lib/cors.js';
import { getMercadoPagoConfig } from '../lib/mercadopago.js';

export function OPTIONS(request) {
  return optionsResponse(request);
}

export function GET(request) {
  const mp = getMercadoPagoConfig();
  return jsonResponse(request, {
    ok: true,
    service: 'maestri-vodnizza-api',
    mpConfigured: mp.hasCredentials,
    mpTestConfigured: mp.hasTestCredentials,
    mode: mp.mode,
    appBaseUrl: (process.env.APP_BASE_URL || 'https://pagina3.github.io/maestri-vodnizza').trim(),
    timestamp: new Date().toISOString(),
  });
}
