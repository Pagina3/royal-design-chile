import { metric } from '@vercel/functions';
import { jsonResponse, optionsResponse } from '../../../lib/cors.js';
import { createMercadoPagoPreference } from '../../../lib/mercadopago.js';
import { buildOrderSnapshot } from '../../../lib/orders.js';
import { saveOrder } from '../../../lib/store.js';

export function OPTIONS(request) {
  return optionsResponse(request);
}

export async function POST(request) {
  const startedAt = performance.now();
  let outcome = 'error';
  let mode = 'unknown';

  try {
    const body = await request.json();
    const { customer, items } = body || {};
    const testMode = Boolean(body?.testMode);

    const order = buildOrderSnapshot({
      customer,
      items,
      paymentMethod: 'mercadopago',
    });

    const apiBaseUrl = new URL(request.url).origin;
    const appBaseUrl = (
      process.env.APP_BASE_URL || 'https://pagina3.github.io/maestri-vodnizza'
    ).trim();

    const pref = await createMercadoPagoPreference({
      order,
      appBaseUrl,
      apiBaseUrl,
      testMode,
    });

    order.paymentDetails = {
      ...order.paymentDetails,
      preferenceId: pref.preferenceId,
      mode: pref.mode,
      isTestMode: Boolean(pref.isTestMode),
    };

    try {
      await saveOrder(order);
    } catch (storeErr) {
      console.error('[MP Create] Order persist error:', storeErr);
    }

    mode = pref.mode;
    outcome = 'success';
    metric('mercadopago.preference.created', 1, { outcome, mode });

    return jsonResponse(request, {
      ok: true,
      orderId: order.orderId,
      order,
      amounts: order.amounts,
      ...pref,
    });
  } catch (err) {
    console.error('[MP Create] Error:', err);
    metric('mercadopago.preference.created', 1, { outcome, mode });
    return jsonResponse(
      request,
      { ok: false, error: err?.message || 'Error al iniciar pago con Mercado Pago.' },
      400
    );
  } finally {
    metric('mercadopago.preference.duration_ms', Math.round(performance.now() - startedAt), {
      outcome,
    });
  }
}
