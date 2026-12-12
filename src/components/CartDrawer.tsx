import React from 'react';
import { ArrowRight, MessageCircle, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { buildWhatsAppUrl, formatCLP, STORE_CONFIG } from '../config/store';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onProceedToCheckout }) => {
  const { items, isDrawerOpen, closeDrawer, updateQuantity, removeItem, subtotal } = useCart();

  if (!isDrawerOpen) return null;

  const remainingForFreeRm = Math.max(0, STORE_CONFIG.freeRmShippingThreshold - subtotal);
  const transferSubtotal = Math.round(subtotal * 0.95);

  const cartWaMessage =
    items.length > 0
      ? [
          'Hola Royal Design Chile, quiero consultar por los siguientes sillones de mi carrito:',
          ...items.map(
            (i) =>
              `• ${i.quantity}× ${i.name} (${i.colorName}, ${i.sizeLabel}) - ${formatCLP(
                i.unitPrice * i.quantity
              )}`
          ),
          `Total estimado: ${formatCLP(subtotal)}`,
        ].join('\n')
      : 'Hola Royal Design Chile, necesito asesoría para elegir un sillón.';

  return (
    <div className="drawer-backdrop" onClick={closeDrawer} role="dialog" aria-modal="true">
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="cart-drawer__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingBag size={20} />
            <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: '24px' }}>
              Tu Carrito
            </h3>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={closeDrawer}
            aria-label="Cerrar carrito"
          >
            <X size={18} />
          </button>
        </div>

        <div className="cart-drawer__body">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--ink-muted)' }}>
              <ShoppingBag size={40} strokeWidth={1.3} style={{ margin: '0 auto 12px' }} />
              <p style={{ margin: '0 0 16px', fontSize: '14px' }}>
                Tu carrito está vacío. Explora nuestra colección o cotiza un modelo a la medida.
              </p>
              <a href="#catalogo" className="btn btn-primary btn-sm" onClick={closeDrawer}>
                Ver Catálogo
              </a>
            </div>
          ) : (
            <>
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--surface-warm)',
                  fontSize: '12px',
                  color: 'var(--ink)',
                }}
              >
                {remainingForFreeRm === 0 ? (
                  <span>
                    <strong>Despacho gratuito desbloqueado</strong> en toda la Región Metropolitana.
                  </span>
                ) : (
                  <span>
                    Te faltan <strong>{formatCLP(remainingForFreeRm)}</strong> para despacho sin
                    costo en Región Metropolitana.
                  </span>
                )}
              </div>

              {items.map((item) => (
                <div key={item.key} className="cart-item">
                  <img src={item.image} alt={item.name} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '8px',
                        alignItems: 'flex-start',
                      }}
                    >
                      <strong style={{ fontSize: '14px', lineHeight: 1.25 }}>{item.name}</strong>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Eliminar ${item.name}`}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--ink-muted)',
                          padding: '2px',
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                      {item.colorName} ({item.fabric}) · {item.sizeLabel}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: '4px',
                      }}
                    >
                      <div className="qty-control">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          aria-label="Restar unidad"
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          aria-label="Sumar unidad"
                        >
                          +
                        </button>
                      </div>

                      <strong style={{ fontSize: '14px' }}>
                        {formatCLP(item.unitPrice * item.quantity)}
                      </strong>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer__footer">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span style={{ color: 'var(--ink-muted)' }}>Subtotal productos</span>
              <strong style={{ fontSize: '18px' }}>{formatCLP(subtotal)}</strong>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '12px',
                color: 'var(--success)',
              }}
            >
              <span>Webpay / Mercado Pago</span>
              <strong>12× {formatCLP(Math.round(subtotal / 12))} sin interés</strong>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '12px',
                color: 'var(--gold-dark)',
              }}
            >
              <span>Transferencia Bancaria (-5%)</span>
              <strong>{formatCLP(transferSubtotal)}</strong>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => {
                closeDrawer();
                onProceedToCheckout();
              }}
            >
              Ir a Pagar (Webpay / Mercado Libre)
              <ArrowRight size={17} />
            </button>

            <a
              href={buildWhatsAppUrl(cartWaMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm"
            >
              <MessageCircle size={15} />
              Consultar este carrito por WhatsApp
            </a>
          </div>
        )}
      </aside>
    </div>
  );
};
