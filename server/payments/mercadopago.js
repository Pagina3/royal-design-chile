/**
 * Integración Mercado Pago / Mercado Libre Checkout Pro (Chile - CLP)
 * Documentación oficial: https://www.mercadopago.cl/developers/es/reference/preferences/_checkout_preferences/post
 */

export function getMercadoPagoConfig() {
  const accessToken = (process.env.MP_ACCESS_TOKEN || '').trim();
  return {
    hasCredentials: Boolean(accessToken),
    mode: accessToken ? 'redirect' : 'sandbox_sim',
    accessToken,
  };
}

export async function createMercadoPagoPreference({ order, baseUrl }) {
  const cfg = getMercadoPagoConfig();

  const items = order.items.map((item) => ({
    id: item.sku || item.productId,
    title: `${item.name} (${item.colorName} · ${item.sizeLabel})`,
    quantity: item.quantity,
    currency_id: 'CLP',
    unit_price: Math.round(item.unitPrice),
  }));

  if (order.amounts.shipping > 0) {
    items.push({
      id: 'DESPACHO-RDC',
      title: `Despacho e Instalación (${order.customer.region})`,
      quantity: 1,
      currency_id: 'CLP',
      unit_price: Math.round(order.amounts.shipping),
    });
  }

  if (cfg.hasCredentials) {
    try {
      const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items,
          payer: {
            name: order.customer.fullName,
            email: order.customer.email,
          },
          external_reference: order.orderId,
          statement_descriptor: 'ROYAL DESIGN CHILE',
          back_urls: {
            success: `${baseUrl}/?mp_status=approved&orderId=${encodeURIComponent(order.orderId)}`,
            failure: `${baseUrl}/?mp_status=failure&orderId=${encodeURIComponent(order.orderId)}`,
            pending: `${baseUrl}/?mp_status=pending&orderId=${encodeURIComponent(order.orderId)}`,
          },
          auto_return: 'approved',
        }),
      });

      if (response.ok) {
        const data = await response.json();
        return {
          mode: 'redirect',
          preferenceId: data.id,
          initPoint: data.init_point || data.sandbox_init_point,
          amount: order.amounts.total,
        };
      }
      const errText = await response.text();
      console.warn('[MercadoPago] API fallback to sandbox_sim:', response.status, errText);
    } catch (err) {
      console.warn('[MercadoPago] Network fallback to sandbox_sim:', err.message);
    }
  }

  return {
    mode: 'sandbox_sim',
    preferenceId: `MP-SIM-${Date.now().toString(36).toUpperCase()}`,
    amount: order.amounts.total,
  };
}

export function confirmMercadoPagoSimulation({ simulation = {} }) {
  const approved = simulation.outcome !== 'rejected';
  const method = simulation.method || 'account_money';
  const installments =
    method === 'credit_card'
      ? Math.max(1, Math.min(12, Number(simulation.installments) || 6))
      : 1;

  return {
    approved,
    status: approved ? 'APROBADO' : 'RECHAZADO',
    paymentId: approved ? `MP-${Math.floor(100000000 + Math.random() * 899999999)}` : null,
    methodLabel:
      method === 'account_money'
        ? 'Saldo en Mercado Pago / Mercado Libre'
        : method === 'debit_card'
        ? 'Tarjeta de Débito vía Mercado Pago'
        : `Tarjeta de Crédito vía Mercado Pago (${installments} cuotas sin interés)`,
    installments,
    transactionDate: new Date().toISOString(),
  };
}
