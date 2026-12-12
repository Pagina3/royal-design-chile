import React, { useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { buildWhatsAppUrl, formatCLP, STORE_CONFIG } from '../config/store';

interface BrumaCartDrawerProps {
  onProceedToCheckout: () => void;
}

export const BrumaCartDrawer: React.FC<BrumaCartDrawerProps> = ({ onProceedToCheckout }) => {
  const { items, isDrawerOpen, closeDrawer, updateQuantity, subtotal } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const remainingForFreeLocal = Math.max(0, STORE_CONFIG.freeLocalShippingThreshold - subtotal);
  const transferSubtotal = Math.round(subtotal * 0.95);

  const cartWaMessage =
    items.length > 0
      ? [
          'Hola Maestri Vodnizza, quiero consultar por los siguientes sillones de mi bolsa:',
          ...items.map(
            (i) =>
              `• ${i.quantity}× ${i.name} (${i.colorName}, ${i.sizeLabel}) - ${formatCLP(
                i.unitPrice * i.quantity
              )}`
          ),
          `Total estimado: ${formatCLP(subtotal)}`,
        ].join('\n')
      : 'Hola Maestri Vodnizza, necesito asesoría para elegir un sillón.';

  return (
    <div
      className="bruma-drawer-backdrop"
      onClick={closeDrawer}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <aside className="bruma-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-inner">
          <div className="drawer-head">
            <p className="drawer-kicker">TU SELECCIÓN MAESTRI VODNIZZA</p>
            <button
              type="button"
              className="drawer-close"
              onClick={closeDrawer}
              aria-label="Cerrar bolsa"
            >
              ×
            </button>
          </div>

          <h2 id="cart-drawer-title">Tu bolsa.</h2>

          {items.length > 0 && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: '#e3dbc7',
                fontSize: '12px',
                color: '#4c4234',
              }}
            >
              {remainingForFreeLocal === 0 ? (
                <span>
                  <strong>Despacho gratuito desbloqueado</strong> en La Serena y alrededores.
                </span>
              ) : (
                <span>
                  Te faltan <strong>{formatCLP(remainingForFreeLocal)}</strong> para despacho sin
                  costo en la Región de Coquimbo.
                </span>
              )}
            </div>
          )}

          <div className="cart-list">
            {items.length === 0 ? (
              <p style={{ padding: '28px 0', color: '#746857', fontSize: '14px' }}>
                Tu bolsa está vacía. Desliza la colección o abre las poltronas para agregar un
                sillón.
              </p>
            ) : (
              items.map((item) => (
                <div key={item.key} className="cart-item">
                  <img src={item.image} alt={item.name} />
                  <div>
                    <strong>{item.name}</strong>
                    <small>
                      {item.colorName} · {item.sizeLabel}
                    </small>
                    <div className="quantity">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        aria-label="Reducir cantidad"
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        aria-label="Aumentar cantidad"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: '14px' }}>
                    {formatCLP(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))
            )}
          </div>

          {items.length > 0 ? (
            <div className="cart-total">
              <div className="cart-total__row">
                <span>Subtotal</span>
                <span className="cart-total__main">{formatCLP(subtotal)}</span>
              </div>
              <div className="cart-total__row" style={{ color: 'var(--success)' }}>
                <span>Webpay / Mercado Pago</span>
                <strong>12× {formatCLP(Math.round(subtotal / 12))} sin interés</strong>
              </div>
              <div className="cart-total__row" style={{ color: '#7f5e2c' }}>
                <span>Transferencia directa (-5%)</span>
                <strong>{formatCLP(transferSubtotal)}</strong>
              </div>

              <button
                type="button"
                id="checkout"
                className="primary drawer-add"
                style={{ marginTop: '12px' }}
                onClick={() => {
                  closeDrawer();
                  onProceedToCheckout();
                }}
              >
                IR A PAGAR (WEBPAY / MERCADO LIBRE) ↗
              </button>

              <a
                href={buildWhatsAppUrl(cartWaMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-cream-outline"
                style={{ width: '100%' }}
              >
                <MessageCircle size={15} />
                Consultar bolsa por WhatsApp
              </a>
            </div>
          ) : (
            <button
              type="button"
              className="primary drawer-add"
              onClick={closeDrawer}
            >
              SEGUIR EXPLORANDO
            </button>
          )}
        </div>
      </aside>
    </div>
  );
};
