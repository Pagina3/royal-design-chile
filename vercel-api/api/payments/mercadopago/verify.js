import { metric } from '@vercel/functions';
import { jsonResponse, optionsResponse } from '../../../lib/cors.js';
import {
  fetchMercadoPagoPayment,
  getMercadoPagoConfig,
  normalizePaymentDetails,
  searchMercadoPagoPaymentByOrder,
} from '../../../lib/mercadopago.js';

export function OPTIONS(request) {
  return optionsResponse(request);
}

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const paymentId = url.searchParams.get('payment_id') || url.searchParams.get('collection_id');
    const orderId = url.searchParams.get('orderId') || url.searchParams.get('external_reference');
    const cfg = getMercadoPagoConfig();

    if (!cfg.hasCredentials || (!paymentId && !orderId)) {
      metric('mercadopago.payment.verified', 1, { outcome: 'unconfigured' });
      return jsonResponse(request, {
        ok: true,
        verified: false,
        mpConfigured: cfg.hasCredentials,
      });
    }

    const mpPayment = paymentId
      ? await fetchMercadoPagoPayment(paymentId)
      : await searchMercadoPagoPaymentByOrder(orderId);

    const normalized = normalizePaymentDetails(mpPayment);
    if (!normalized) {
      metric('mercadopago.payment.verified', 1, { outcome: 'not_found' });
      return jsonResponse(request, {
        ok: true,
        verified: false,
        mpConfigured: true,
      });
    }

    metric('mercadopago.payment.verified', 1, { outcome: normalized.status.toLowerCase() });
    return jsonResponse(request, {
      ok: true,
      verified: true,
      mpConfigured: true,
      orderId: mpPayment.external_reference || orderId || '',
      ...normalized,
    });
  } catch (err) {
    console.error('[MP Verify] Error:', err);
    metric('mercadopago.payment.verified', 1, { outcome: 'error' });
    return jsonResponse(
      request,
      { ok: false, error: err?.message || 'Error al verificar pago de Mercado Pago.' },
      500
    );
  }
}
