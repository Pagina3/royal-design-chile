import { calculateShippingEstimate } from '../config/store';

export type GatewayId = 'webpay' | 'mercadopago' | 'khipu' | 'transfer';

export interface CheckoutCustomer {
  fullName: string;
  rut: string;
  email: string;
  phone: string;
  region: string;
  comuna: string;
  address: string;
  documentType: 'boleta' | 'factura';
  companyName?: string;
  companyRut?: string;
  notes?: string;
}

export interface CheckoutItemPayload {
  productId: string;
  sku: string;
  name: string;
  colorName: string;
  sizeLabel: string;
  unitPrice: number;
  quantity: number;
  image?: string;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  updatedAt?: string;
  status: string;
  paymentMethod: GatewayId;
  customer: CheckoutCustomer;
  items: Array<CheckoutItemPayload & { lineTotal: number }>;
  amounts: {
    subtotal: number;
    discount: number;
    shipping: number;
    total: number;
    currency?: string;
  };
  paymentDetails: Record<string, any>;
}

const LOCAL_ORDERS_KEY = 'rdc_orders_v1';
const DEFAULT_API_BASE_URL = 'https://maestri-vodnizza-api.vercel.app';
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')
    ? DEFAULT_API_BASE_URL
    : '')
).replace(/\/+$/, '');

const LOCAL_BANK_ACCOUNT = {
  bankName: 'Banco Santander Chile',
  accountType: 'Cuenta Corriente',
  accountNumber: '0-000-7482910-4',
  holderName: 'Maestri Vodnizza SpA',
  rut: '77.482.910-K',
  email: 'pagos@maestrivodnizza.cl',
  discountPercent: 5,
  expirationHours: 48,
};

function readLocalOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalOrders(orders: OrderRecord[]) {
  try {
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // ignore storage errors
  }
}

function buildLocalOrder(
  customer: CheckoutCustomer,
  items: CheckoutItemPayload[],
  paymentMethod: GatewayId,
  gatewayMeta: Record<string, any> = {}
): OrderRecord {
  const sanitizedItems = items.map((item) => ({
    ...item,
    lineTotal: item.unitPrice * item.quantity,
  }));
  const subtotal = sanitizedItems.reduce((acc, i) => acc + i.lineTotal, 0);
  const shipping = calculateShippingEstimate(customer.region, subtotal);
  const discount = paymentMethod === 'transfer' ? Math.round(subtotal * 0.05) : 0;
  const total = Math.max(0, subtotal - discount + shipping);

  const randomPart = Math.floor(1000 + Math.random() * 9000);
  const suffix = String(Date.now()).slice(-3);
  const orderId = `MV-2026-${randomPart}${suffix}`;
  const now = new Date().toISOString();

  const order: OrderRecord = {
    orderId,
    createdAt: now,
    updatedAt: now,
    status: paymentMethod === 'transfer' ? 'PENDIENTE_TRANSFERENCIA' : 'PENDIENTE',
    paymentMethod,
    customer,
    items: sanitizedItems,
    amounts: {
      subtotal,
      discount,
      shipping,
      total,
      currency: 'CLP',
    },
    paymentDetails: {
      gateway: paymentMethod,
      mode: 'sandbox_sim',
      ...gatewayMeta,
    },
  };

  const orders = readLocalOrders();
  orders.unshift(order);
  writeLocalOrders(orders);
  return order;
}

function saveLocalOrder(order: OrderRecord) {
  const orders = readLocalOrders();
  const idx = orders.findIndex((o) => o.orderId === order.orderId);
  if (idx === -1) {
    orders.unshift(order);
  } else {
    orders[idx] = order;
  }
  writeLocalOrders(orders);
}

function updateLocalOrder(orderId: string, patchFn: (o: OrderRecord) => Partial<OrderRecord>) {
  const orders = readLocalOrders();
  const idx = orders.findIndex((o) => o.orderId === orderId);
  if (idx === -1) return null;
  const updated = {
    ...orders[idx],
    ...patchFn(orders[idx]),
    updatedAt: new Date().toISOString(),
  };
  orders[idx] = updated;
  writeLocalOrders(orders);
  return updated;
}

async function tryApiPost<T>(endpoint: string, body: unknown): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.status === 404) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Error en pasarela de pago.');
    }
    return data as T;
  } catch (err: any) {
    // Only fall back on network/static-404 errors, rethrow validation errors from backend
    if (err instanceof TypeError || err?.name === 'SyntaxError') {
      return null;
    }
    if (err?.message && !err.message.includes('Failed to fetch')) {
      throw err;
    }
    return null;
  }
}

