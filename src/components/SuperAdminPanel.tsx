import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  Check,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  MessageCircle,
  Package,
  Phone,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { ProductCategory } from '../data/products';
import { formatCLP } from '../config/store';
import { ManagedSofaProduct, useCatalog } from '../context/CatalogContext';
import {
  ADMIN_TOKEN_STORAGE_KEY,
  AdminOrder,
  AdminOrdersSummary,
  adminCheckSession,
  adminFetchOrders,
  adminLogin,
  adminSaveProductOverride,
  adminUpdateOrder,
  adminUploadPhoto,
  compressImageFileToDataUrl,
  ProductOverride,
} from '../services/adminApi';

interface SuperAdminPanelProps {
  onExit: () => void;
}

const CATEGORIES: ('Todos' | ProductCategory)[] = [
  'Todos',
  'Sofás',
  'Poltronas',
  'Comedores',
  'Respaldos',
  'Banquetas',
  'Puffs',
  'Mesas de Centro',
];

const ORDER_STATUS_OPTIONS = [
  { value: 'PAGADO', label: 'Pagado' },
  { value: 'EN_FABRICACION', label: 'En fabricación' },
  { value: 'LISTO_DESPACHO', label: 'Listo para despacho' },
  { value: 'ENTREGADO', label: 'Entregado' },
  { value: 'PENDIENTE', label: 'Pendiente pago' },
  { value: 'CANCELADO', label: 'Cancelado' },
];

function statusBadgeClass(status: string): string {
  const s = status.toUpperCase();
  if (s === 'PAGADO' || s === 'ENTREGADO') return 'admin-badge admin-badge--paid';
  if (s === 'EN_FABRICACION' || s === 'LISTO_DESPACHO') return 'admin-badge admin-badge--fab';
  if (s === 'PENDIENTE' || s === 'PENDIENTE_TRANSFERENCIA') return 'admin-badge admin-badge--pending';
  return 'admin-badge admin-badge--hidden';
}

function statusLabel(status: string): string {
  const map: Record<string, string> = {
    PAGADO: 'Pagado',
    EN_FABRICACION: 'En fabricación',
    LISTO_DESPACHO: 'Listo despacho',
    ENTREGADO: 'Entregado',
    PENDIENTE: 'Pendiente',
    PENDIENTE_TRANSFERENCIA: 'Pend. transferencia',
    RECHAZADO: 'Rechazado',
    CANCELADO: 'Cancelado',
  };
  return map[status.toUpperCase()] || status;
}

function formatDateTimeCL(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-CL', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function sanitizePhoneForWa(phone?: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('56')) return digits;
  if (digits.length === 9) return `56${digits}`;
  return digits;
}

