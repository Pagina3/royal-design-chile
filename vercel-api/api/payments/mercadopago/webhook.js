import { metric } from '@vercel/functions';
import { jsonResponse, optionsResponse } from '../../../lib/cors.js';
import {
  fetchMercadoPagoPayment,
  getMercadoPagoConfig,
  normalizePaymentDetails,
} from '../../../lib/mercadopago.js';

export function OPTIONS(request) {
  return optionsResponse(request);
}

export function GET(request) {
  return jsonResponse(request, { ok: true, webhook: 'active' });
}

export async function POST(request) {
  try {
    const url = new URL(request.url);
    const testMode = url.searchParams.get('mp_test') === '1';
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const topic = body?.type || body?.topic || url.searchParams.get('topic') || url.searchParams.get('type') || '';
    const paymentId =
      body?.data?.id ||
      url.searchParams.get('data.id') ||
      (topic === 'payment' ? body?.id || url.searchParams.get('id') : null);

    const cfg = getMercadoPagoConfig(testMode);
    if (!cfg.hasCredentials || !paymentId) {
      metric('mercadopago.webhook.processed', 1, { outcome: 'ignored' });
      return jsonResponse(request, { ok: true, received: true, verified: false });
    }

    const mpPayment = await fetchMercadoPagoPayment(paymentId, testMode);
    const normalized = normalizePaymentDetails(mpPayment, testMode);

    console.log(
      '[MP Webhook]',
      JSON.stringify({
        topic,
        testMode,
        paymentId: String(paymentId),
        orderId: mpPayment?.external_reference || null,
        status: normalized?.status || 'UNKNOWN',
        mpStatus: normalized?.paymentDetails?.mpStatus || null,
        amount: normalized?.paymentDetails?.transactionAmount || null,
      })
    );

    metric('mercadopago.webhook.processed', 1, {
      outcome: normalized?.status?.toLowerCase() || 'unknown',
    });

    return jsonResponse(request, {
      ok: true,
      received: true,
      verified: Boolean(normalized),
      orderId: mpPayment?.external_reference || null,
      status: normalized?.status || null,
    });
  } catch (err) {
    console.error('[MP Webhook] Error:', err);
    metric('mercadopago.webhook.processed', 1, { outcome: 'error' });
    return jsonResponse(request, { ok: true, received: true });
  }
}
