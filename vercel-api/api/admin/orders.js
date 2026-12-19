import { jsonResponse, optionsResponse } from '../../lib/cors.js';
import { verifyAdminRequest } from '../../lib/adminAuth.js';
import { listAllOrders, updateOrder } from '../../lib/store.js';

const ALLOWED_STATUSES = new Set([
  'PENDIENTE',
  'PENDIENTE_TRANSFERENCIA',
  'PAGADO',
  'EN_FABRICACION',
  'LISTO_DESPACHO',
  'ENTREGADO',
  'RECHAZADO',
  'CANCELADO',
]);

export function OPTIONS(request) {
  return optionsResponse(request);
}

export async function GET(request) {
  const check = verifyAdminRequest(request);
  if (!check.ok) {
    return jsonResponse(request, { ok: false, error: check.error }, 401);
  }

  try {
    const orders = await listAllOrders();

    let paidOrders = 0;
    let pendingOrders = 0;
    let totalRevenueClp = 0;

    for (const o of orders) {
      const s = String(o.fulfillmentStatus || o.status || '').toUpperCase();
      const total = Math.round(Number(o.amounts?.total) || 0);
      if (['PAGADO', 'EN_FABRICACION', 'LISTO_DESPACHO', 'ENTREGADO'].includes(s)) {
        paidOrders++;
        totalRevenueClp += total;
      } else if (['PENDIENTE', 'PENDIENTE_TRANSFERENCIA'].includes(s)) {
        pendingOrders++;
      }
    }

    return jsonResponse(request, {
      ok: true,
      orders,
      summary: {
        totalOrders: orders.length,
        paidOrders,
        pendingOrders,
        totalRevenueClp,
      },
    });
  } catch (err) {
    console.error('[Admin Orders GET] Error:', err);
    return jsonResponse(
      request,
      { ok: false, error: err?.message || 'Error al cargar pedidos.' },
      500
    );
  }
}

export async function PATCH(request) {
  const check = verifyAdminRequest(request);
  if (!check.ok) {
    return jsonResponse(request, { ok: false, error: check.error }, 401);
  }

  try {
    const body = await request.json();
    const orderId = String(body?.orderId || '').trim();
    if (!orderId) {
      return jsonResponse(request, { ok: false, error: 'Falta orderId.' }, 400);
    }

    const patch = {};
    if (body?.fulfillmentStatus) {
      const st = String(body.fulfillmentStatus).toUpperCase().trim();
      if (!ALLOWED_STATUSES.has(st)) {
        return jsonResponse(request, { ok: false, error: 'Estado inválido.' }, 400);
      }
      patch.fulfillmentStatus = st;
    }

    if (body?.status) {
      const st = String(body.status).toUpperCase().trim();
      if (ALLOWED_STATUSES.has(st)) {
        patch.status = st;
      }
    }

    if (typeof body?.adminNote === 'string') {
      patch.adminNote = body.adminNote.slice(0, 1000);
    }

    const updated = await updateOrder(orderId, patch);
    if (!updated) {
      return jsonResponse(request, { ok: false, error: 'Pedido no encontrado.' }, 404);
    }

    return jsonResponse(request, { ok: true, order: updated });
  } catch (err) {
    console.error('[Admin Orders PATCH] Error:', err);
    return jsonResponse(
      request,
      { ok: false, error: err?.message || 'Error al actualizar pedido.' },
      500
    );
  }
}