export const SuperAdminPanel: React.FC<SuperAdminPanelProps> = ({ onExit }) => {
  const { allProducts, refreshCatalog, applyLocalOverrides } = useCatalog();

  const [token, setToken] = useState<string>('');
  const [authReady, setAuthReady] = useState(false);
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState<'orders' | 'products'>('orders');
  const [toast, setToast] = useState('');

  // Orders state
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [summary, setSummary] = useState<AdminOrdersSummary>({
    totalOrders: 0,
    paidOrders: 0,
    pendingOrders: 0,
    totalRevenueClp: 0,
  });
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [orderFilter, setOrderFilter] = useState<string>('ALL');
  const [orderQuery, setOrderQuery] = useState('');
  const [activeOrder, setActiveOrder] = useState<AdminOrder | null>(null);
  const [orderStatusDraft, setOrderStatusDraft] = useState('');
  const [orderNoteDraft, setOrderNoteDraft] = useState('');
  const [orderSaving, setOrderSaving] = useState(false);

  // Products state
  const [prodCategory, setProdCategory] = useState<'Todos' | ProductCategory>('Todos');
  const [prodQuery, setProdQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState<ManagedSofaProduct | null>(null);
  const [draftBasePrice, setDraftBasePrice] = useState('');
  const [draftComparePrice, setDraftComparePrice] = useState('');
  const [draftPriceOnReq, setDraftPriceOnReq] = useState(false);
  const [draftHidden, setDraftHidden] = useState(false);
  const [draftImage, setDraftImage] = useState('');
  const [draftSizePrices, setDraftSizePrices] = useState<Record<string, string>>({});
  const [draftColorImages, setDraftColorImages] = useState<Record<string, string>>({});
  const [uploadingKey, setUploadingKey] = useState('');
  const [prodSaving, setProdSaving] = useState(false);
  const [prodError, setProdError] = useState('');

  const toastTimer = useRef<number>(0);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2600);
  }, []);

  const loadOrders = useCallback(async (activeToken: string) => {
    setOrdersLoading(true);
    setOrdersError('');
    try {
      const res = await adminFetchOrders(activeToken);
      setOrders(res.orders);
      setSummary(res.summary);
    } catch (err: any) {
      setOrdersError(err?.message || 'Error al cargar pedidos.');
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY) || '';
    if (!saved) {
      setAuthReady(true);
      return;
    }
    adminCheckSession(saved)
      .then((ok) => {
        if (ok) {
          setToken(saved);
          loadOrders(saved);
          refreshCatalog();
        } else {
          localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
        }
      })
      .finally(() => setAuthReady(true));
  }, [loadOrders, refreshCatalog]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const { token: newToken } = await adminLogin(password);
      localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, newToken);
      setToken(newToken);
      setPassword('');
      loadOrders(newToken);
      refreshCatalog();
    } catch (err: any) {
      setLoginError(err?.message || 'Contraseña incorrecta.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    setToken('');
    setActiveOrder(null);
    setEditingProduct(null);
  };

  const openOrder = (order: AdminOrder) => {
    setActiveOrder(order);
    setOrderStatusDraft((order.fulfillmentStatus || order.status || 'PENDIENTE').toUpperCase());
    setOrderNoteDraft(order.adminNote || '');
  };

  const handleSaveOrder = async () => {
    if (!activeOrder || !token) return;
    setOrderSaving(true);
    try {
      const updated = await adminUpdateOrder(token, {
        orderId: activeOrder.orderId,
        fulfillmentStatus: orderStatusDraft,
        adminNote: orderNoteDraft,
      });
      setOrders((prev) => prev.map((o) => (o.orderId === updated.orderId ? updated : o)));
      setActiveOrder(updated);
      showToast('Pedido actualizado');
      loadOrders(token);
    } catch (err: any) {
      showToast(err?.message || 'Error al guardar pedido');
    } finally {
      setOrderSaving(false);
    }
  };

  const openProductEditor = (p: ManagedSofaProduct) => {
    setEditingProduct(p);
    setProdError('');
    setDraftBasePrice(String(p.basePrice ?? 0));
    setDraftComparePrice(p.compareAtPrice ? String(p.compareAtPrice) : '');
    setDraftPriceOnReq(Boolean(p.priceOnRequest));
    setDraftHidden(Boolean(p.hidden));
    setDraftImage(p.image);
    const sizeMap: Record<string, string> = {};
    p.sizes.forEach((s) => {
      sizeMap[s.id] = String(Math.max(0, p.basePrice + s.priceDelta));
    });
    setDraftSizePrices(sizeMap);
    const colMap: Record<string, string> = {};
    p.colors.forEach((c) => {
      if (c.image) colMap[c.id] = c.image;
    });
    setDraftColorImages(colMap);
  };

  const handleUploadImage = async (file: File | undefined, colorId?: string) => {
    if (!file || !editingProduct || !token) return;
    const key = colorId || 'main';
    setUploadingKey(key);
    setProdError('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 1400, 0.86);
      const uploaded = await adminUploadPhoto(token, {
        productId: editingProduct.id,
        colorId,
        dataUrl,
      });
      if (colorId) {
        setDraftColorImages((prev) => ({ ...prev, [colorId]: uploaded.url }));
        if (editingProduct.colors[0]?.id === colorId) {
          setDraftImage(uploaded.url);
        }
      } else {
        setDraftImage(uploaded.url);
      }
      showToast('Foto subida (recuerda Guardar)');
    } catch (err: any) {
      setProdError(err?.message || 'No se pudo subir la foto.');
    } finally {
      setUploadingKey('');
    }
  };

  const handleSaveProduct = async () => {
    if (!editingProduct || !token) return;
    setProdSaving(true);
    setProdError('');
    try {
      let cleanBasePrice = Math.max(0, Math.round(Number(draftBasePrice) || 0));
      const sizePrices: Record<string, number> = {};
      if (editingProduct.sizes.length === 1) {
        sizePrices[editingProduct.sizes[0].id] = cleanBasePrice;
      } else {
        const numericValues: number[] = [];
        for (const [sid, val] of Object.entries(draftSizePrices)) {
          const num = Math.round(Number(val));
          if (Number.isFinite(num) && num >= 0) {
            sizePrices[sid] = num;
            numericValues.push(num);
          }
        }
        if (numericValues.length > 0) {
          cleanBasePrice = Math.min(...numericValues);
        }
      }

      const patch: ProductOverride = {
        basePrice: cleanBasePrice,
        compareAtPrice:
          draftComparePrice.trim() && Number(draftComparePrice) > 0
            ? Math.round(Number(draftComparePrice))
            : undefined,
        priceOnRequest: draftPriceOnReq,
        hidden: draftHidden,
        image: draftImage,
        sizePrices,
        colorImages: draftColorImages,
      };

      const saved = await adminSaveProductOverride(token, {
        productId: editingProduct.id,
        patch,
      });
      applyLocalOverrides(saved.products, saved.updatedAt);
      setEditingProduct(null);
      showToast('Cambios guardados en la página');
    } catch (err: any) {
      setProdError(err?.message || 'Error al guardar cambios.');
    } finally {
      setProdSaving(false);
    }
  };

  const handleResetProduct = async () => {
    if (!editingProduct || !token) return;
    setProdSaving(true);
    setProdError('');
    try {
      const saved = await adminSaveProductOverride(token, {
        productId: editingProduct.id,
        reset: true,
      });
      applyLocalOverrides(saved.products, saved.updatedAt);
      setEditingProduct(null);
      showToast('Producto restaurado al original');
    } catch (err: any) {
      setProdError(err?.message || 'Error al restaurar.');
    } finally {
      setProdSaving(false);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return orders.filter((o) => {
      const st = (o.fulfillmentStatus || o.status || '').toUpperCase();
      if (orderFilter !== 'ALL') {
        if (orderFilter === 'PENDIENTES' && !['PENDIENTE', 'PENDIENTE_TRANSFERENCIA'].includes(st)) {
          return false;
        }
        if (orderFilter !== 'PENDIENTES' && st !== orderFilter) {
          return false;
        }
      }
      if (!q) return true;
      const hay = [
        o.orderId,
        o.customer?.fullName,
        o.customer?.rut,
        o.customer?.email,
        o.customer?.phone,
        o.customer?.comuna,
        o.customer?.address,
        ...o.items.map((i) => i.name),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [orders, orderFilter, orderQuery]);

  const filteredProducts = useMemo(() => {
    const q = prodQuery.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (prodCategory !== 'Todos' && p.category !== prodCategory) return false;
      if (!q) return true;
      return `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(q);
    });
  }, [allProducts, prodCategory, prodQuery]);

  if (!authReady) {
    return (
      <div className="admin-login-wrap">
        <Loader2 size={28} color="#c8a270" style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (!token) {
    return (
      <div className="admin-login-wrap">
        <form className="admin-login-card" onSubmit={handleLogin}>
          <span className="admin-brand-kicker">Maestri Vodnizza · Super Admin</span>
          <h1>Panel de Control</h1>
          <p>
            Administra precios, fotos de productos y revisa las compras y datos de clientes desde tu
            celular o computador.
          </p>

          <div className="admin-field">
            <label htmlFor="admin-pass">Contraseña de administrador</label>
            <div className="admin-input-wrap">
              <input
                id="admin-pass"
                type={showPass ? 'text' : 'password'}
                className="admin-input"
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="admin-input-eye"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Ocultar' : 'Mostrar'}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {loginError && (
            <div className="admin-error">
              <AlertCircle size={16} />
              {loginError}
            </div>
          )}

          <button type="submit" className="admin-btn-primary" disabled={loginLoading}>
            {loginLoading ? 'Ingresando...' : 'Entrar al Super Admin'}
          </button>

          <button type="button" className="admin-btn-ghost" onClick={onExit}>
            <ArrowLeft size={15} />
            Volver a la tienda
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      {toast && <div className="admin-toast">{toast}</div>}

      <header className="admin-topbar">
        <div className="admin-topbar-title">
          <span>Super Admin</span>
          <strong>Maestri Vodnizza</strong>
        </div>
        <div className="admin-topbar-actions">
          <button
            type="button"
            className="admin-icon-btn"
            onClick={() => {
              if (tab === 'orders') loadOrders(token);
              else refreshCatalog();
              showToast('Actualizado');
            }}
            aria-label="Actualizar"
          >
            <RefreshCw size={16} />
          </button>
          <button type="button" className="admin-icon-btn" onClick={onExit}>
            <ArrowLeft size={15} />
            Tienda
          </button>
          <button
            type="button"
            className="admin-icon-btn"
            onClick={handleLogout}
            aria-label="Cerrar sesión"
          >
            <LogOut size={15} />
          </button>
        </div>
      </header>

      <main className="admin-content">
        <div className="admin-desktop-tabs">
          <button
            type="button"
            className={`admin-pill ${tab === 'orders' ? 'admin-pill--active' : ''}`}
            onClick={() => setTab('orders')}
          >
            <ShoppingBag size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
            Ventas y Clientes ({orders.length})
          </button>
          <button
            type="button"
            className={`admin-pill ${tab === 'products' ? 'admin-pill--active' : ''}`}
            onClick={() => setTab('products')}
          >
            <Package size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
            Productos · Precios y Fotos ({allProducts.length})
          </button>
        </div>

        {tab === 'orders' ? (
          <>
            <div className="admin-stats">
              <div className="admin-stat-card admin-stat-card--accent">
                <span>Total vendido</span>
                <strong>{formatCLP(summary.totalRevenueClp)}</strong>
              </div>
              <div className="admin-stat-card">
                <span>Pagados</span>
                <strong>{summary.paidOrders}</strong>
              </div>
              <div className="admin-stat-card">
                <span>Pendientes</span>
                <strong>{summary.pendingOrders}</strong>
              </div>
              <div className="admin-stat-card">
                <span>Total pedidos</span>
                <strong>{summary.totalOrders}</strong>
              </div>
            </div>

            <div className="admin-search-row">
              <div className="admin-search-box">
                <Search size={16} />
                <input
                  type="search"
                  className="admin-input"
                  placeholder="Buscar cliente, RUT, teléfono o pedido..."
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-pills">
              {[
                { id: 'ALL', label: 'Todos' },
                { id: 'PAGADO', label: 'Pagados' },
                { id: 'PENDIENTES', label: 'Pendientes' },
                { id: 'EN_FABRICACION', label: 'En fabricación' },
                { id: 'LISTO_DESPACHO', label: 'Listo despacho' },
                { id: 'ENTREGADO', label: 'Entregados' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`admin-pill ${orderFilter === f.id ? 'admin-pill--active' : ''}`}
                  onClick={() => setOrderFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {ordersError && (
              <div className="admin-error">
                <AlertCircle size={16} />
                {ordersError}
              </div>
            )}

            {ordersLoading ? (
              <div className="admin-empty">
                <Loader2 size={24} color="#c8a270" />
                <span>Cargando compras...</span>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="admin-empty">
                <ShoppingBag size={28} color="#c8a270" />
                <strong>Sin compras registradas todavía</strong>
                <span style={{ fontSize: 13 }}>
                  Cada vez que un cliente pague en la tienda aparecerá aquí con su nombre, RUT,
                  teléfono, dirección y productos.
                </span>
              </div>
            ) : (
              <div className="admin-orders-list">
                {filteredOrders.map((order) => {
                  const st = order.fulfillmentStatus || order.status || 'PENDIENTE';
                  return (
                    <button
                      key={order.orderId}
                      type="button"
                      className="admin-order-card"
                      onClick={() => openOrder(order)}
                    >
                      <div className="admin-order-head">
                        <strong>{order.customer?.fullName || 'Cliente'}</strong>
                        <span className={statusBadgeClass(st)}>{statusLabel(st)}</span>
                      </div>
                      <div className="admin-order-meta">
                        {order.orderId} · {formatDateTimeCL(order.createdAt)}
                        <br />
                        {order.customer?.comuna ? `${order.customer.comuna}, ` : ''}
                        {order.customer?.region || ''}
                        {order.customer?.phone ? ` · ${order.customer.phone}` : ''}
                        <br />
                        {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                      </div>
                      <div className="admin-order-foot">
                        <span style={{ fontSize: 12, color: 'rgba(244,238,225,0.65)' }}>
                          {order.paymentMethod === 'mercadopago' ? 'Mercado Pago' : order.paymentMethod}
                          {order.customer?.documentType === 'factura' ? ' · Factura' : ' · Boleta'}
                        </span>
                        <span className="admin-order-total">{formatCLP(order.amounts?.total || 0)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="admin-search-row">
              <div className="admin-search-box">
                <Search size={16} />
                <input
                  type="search"
                  className="admin-input"
                  placeholder="Buscar producto o SKU..."
                  value={prodQuery}
                  onChange={(e) => setProdQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-pills">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`admin-pill ${prodCategory === c ? 'admin-pill--active' : ''}`}
                  onClick={() => setProdCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="admin-products-grid">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  className={`admin-product-card ${p.hidden ? 'admin-product-card--hidden' : ''}`}
                >
                  <img className="admin-product-thumb" src={p.image} alt={p.name} loading="lazy" />
                  <div className="admin-product-info">
                    <strong>{p.name}</strong>
                    <small>
                      {p.category} · {p.sku}
                    </small>
                    <span className="admin-product-price">
                      {p.priceOnRequest ? 'A cotizar' : formatCLP(p.basePrice)}
                    </span>
                    <div className="admin-badges">
                      {p.hasOverride && <span className="admin-badge">Editado</span>}
                      {p.hidden && <span className="admin-badge admin-badge--hidden">Oculto</span>}
                      {p.colors.length > 1 && (
                        <span className="admin-badge">{p.colors.length} colores</span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="admin-btn-ghost"
                    onClick={() => openProductEditor(p)}
                  >
                    Editar
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Sticky mobile bottom nav */}
      <nav className="admin-bottom-nav" aria-label="Navegación Super Admin">
        <button
          type="button"
          className={`admin-nav-btn ${tab === 'orders' ? 'admin-nav-btn--active' : ''}`}
          onClick={() => setTab('orders')}
        >
          <ShoppingBag size={20} />
          Ventas ({orders.length})
        </button>
        <button
          type="button"
          className={`admin-nav-btn ${tab === 'products' ? 'admin-nav-btn--active' : ''}`}
          onClick={() => setTab('products')}
        >
          <Package size={20} />
          Precios y Fotos
        </button>
      </nav>

      {/* Order detail modal */}
      {activeOrder && (
        <div className="admin-modal-backdrop" onClick={() => setActiveOrder(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <h2>Pedido {activeOrder.orderId}</h2>
              <button
                type="button"
                className="admin-icon-btn"
                onClick={() => setActiveOrder(null)}
                aria-label="Cerrar"
              >
                <X size={18} />
              </button>
            </div>

            <div className="admin-modal-body">
              <div className="admin-detail-box">
                <strong>Datos del Cliente</strong>
                <div>Nombre: {activeOrder.customer?.fullName || '—'}</div>
                <div>RUT: {activeOrder.customer?.rut || '—'}</div>
                <div>Teléfono: {activeOrder.customer?.phone || '—'}</div>
                <div>Email: {activeOrder.customer?.email || '—'}</div>
                <div>
                  Dirección: {activeOrder.customer?.address || '—'}
                  {activeOrder.customer?.comuna ? `, ${activeOrder.customer.comuna}` : ''}
                  {activeOrder.customer?.region ? `, ${activeOrder.customer.region}` : ''}
                </div>
                <div>
                  Documento:{' '}
                  {activeOrder.customer?.documentType === 'factura'
                    ? `Factura · ${activeOrder.customer.companyName || ''} (${activeOrder.customer.companyRut || ''})`
                    : 'Boleta'}
                </div>
                {activeOrder.customer?.notes && (
                  <div>Nota cliente: {activeOrder.customer.notes}</div>
                )}
              </div>

              <div className="admin-action-row">
                {sanitizePhoneForWa(activeOrder.customer?.phone) && (
                  <a
                    href={`https://wa.me/${sanitizePhoneForWa(activeOrder.customer.phone)}?text=${encodeURIComponent(
                      `Hola ${activeOrder.customer.fullName || ''}, te escribimos de Maestri Vodnizza por tu pedido ${activeOrder.orderId}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-btn-wa"
                  >
                    <MessageCircle size={16} />
                    WhatsApp
                  </a>
                )}
                {activeOrder.customer?.phone && (
                  <a href={`tel:${activeOrder.customer.phone}`} className="admin-btn-ghost">
                    <Phone size={15} />
                    Llamar
                  </a>
                )}
                <button
                  type="button"
                  className="admin-btn-ghost"
                  style={{ gridColumn: '1 / -1' }}
                  onClick={() => {
                    const txt = [
                      `Pedido: ${activeOrder.orderId}`,
                      `Cliente: ${activeOrder.customer?.fullName}`,
                      `RUT: ${activeOrder.customer?.rut}`,
                      `Tel: ${activeOrder.customer?.phone}`,
                      `Email: ${activeOrder.customer?.email}`,
                      `Dirección: ${activeOrder.customer?.address}, ${activeOrder.customer?.comuna}, ${activeOrder.customer?.region}`,
                      `Total: ${formatCLP(activeOrder.amounts?.total || 0)}`,
                    ].join('\n');
                    navigator.clipboard?.writeText(txt);
                    showToast('Datos copiados');
                  }}
                >
                  <Copy size={15} />
                  Copiar datos del cliente
                </button>
              </div>

              <div className="admin-detail-box">
                <strong>Productos ({activeOrder.items.length})</strong>
                {activeOrder.items.map((it, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 10,
                      paddingTop: idx > 0 ? 6 : 0,
                      borderTop: idx > 0 ? '1px solid rgba(200,162,112,0.12)' : 'none',
                    }}
                  >
                    <div>
                      <div style={{ color: '#f7f1e3', fontWeight: 600 }}>
                        {it.quantity}× {it.name}
                      </div>
                      <div style={{ fontSize: 12, color: 'rgba(244,238,225,0.65)' }}>
                        {[it.colorName, it.sizeLabel].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                    <strong style={{ whiteSpace: 'nowrap' }}>
                      {formatCLP(it.lineTotal || it.unitPrice * it.quantity)}
                    </strong>
                  </div>
                ))}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: 6,
                    paddingTop: 6,
                    borderTop: '1px solid rgba(200,162,112,0.25)',
                    fontSize: 15,
                  }}
                >
                  <strong>Total</strong>
                  <strong>{formatCLP(activeOrder.amounts?.total || 0)}</strong>
                </div>
              </div>

              <div className="admin-detail-box">
                <strong>Pago Mercado Pago</strong>
                <div>Estado pago: {statusLabel(activeOrder.status || '')}</div>
                <div>ID Pago: {activeOrder.paymentDetails?.mpPaymentId || '—'}</div>
                <div>Método: {activeOrder.paymentDetails?.methodLabel || activeOrder.paymentMethod}</div>
                <div>Fecha: {formatDateTimeCL(activeOrder.createdAt)}</div>
              </div>

              <div className="admin-field">
                <label htmlFor="order-status">Estado del pedido</label>
                <select
                  id="order-status"
                  className="admin-select"
                  value={orderStatusDraft}
                  onChange={(e) => setOrderStatusDraft(e.target.value)}
                >
                  {ORDER_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-field">
                <label htmlFor="order-note">Nota interna (taller / despacho)</label>
                <textarea
                  id="order-note"
                  rows={3}
                  className="admin-textarea"
                  placeholder="Ej: Color confirmado por WhatsApp, entrega viernes..."
                  value={orderNoteDraft}
                  onChange={(e) => setOrderNoteDraft(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-modal-foot">
              <button
                type="button"
                className="admin-btn-ghost"
                onClick={() => setActiveOrder(null)}
              >
                Cerrar
              </button>
              <button
                type="button"
                className="admin-btn-primary"
                onClick={handleSaveOrder}
                disabled={orderSaving}
              >
                <Check size={16} />
                {orderSaving ? 'Guardando...' : 'Guardar estado'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product editor modal */}
      {editingProduct && (
        <div className="admin-modal-backdrop" onClick={() => setEditingProduct(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <h2>{editingProduct.name}</h2>
              <button
                type="button"
                className="admin-icon-btn"
                onClick={() => setEditingProduct(null)}
                aria-label="Cerrar"
              >
                <X size={18} />
              </button>
            </div>

            <div className="admin-modal-body">
              {prodError && (
                <div className="admin-error">
                  <AlertCircle size={16} />
                  {prodError}
                </div>
              )}

              <div className="admin-photo-editor">
                <img
                  className="admin-photo-preview"
                  src={draftImage}
                  alt={editingProduct.name}
                />
                <label className="admin-btn-ghost" style={{ width: '100%' }}>
                  {uploadingKey === 'main' ? (
                    <>
                      <Loader2 size={16} />
                      Subiendo foto...
                    </>
                  ) : (
                    <>
                      <Camera size={16} />
                      Cambiar foto principal (Galería / Cámara)
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    disabled={Boolean(uploadingKey)}
                    onChange={(e) => {
                      handleUploadImage(e.target.files?.[0]);
                      e.currentTarget.value = '';
                    }}
                  />
                </label>

                {editingProduct.colors.length > 1 && (
                  <div style={{ width: '100%', marginTop: 6 }}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: '#c8a270',
                        marginBottom: 8,
                      }}
                    >
                      Fotos por color
                    </div>
                    <div className="admin-color-photos">
                      {editingProduct.colors.map((c) => (
                        <div key={c.id} className="admin-color-photo-item">
                          <img src={draftColorImages[c.id] || c.image || draftImage} alt={c.name} />
                          <small>{c.name}</small>
                          <label
                            className="admin-btn-ghost"
                            style={{ width: '100%', minHeight: 34, fontSize: 11.5, padding: '4px 8px' }}
                          >
                            {uploadingKey === c.id ? 'Subiendo...' : 'Cambiar'}
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              disabled={Boolean(uploadingKey)}
                              onChange={(e) => {
                                handleUploadImage(e.target.files?.[0], c.id);
                                e.currentTarget.value = '';
                              }}
                            />
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <label className="admin-toggle-row">
                <div>
                  <strong>A cotizar por WhatsApp</strong>
                  <small>Oculta el precio y el botón de Mercado Pago</small>
                </div>
                <input
                  type="checkbox"
                  checked={draftPriceOnReq}
                  onChange={(e) => setDraftPriceOnReq(e.target.checked)}
                />
              </label>

              {!draftPriceOnReq && (
                <>
                  <div className="admin-field">
                    <label htmlFor="prod-base-price">
                      {editingProduct.sizes.length > 1
                        ? 'Precio base / desde (CLP · se sincroniza con la medida menor)'
                        : 'Precio base (CLP)'}
                    </label>
                    <input
                      id="prod-base-price"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      className="admin-input"
                      value={draftBasePrice}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraftBasePrice(val);
                        if (editingProduct.sizes.length > 1 && editingProduct.sizes[0]) {
                          const firstId = editingProduct.sizes[0].id;
                          setDraftSizePrices((prev) => ({ ...prev, [firstId]: val }));
                        }
                      }}
                    />
                  </div>

                  <div className="admin-field">
                    <label htmlFor="prod-compare-price">Precio anterior / oferta (opcional)</label>
                    <input
                      id="prod-compare-price"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      placeholder="Dejar vacío si no está en oferta"
                      className="admin-input"
                      value={draftComparePrice}
                      onChange={(e) => setDraftComparePrice(e.target.value)}
                    />
                  </div>

                  {editingProduct.sizes.length > 1 && (
                    <div className="admin-field">
                      <label>Precios por medida / formato</label>
                      <div className="admin-size-grid">
                        {editingProduct.sizes.map((s, idx) => {
                          const cleanName = s.label
                            .replace(/\s*\([^)]*\$[\d.]+[^)]*\)\s*/g, ' ')
                            .replace(/\s*·\s*\$[\d.]+/g, '')
                            .trim();
                          return (
                            <div key={s.id} className="admin-size-row">
                              <span>
                                <strong>{cleanName}</strong> · {s.dimensions}
                              </span>
                              <input
                                type="number"
                                inputMode="numeric"
                                min={0}
                                className="admin-input"
                                value={draftSizePrices[s.id] ?? ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setDraftSizePrices((prev) => ({
                                    ...prev,
                                    [s.id]: val,
                                  }));
                                  if (idx === 0) {
                                    setDraftBasePrice(val);
                                  }
                                }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}

              <label className="admin-toggle-row">
                <div>
                  <strong>Ocultar de la tienda</strong>
                  <small>No aparecerá en el catálogo público</small>
                </div>
                <input
                  type="checkbox"
                  checked={draftHidden}
                  onChange={(e) => setDraftHidden(e.target.checked)}
                />
              </label>
            </div>

            <div className="admin-modal-foot">
              {editingProduct.hasOverride ? (
                <button
                  type="button"
                  className="admin-btn-danger"
                  onClick={handleResetProduct}
                  disabled={prodSaving}
                >
                  <RotateCcw size={14} />
                  Restaurar original
                </button>
              ) : (
                <button
                  type="button"
                  className="admin-btn-ghost"
                  onClick={() => setEditingProduct(null)}
                >
                  Cancelar
                </button>
              )}

              <button
                type="button"
                className="admin-btn-primary"
                onClick={handleSaveProduct}
                disabled={prodSaving || Boolean(uploadingKey)}
              >
                <Save size={16} />
                {prodSaving ? 'Guardando...' : 'GUARDAR CAMBIOS'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
