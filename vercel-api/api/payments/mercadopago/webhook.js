import { metric } from '@vercel/functions';
import { jsonResponse, optionsResponse } from '../../../lib/cors.js';
import {
  fetchMercadoPagoPayment,
  getMercadoPagoConfig,
  normalizePaymentDetails,
} from '../../../lib/mercadopago.js';
import { getOrder, saveOrder, updateOrder } from '../../../lib/store.js';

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
    const resolvedOrderId = mpPayment?.external_reference || (paymentId ? `MP-${paymentId}` : null);

    if (normalized && resolvedOrderId) {
      try {
        const existing = await getOrder(resolvedOrderId);
        if (existing) {
          await updateOrder(resolvedOrderId, {
            status: normalized.status,
            ...(normalized.status === 'PAGADO' && existing.fulfillmentStatus !== 'ENTREGADO'
              ? { fulfillmentStatus: existing.fulfillmentStatus === 'EN_FABRICACION' || existing.fulfillmentStatus === 'LISTO_DESPACHO' ? existing.fulfillmentStatus : 'PAGADO' }
              : {}),
            paymentDetails: normalized.paymentDetails,
          });
        } else {
          const payer = mpPayment?.payer || {};
          const rawItems = Array.isArray(mpPayment?.additional_info?.items)
            ? mpPayment.additional_info.items
            : [];
          const mappedItems = rawItems.map((it) => ({
            productId: String(it.id || ''),
            sku: String(it.id || ''),
            name: String(it.title || 'Producto Maestri Vodnizza'),
            colorName: '',
            sizeLabel: '',
            unitPrice: Math.round(Number(it.unit_price) || 0),
            quantity: Math.max(1, Math.round(Number(it.quantity) || 1)),
            lineTotal: Math.round((Number(it.unit_price) || 0) * (Number(it.quantity) || 1)),
          }));
          const amount = Math.round(Number(mpPayment?.transaction_amount) || 0);
          await saveOrder({
            orderId: resolvedOrderId,
            createdAt: mpPayment?.date_created || new Date().toISOString(),
            status: normalized.status,
            fulfillmentStatus: normalized.status,
            paymentMethod: 'mercadopago',
            customer: {
              fullName: [payer.first_name, payer.last_name].filter(Boolean).join(' ').trim() || 'Cliente Mercado Pago',
              rut: String(payer.identification?.number || ''),
              email: String(payer.email || ''),
              phone: payer.phone ? `${payer.phone.area_code || ''} ${payer.phone.number || ''}`.trim() : '',
              region: '',
              comuna: '',
              address: '',
              documentType: 'boleta',
              notes: 'Registrado automáticamente desde webhook Mercado Pago.',
            },
            items: mappedItems,
            amounts: {
              subtotal: amount,
              discount: 0,
              shipping: 0,
              total: amount,
              currency: 'CLP',
            },
            paymentDetails: {
              gateway: 'mercadopago',
              ...normalized.paymentDetails,
            },
          });
        }
      } catch (storeErr) {
        console.error('[MP Webhook] Store persist error:', storeErr);
      }
    }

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
