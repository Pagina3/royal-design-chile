const MP_API_BASE = 'https://api.mercadopago.com';

export function getMercadoPagoConfig() {
  const accessToken = (process.env.MP_ACCESS_TOKEN || '').trim();
  return {
    hasCredentials: Boolean(accessToken),
    mode: accessToken ? 'redirect' : 'sandbox_sim',
    accessToken,
  };
}

export async function createMercadoPagoPreference({ order, appBaseUrl, apiBaseUrl }) {
  const cfg = getMercadoPagoConfig();
  const cleanAppBase = (appBaseUrl || 'https://pagina3.github.io/maestri-vodnizza').replace(/\/+$/, '');
  const cleanApiBase = (apiBaseUrl || '').replace(/\/+$/, '');

  if (!cfg.hasCredentials) {
    return {
      mode: 'sandbox_sim',
      mpConfigured: false,
      preferenceId: `MP-SIM-${Date.now().toString(36).toUpperCase()}`,
      amount: order.amounts.total,
    };
  }

  const items = order.items.map((item) => ({
    id: item.sku || item.productId,
    title: `${item.name} (${item.colorName} · ${item.sizeLabel})`,
    quantity: item.quantity,
    currency_id: 'CLP',
    unit_price: Math.round(item.unitPrice),
  }));

  if (order.amounts.shipping > 0) {
    items.push({
      id: 'DESPACHO-MV',
      title: `Despacho e Instalación (${order.customer.region})`,
      quantity: 1,
      currency_id: 'CLP',
      unit_price: Math.round(order.amounts.shipping),
    });
  }

  const body = {
    items,
    payer: {
      name: order.customer.fullName,
      email: order.customer.email,
    },
    external_reference: order.orderId,
    statement_descriptor: 'MAESTRI VODNIZZA',
    back_urls: {
      success: `${cleanAppBase}/?mp_status=approved&orderId=${encodeURIComponent(order.orderId)}`,
      failure: `${cleanAppBase}/?mp_status=failure&orderId=${encodeURIComponent(order.orderId)}`,
      pending: `${cleanAppBase}/?mp_status=pending&orderId=${encodeURIComponent(order.orderId)}`,
    },
    auto_return: 'approved',
  };

  if (cleanApiBase) {
    body.notification_url = `${cleanApiBase}/api/payments/mercadopago/webhook`;
  }

  const response = await fetch(`${MP_API_BASE}/checkout/preferences`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error('[MercadoPago] Preference creation error:', response.status, errText);
    throw new Error(`Mercado Pago rechazó la creación de preferencia (${response.status}).`);
  }

  const data = await response.json();
  return {
    mode: 'redirect',
    mpConfigured: true,
    preferenceId: data.id,
    initPoint: data.init_point || data.sandbox_init_point,
    amount: order.amounts.total,
  };
}

export async function fetchMercadoPagoPayment(paymentId) {
  const cfg = getMercadoPagoConfig();
  if (!cfg.hasCredentials || !paymentId) return null;

  const response = await fetch(`${MP_API_BASE}/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: {
      Authorization: `Bearer ${cfg.accessToken}`,
    },
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error('[MercadoPago] Payment lookup error:', response.status, errText);
    return null;
  }

  return response.json();
}

export async function searchMercadoPagoPaymentByOrder(orderId) {
  const cfg = getMercadoPagoConfig();
  if (!cfg.hasCredentials || !orderId) return null;

  const response = await fetch(
    `${MP_API_BASE}/v1/payments/search?external_reference=${encodeURIComponent(
      orderId
    )}&sort=date_created&criteria=desc&limit=1`,
    {
      headers: {
        Authorization: `Bearer ${cfg.accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    console.error('[MercadoPago] Payment search error:', response.status, errText);
    return null;
  }

  const data = await response.json();
  return Array.isArray(data?.results) && data.results.length > 0 ? data.results[0] : null;
}

export function normalizePaymentDetails(mpPayment) {
  if (!mpPayment) return null;

  const rawStatus = String(mpPayment.status || '').toLowerCase();
  const status =
    rawStatus === 'approved'
      ? 'PAGADO'
      : rawStatus === 'pending' || rawStatus === 'in_process' || rawStatus === 'authorized'
      ? 'PENDIENTE'
      : 'RECHAZADO';

  const installments = Math.max(1, Number(mpPayment.installments) || 1);
  const methodId = String(mpPayment.payment_type_id || mpPayment.payment_method_id || '');
  const methodLabel =
    methodId === 'account_money'
      ? 'Saldo en Mercado Pago / Mercado Libre'
      : methodId === 'debit_card'
      ? 'Tarjeta de Débito vía Mercado Pago'
      : methodId === 'credit_card'
      ? `Tarjeta de Crédito vía Mercado Pago (${installments} ${installments === 1 ? 'cuota' : 'cuotas'})`
      : `Mercado Pago (${mpPayment.payment_method_id || 'Checkout Pro'})`;

  return {
    status,
    paymentDetails: {
      gateway: 'mercadopago',
      mode: mpPayment.live_mode === false ? 'sandbox_live' : 'production',
      mpPaymentId: String(mpPayment.id || ''),
      mpStatus: rawStatus,
      mpStatusDetail: String(mpPayment.status_detail || ''),
      methodLabel,
      installments,
      transactionAmount: Number(mpPayment.transaction_amount) || 0,
      transactionDate: mpPayment.date_approved || mpPayment.date_created || new Date().toISOString(),
    },
  };
}