export function isMercadoPagoTestMode(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('mp_test') === '1';
}

export async function createPaymentSession(
  gateway: GatewayId,
  payload: { customer: CheckoutCustomer; items: CheckoutItemPayload[]; testMode?: boolean }
) {
  const endpointMap: Record<GatewayId, string> = {
    webpay: '/api/payments/webpay/create',
    mercadopago: '/api/payments/mercadopago/create',
    khipu: '/api/payments/khipu/create',
    transfer: '/api/payments/transfer/create',
  };

  const bodyPayload =
    gateway === 'mercadopago'
      ? { ...payload, testMode: payload.testMode ?? isMercadoPagoTestMode() }
      : payload;

  const apiData = await tryApiPost<any>(endpointMap[gateway], bodyPayload);
  if (apiData) {
    if (apiData.order) {
      saveLocalOrder(apiData.order);
    }
    return apiData;
  }

  // Static hosting fallback (GitHub Pages / offline demo)
  if (gateway === 'transfer') {
    const order = buildLocalOrder(payload.customer, payload.items, 'transfer', {
      bankAccount: LOCAL_BANK_ACCOUNT,
    });
    return {
      ok: true,
      order,
      bankAccount: LOCAL_BANK_ACCOUNT,
    };
  }

  const order = buildLocalOrder(payload.customer, payload.items, gateway);

  if (gateway === 'webpay') {
    return {
      ok: true,
      mode: 'sandbox_sim',
      orderId: order.orderId,
      amounts: order.amounts,
      token: `tbk_sim_${Date.now().toString(36)}`,
    };
  }

  if (gateway === 'mercadopago') {
    return {
      ok: true,
      mode: 'sandbox_sim',
      orderId: order.orderId,
      amounts: order.amounts,
      preferenceId: `MP-SIM-${Date.now().toString(36).toUpperCase()}`,
    };
  }

  return {
    ok: true,
    mode: 'sandbox_sim',
    orderId: order.orderId,
    amounts: order.amounts,
    paymentId: `KHP-${Date.now().toString(36).toUpperCase()}`,
  };
}

export async function confirmPaymentSimulation(
  gateway: Exclude<GatewayId, 'transfer'>,
  params: {
    orderId: string;
    token?: string;
    simulation: Record<string, any>;
  }
) {
  const endpointMap: Record<Exclude<GatewayId, 'transfer'>, string> = {
    webpay: '/api/payments/webpay/commit',
    mercadopago: '/api/payments/mercadopago/confirm',
    khipu: '/api/payments/khipu/confirm',
  };

  const apiData = await tryApiPost<any>(endpointMap[gateway], params);
  if (apiData) return apiData;

  const approved = params.simulation?.outcome !== 'rejected';
  const updated = updateLocalOrder(params.orderId, (current) => {
    if (gateway === 'webpay') {
      const isDebit = params.simulation.cardType === 'debit';
      const installments = isDebit
        ? 0
        : Math.max(1, Math.min(12, Number(params.simulation.installments) || 1));
      return {
        status: approved ? 'PAGADO' : 'RECHAZADO',
        paymentDetails: {
          ...current.paymentDetails,
          authorizationCode: approved
            ? String(Math.floor(100000 + Math.random() * 899999))
            : null,
          paymentTypeLabel: isDebit
            ? 'Redcompra Débito'
            : installments > 1
            ? `Crédito ${installments} cuotas sin interés`
            : 'Crédito 1 cuota',
          installmentsNumber: installments,
          cardLast4: params.simulation.cardLast4 || '6623',
          transactionDate: new Date().toISOString(),
        },
      };
    }

    if (gateway === 'mercadopago') {
      const method = params.simulation.method || 'credit_card';
      const installments =
        method === 'credit_card'
          ? Math.max(1, Math.min(12, Number(params.simulation.installments) || 6))
          : 1;
      return {
        status: approved ? 'PAGADO' : 'RECHAZADO',
        paymentDetails: {
          ...current.paymentDetails,
          mpPaymentId: approved
            ? `MP-${Math.floor(100000000 + Math.random() * 899999999)}`
            : null,
          methodLabel:
            method === 'account_money'
              ? 'Saldo en Mercado Pago / Mercado Libre'
              : method === 'debit_card'
              ? 'Tarjeta de Débito vía Mercado Pago'
              : `Tarjeta de Crédito vía Mercado Pago (${installments} cuotas sin interés)`,
          installments,
          transactionDate: new Date().toISOString(),
        },
      };
    }

    return {
      status: approved ? 'PAGADO' : 'RECHAZADO',
      paymentDetails: {
        ...current.paymentDetails,
        khipuTransactionId: approved
          ? `khipu-${Math.random().toString(36).slice(2, 10)}`
          : null,
        bankName: params.simulation.bankName || 'Banco Santander Chile',
        transactionDate: new Date().toISOString(),
      },
    };
  });

  if (!updated) {
    throw new Error('Orden no encontrada.');
  }

  return { ok: approved, order: updated };
}

