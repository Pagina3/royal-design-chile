import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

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

export const FREE_RM_SHIPPING_THRESHOLD = 0;
export const TRANSFER_DISCOUNT_RATE = 0.05;

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify({ orders: [] }, null, 2), 'utf8');
  }
}

function readAllOrders() {
  ensureStore();
  try {
    const raw = fs.readFileSync(ORDERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.orders) ? parsed.orders : [];
  } catch {
    return [];
  }
}

function writeAllOrders(orders) {
  ensureStore();
  fs.writeFileSync(ORDERS_FILE, JSON.stringify({ orders }, null, 2), 'utf8');
}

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

export function createOrder({ customer, items, paymentMethod, gatewayMeta = {} }) {
  const totals = calculateTotals({
    items,
    region: customer?.region || 'Coquimbo',
    paymentMethod,
  });

  if (totals.items.length === 0 || totals.total <= 0) {
    throw new Error('El carrito está vacío o contiene montos inválidos.');
  }

  const orderId = generateOrderId();
  const now = new Date().toISOString();

  const order = {
    orderId,
    createdAt: now,
    updatedAt: now,
    status: 'PENDIENTE',
    paymentMethod,
    customer: {
      fullName: String(customer?.fullName || '').trim(),
      rut: String(customer?.rut || '').trim(),
      email: String(customer?.email || '').trim(),
      phone: String(customer?.phone || '').trim(),
      region: String(customer?.region || 'Coquimbo').trim(),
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

  const orders = readAllOrders();
  orders.unshift(order);
  writeAllOrders(orders);

  return order;
}

export function getOrderById(orderId) {
  const orders = readAllOrders();
  return orders.find((o) => o.orderId === orderId) || null;
}

export function updateOrder(orderId, patchFn) {
  const orders = readAllOrders();
  const idx = orders.findIndex((o) => o.orderId === orderId);
  if (idx === -1) return null;

  const current = orders[idx];
  const updated = {
    ...current,
    ...patchFn(current),
    updatedAt: new Date().toISOString(),
  };
  orders[idx] = updated;
  writeAllOrders(orders);
  return updated;
}
