import React, { useState } from 'react';
import { Menu, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { buildWhatsAppUrl, formatCLP, STORE_CONFIG } from '../config/store';
import { useCart } from '../context/CartContext';

export const Navbar: React.FC = () => {
  const { itemCount, subtotal, openDrawer } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const quickWaUrl = buildWhatsAppUrl(
    'Hola Royal Design Chile, me gustaría recibir asesoría para elegir o cotizar un sillón.'
  );

  return (
    <>
      <div className="announcement-bar">
        Despacho sin costo en <strong>Región Metropolitana</strong> sobre $1.000.000 ·{' '}
        <strong>12 cuotas sin interés</strong> con Transbank Webpay Plus y Mercado Pago ·{' '}
        <strong>5% dcto.</strong> vía Transferencia Bancaria
      </div>

      <header className="navbar">
        <div className="container navbar-inner">
          <a href="#inicio" className="brand-logo" aria-label="Royal Design Chile Inicio">
            <span className="brand-logo__title">Royal Design</span>
            <span className="brand-logo__sub">Chile · Alta Tapicería</span>
          </a>

          <nav className="nav-links" aria-label="Navegación principal">
            <a href="#catalogo">Catálogo</a>
            <a href="#a-la-medida">Sillones a la Medida</a>
            <a href="#taller">Taller &amp; Calidad</a>
            <a href="#medios-de-pago">Medios de Pago</a>
          </nav>

          <div className="nav-actions">
            <a
              href={quickWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm nav-wa-desktop"
            >
              <MessageCircle size={15} />
              WhatsApp Atelier
            </a>

            <button
              type="button"
              className="cart-trigger"
              onClick={openDrawer}
              aria-label="Abrir carrito de compras"
            >
              <ShoppingBag size={17} />
              <span className="cart-trigger__label">Carrito</span>
              <span className="cart-badge">{itemCount}</span>
              {itemCount > 0 && (
                <span
                  className="cart-trigger__subtotal"
                  style={{ color: 'var(--ink-muted)', fontWeight: 500 }}
                >
                  · {formatCLP(subtotal)}
                </span>
              )}
            </button>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menú"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="mobile-nav-panel">
            <a href="#catalogo" onClick={() => setMobileMenuOpen(false)}>
              Catálogo de Sillones
            </a>
            <a href="#a-la-medida" onClick={() => setMobileMenuOpen(false)}>
              Sillones a la Medida
            </a>
            <a href="#taller" onClick={() => setMobileMenuOpen(false)}>
              Taller &amp; Calidad
            </a>
            <a href="#medios-de-pago" onClick={() => setMobileMenuOpen(false)}>
              Medios de Pago (Webpay / Mercado Libre)
            </a>
            <a
              href={quickWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-sm"
            >
              <MessageCircle size={15} />
              Atención por WhatsApp ({STORE_CONFIG.whatsappDisplay})
            </a>
          </div>
        )}
      </header>
    </>
  );
};
