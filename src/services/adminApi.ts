export const DEFAULT_API_BASE_URL = 'https://maestri-vodnizza-api.vercel.app';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (typeof window !== 'undefined' &&
  (window.location.hostname.endsWith('github.io') ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1')
    ? DEFAULT_API_BASE_URL
    : '')
).replace(/\/+$/, '');

export const ADMIN_TOKEN_STORAGE_KEY = 'mv_superadmin_token_v1';

export interface ProductOverride {
  basePrice?: number;
  compareAtPrice?: number;
  priceOnRequest?: boolean;
  hidden?: boolean;
  image?: string;
  sizePrices?: Record<string, number>;
  colorImages?: Record<string, string>;
  updatedAt?: string;
}

export interface CatalogOverridesPayload {
  updatedAt: string | null;
  products: Record<string, ProductOverride>;
}

export interface AdminOrder {
  orderId: string;
  createdAt: string;
  updatedAt?: string;
  status: string;
  fulfillmentStatus?: string;
  adminNote?: string;
  paymentMethod: string;
  customer: {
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
  };
  items: Array<{
    productId: string;
    sku: string;
    name: string;
    colorName: string;
    sizeLabel: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
    image?: string;
  }>;
  amounts: {
    subtotal: number;
    discount: number;
    shipping: number;
    total: number;
    currency?: string;
  };
  paymentDetails: Record<string, any>;
}

export interface AdminOrdersSummary {
  totalOrders: number;
  paidOrders: number;
  pendingOrders: number;
  totalRevenueClp: number;
}

export function resolveApiUrl(path: string): string {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function fetchCatalogOverrides(): Promise<CatalogOverridesPayload> {
  try {
    const res = await fetch(resolveApiUrl('/api/catalog/overrides'), {
      cache: 'no-store',
    });
    if (!res.ok) return { updatedAt: null, products: {} };
    const data = await res.json();
    if (!data || !data.products || typeof data.products !== 'object') {
      return { updatedAt: null, products: {} };
    }
    return {
      updatedAt: data.updatedAt || null,
      products: data.products,
    };
  } catch {
    return { updatedAt: null, products: {} };
  }
}

export async function adminLogin(password: string): Promise<{ token: string; expiresAt: string }> {
  const res = await fetch(resolveApiUrl('/api/admin/auth'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.token) {
    throw new Error(data?.error || 'Contraseña incorrecta.');
  }
  return { token: data.token, expiresAt: data.expiresAt };
}

export async function adminCheckSession(token: string): Promise<boolean> {
  try {
    const res = await fetch(resolveApiUrl('/api/admin/auth'), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function adminSaveProductOverride(
  token: string,
  payload: { productId: string; patch?: ProductOverride; reset?: boolean }
): Promise<CatalogOverridesPayload> {
  const res = await fetch(resolveApiUrl('/api/admin/products'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || 'No se pudieron guardar los cambios.');
  }
  return { updatedAt: data.updatedAt || null, products: data.products || {} };
}

export async function adminUploadPhoto(
  token: string,
  payload: { productId: string; colorId?: string; dataUrl: string }
): Promise<{ pathname: string; url: string }> {
  const res = await fetch(resolveApiUrl('/api/admin/upload'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.url) {
    throw new Error(data?.error || 'No se pudo subir la foto.');
  }
  return { pathname: data.pathname, url: data.url };
}

export async function adminFetchOrders(
  token: string
): Promise<{ orders: AdminOrder[]; summary: AdminOrdersSummary }> {
  const res = await fetch(resolveApiUrl('/api/admin/orders'), {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || 'No se pudieron cargar los pedidos.');
  }
  return {
    orders: Array.isArray(data.orders) ? data.orders : [],
    summary: data.summary || {
      totalOrders: 0,
      paidOrders: 0,
      pendingOrders: 0,
      totalRevenueClp: 0,
    },
  };
}

export async function adminUpdateOrder(
  token: string,
  payload: { orderId: string; fulfillmentStatus?: string; adminNote?: string; status?: string }
): Promise<AdminOrder> {
  const res = await fetch(resolveApiUrl('/api/admin/orders'), {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.order) {
    throw new Error(data?.error || 'No se pudo actualizar el pedido.');
  }
  return data.order;
}

export function compressImageFileToDataUrl(
  file: File,
  maxDim = 1400,
  quality = 0.86
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la foto seleccionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen inválido.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Tu navegador no permite procesar imágenes.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
