import { metric } from '@vercel/functions';
import { jsonResponse, optionsResponse } from '../../../lib/cors.js';
import {
  fetchMercadoPagoPayment,
  getMercadoPagoConfig,
  normalizePaymentDetails,
  searchMercadoPagoPaymentByOrder,
} from '../../../lib/mercadopago.js';
import { updateOrder } from '../../../lib/store.js';

export function OPTIONS(request) {
  return optionsResponse(request);
}

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const paymentId = url.searchParams.get('payment_id') || url.searchParams.get('collection_id');
    const orderId = url.searchParams.get('orderId') || url.searchParams.get('external_reference');
    const testMode = url.searchParams.get('mp_test') === '1';
    const cfg = getMercadoPagoConfig(testMode);

    if (!cfg.hasCredentials || (!paymentId && !orderId)) {
      metric('mercadopago.payment.verified', 1, { outcome: 'unconfigured' });
      return jsonResponse(request, {
        ok: true,
        verified: false,
        isTestMode: cfg.isTestMode,
        mpConfigured: cfg.hasCredentials,
      });
    }

    const mpPayment = paymentId
      ? await fetchMercadoPagoPayment(paymentId, testMode)
      : await searchMercadoPagoPaymentByOrder(orderId, testMode);

    const normalized = normalizePaymentDetails(mpPayment, testMode);
    if (!normalized) {
      metric('mercadopago.payment.verified', 1, { outcome: 'not_found' });
      return jsonResponse(request, {
        ok: true,
        verified: false,
        isTestMode: cfg.isTestMode,
        mpConfigured: true,
      });
    }

    const resolvedOrderId = mpPayment.external_reference || orderId || '';
    let storedOrder = null;
    if (resolvedOrderId) {
      try {
        storedOrder = await updateOrder(resolvedOrderId, {
          status: normalized.status,
          ...(normalized.status === 'PAGADO' ? { fulfillmentStatus: 'PAGADO' } : {}),
          paymentDetails: normalized.paymentDetails,
        });
      } catch (storeErr) {
        console.error('[MP Verify] Order update error:', storeErr);
      }
    }

    metric('mercadopago.payment.verified', 1, { outcome: normalized.status.toLowerCase() });
    return jsonResponse(request, {
      ok: true,
      verified: true,
      isTestMode: cfg.isTestMode,
      mpConfigured: true,
      orderId: resolvedOrderId,
      order: storedOrder,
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