export async function verifyMercadoPagoReturn(
  orderId: string,
  paymentId?: string | null,
  mpStatus?: string | null,
  testMode = isMercadoPagoTestMode()
): Promise<OrderRecord | null> {
  let verifiedPayload: any = null;
  try {
    const query = new URLSearchParams({ orderId });
    if (paymentId) query.set('payment_id', paymentId);
    if (testMode) query.set('mp_test', '1');
    const res = await fetch(`${API_BASE_URL}/api/payments/mercadopago/verify?${query.toString()}`);
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data?.verified && data?.status) {
        verifiedPayload = data;
        const updated = updateLocalOrder(orderId, (current) => ({
          status: data.status,
          paymentDetails: {
            ...current.paymentDetails,
            ...data.paymentDetails,
          },
        }));
        if (updated) return updated;
      }
    }
  } catch {
    // fallback to local order + query status
  }

  const resolvedStatus =
    verifiedPayload?.status ||
    (mpStatus === 'approved'
      ? 'PAGADO'
      : mpStatus === 'pending' || mpStatus === 'in_process'
      ? 'PENDIENTE'
      : mpStatus
      ? 'RECHAZADO'
      : null);

  if (resolvedStatus) {
    const updated = updateLocalOrder(orderId, (current) => ({
      status: resolvedStatus,
      paymentDetails: {
        ...current.paymentDetails,
        ...(verifiedPayload?.paymentDetails || {}),
        mpPaymentId:
          verifiedPayload?.paymentDetails?.mpPaymentId ||
          paymentId ||
          current.paymentDetails?.mpPaymentId ||
          null,
        mpStatus: verifiedPayload?.paymentDetails?.mpStatus || mpStatus || undefined,
        transactionDate:
          verifiedPayload?.paymentDetails?.transactionDate || new Date().toISOString(),
      },
    }));
    if (updated) return updated;

    // Fresh tab / different device fallback: synthesize order receipt from verified API/query params
    const fallbackItems =
      Array.isArray(verifiedPayload?.items) && verifiedPayload.items.length > 0
        ? verifiedPayload.items
        : [];
    const itemsSum = fallbackItems.reduce(
      (sum: number, item: any) => sum + (Number(item.lineTotal) || 0),
      0
    );
    const totalAmount =
      Number(verifiedPayload?.paymentDetails?.transactionAmount) || itemsSum;
    const nowIso =
      verifiedPayload?.paymentDetails?.transactionDate || new Date().toISOString();

    const syntheticOrder: OrderRecord = {
      orderId,
      createdAt: nowIso,
      updatedAt: nowIso,
      status: resolvedStatus,
      paymentMethod: 'mercadopago',
      customer: {
        fullName: verifiedPayload?.payerName || 'Cliente Maestri Vodnizza',
        rut: '—',
        email: verifiedPayload?.payerEmail || 'pagos@maestrivodnizza.cl',
        phone: '—',
        region: 'Chile',
        comuna: 'Despacho coordinado',
        address: 'Coordinar vía WhatsApp',
        documentType: 'boleta',
      },
      items: fallbackItems,
      amounts: {
        subtotal: totalAmount,
        discount: 0,
        shipping: 0,
        total: totalAmount,
        currency: 'CLP',
      },
      paymentDetails: {
        gateway: 'mercadopago',
        mode: testMode ? 'sandbox_live' : 'production',
        ...(verifiedPayload?.paymentDetails || {}),
        mpPaymentId:
          verifiedPayload?.paymentDetails?.mpPaymentId || paymentId || null,
        mpStatus: verifiedPayload?.paymentDetails?.mpStatus || mpStatus || undefined,
        methodLabel:
          verifiedPayload?.paymentDetails?.methodLabel || 'Mercado Pago Checkout Pro',
        transactionDate: nowIso,
      },
    };

    saveLocalOrder(syntheticOrder);
    return syntheticOrder;
  }

  return fetchOrderById(orderId);
}

export async function fetchOrderById(orderId: string): Promise<OrderRecord | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}`);
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data.ok && data.order) return data.order;
    }
  } catch {
    // fallback to local orders
  }
  const orders = readLocalOrders();
  return orders.find((o) => o.orderId === orderId) || null;
}
