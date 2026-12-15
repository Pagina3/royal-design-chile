export const SHIPPING_RATES_CLP = {
  'Coquimbo': 19990,
  'Región Metropolitana': 39990,
  'Valparaíso': 44990,
  "O'Higgins": 54990,
  'Maule': 59990,
  'Biobío': 69990,
  'Ñuble': 64990,
  'La Araucanía': 74990,
  'Los Ríos': 79990,
  'Los Lagos': 79990,
  'Atacama': 49990,
  'Antofagasta': 69990,
  'Tarapacá': 79990,
  'Arica y Parinacota': 84990,
  'Aysén': 89990,
  'Magallanes': 89990,
};

export const FREE_COQUIMBO_SHIPPING_THRESHOLD = 1000000;
export const TRANSFER_DISCOUNT_RATE = 0.05;

export function calculateShippingClp(region, subtotal) {
  if (region === 'Coquimbo' && subtotal >= FREE_COQUIMBO_SHIPPING_THRESHOLD) {
    return 0;
  }
  return SHIPPING_RATES_CLP[region] ?? 59990;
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
