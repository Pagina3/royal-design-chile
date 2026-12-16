export const SHIPPING_RATES_CLP = {
  'Coquimbo': 0,
  'Región Metropolitana': 0,
  'Valparaíso': 0,
  "O'Higgins": 0,
  'Maule': 0,
  'Biobío': 0,
  'Ñuble': 0,
  'La Araucanía': 0,
  'Los Ríos': 0,
  'Los Lagos': 0,
  'Atacama': 0,
  'Antofagasta': 0,
  'Tarapacá': 0,
  'Arica y Parinacota': 0,
  'Aysén': 0,
  'Magallanes': 0,
};

export const FREE_COQUIMBO_SHIPPING_THRESHOLD = 0;
export const TRANSFER_DISCOUNT_RATE = 0.05;

export function calculateShippingClp(_region, _subtotal) {
  return 0;
}

export function calculateTotals({ items, region, paymentMethod }) {
  const sanitizedItems = (Array.isArray(items) ? items : []).map((item) => {
    const unitPrice = Math.max(0, Math.round(Number(item.unitPrice) || 0));
    const quantity = Math.max(1, Math.min(20, Math.round(Number(item.quantity) || 1)));
    return {
      productId: String(item.productId || ''),
      sku: String(item.sku || ''),
      name: String(item.name || 'Sillón Maestri Vodnizza'),
      colorName: String(item.colorName || ''),
      sizeLabel: String(item.sizeLabel || ''),
      unitPrice,
      quantity,
      lineTotal: unitPrice * quantity,
      image: String(item.image || ''),
    };
  });

  const subtotal = sanitizedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = calculateShippingClp(region, subtotal);
  const discount =
    paymentMethod === 'transfer' ? Math.round(subtotal * TRANSFER_DISCOUNT_RATE) : 0;
  const total = Math.max(0, subtotal - discount + shipping);

  return {
    items: sanitizedItems,
    subtotal,
    discount,
    shipping,
    total,
  };
}

export function generateOrderId() {
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  const timeSuffix = String(Date.now()).slice(-3);
  return `MV-2026-${randomPart}${timeSuffix}`;
}

export function buildOrderSnapshot({ customer, items, paymentMethod, gatewayMeta = {} }) {
  const region = String(customer?.region || 'Coquimbo').trim();
  const totals = calculateTotals({ items, region, paymentMethod });

  if (totals.items.length === 0 || totals.total <= 0) {
    throw new Error('El carrito está vacío o contiene montos inválidos.');
  }

  const orderId = generateOrderId();
  const now = new Date().toISOString();

  return {
    orderId,
    createdAt: now,
    updatedAt: now,
    status: paymentMethod === 'transfer' ? 'PENDIENTE_TRANSFERENCIA' : 'PENDIENTE',
    paymentMethod,
    customer: {
      fullName: String(customer?.fullName || '').trim(),
      rut: String(customer?.rut || '').trim(),
      email: String(customer?.email || '').trim(),
      phone: String(customer?.phone || '').trim(),
      region,
      comuna: String(customer?.comuna || '').trim(),
      address: String(customer?.address || '').trim(),
      documentType: customer?.documentType === 'factura' ? 'factura' : 'boleta',
      companyName: String(customer?.companyName || '').trim(),
      companyRut: String(customer?.companyRut || '').trim(),
      notes: String(customer?.notes || '').trim(),
    },
    items: totals.items,
    amounts: {
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      total: totals.total,
      currency: 'CLP',
    },
    paymentDetails: {
      gateway: paymentMethod,
      ...gatewayMeta,
    },
  };
}
