import React, { useEffect, useRef, useState } from 'react';
import { CreditCard, MessageCircle } from 'lucide-react';
import { SofaProduct } from '../data/products';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppUrl, formatCLP } from '../config/store';
import { getMercadoPagoDirectLink } from '../config/mercadoPagoLinks';
import { useCart } from '../context/CartContext';
import { flyToCart } from '../utils/flyToCart';

interface BrumaProductDrawerProps {
  product: SofaProduct | null;
  onClose: () => void;
  bagRef: React.RefObject<HTMLButtonElement | null>;
  onFlyArrive: (message: string) => void;
}

export const BrumaProductDrawer: React.FC<BrumaProductDrawerProps> = ({
  product,
  onClose,
  bagRef,
  onFlyArrive,
}) => {
  const { products } = useCatalog();
  const { addItem } = useCart();
  const [selectedColorId, setSelectedColorId] = useState('');
  const [selectedSizeId, setSelectedSizeId] = useState('');
  const visualWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!product) return;
    setSelectedColorId(product.colors[0].id);
    const defaultSize = product.sizes.find((s) => s.priceDelta === 0) || product.sizes[0];
    setSelectedSizeId(defaultSize.id);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const productIndex = products.findIndex((p) => p.id === product.id);
  const activeColor =
    product.colors.find((c) => c.id === selectedColorId) || product.colors[0];
  const activeSize =
    product.sizes.find((s) => s.id === selectedSizeId) || product.sizes[0];
  const activeImage = activeColor.image || product.image;
  const unitPrice = product.basePrice + activeSize.priceDelta;
  const mpDirectLink = getMercadoPagoDirectLink(product.id, activeSize.id);
  const showComparePrice = Boolean(
    product.compareAtPrice && activeSize.priceDelta === 0 && product.compareAtPrice > unitPrice
  );

  const waUrl = buildWhatsAppUrl(
    `Hola *Maestri Vodnizza*, me interesa el modelo *${product.name}* (SKU ${product.sku}) en tapiz *${activeColor.name} (${activeColor.fabric})* y medida *${activeSize.dimensions}*, pero necesito cotizarlo${product.priceOnRequest ? '' : ' *a la medida*'}.`
  );

  const handleAddWithFly = () => {
    const sourceRect = visualWrapRef.current?.getBoundingClientRect();
    addItem({
      product,
      colorId: activeColor.id,
      sizeId: activeSize.id,
      quantity: 1,
      openOnAdd: false,
    });
    onClose();

    if (sourceRect) {
      flyToCart({
        imageSrc: activeImage,
        sourceRect,
        targetEl: bagRef.current,
        onArrive: () => onFlyArrive(`${product.name} agregado a tu bolsa`),
      });
    } else {
      onFlyArrive(`${product.name} agregado a tu bolsa`);
    }
  };

  return (
    <div
      className="product-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bruma-drawer-title"
    >
      <div className="product-modal" onClick={(e) => e.stopPropagation()}>
        <div className="product-modal-head">
          <p className="drawer-kicker" style={{ margin: 0 }}>
            {String(Math.max(1, productIndex + 1)).padStart(2, '0')} /{' '}
            {String(products.length).padStart(2, '0')} · {product.category}
          </p>
          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Cerrar ficha"
          >
            ×
          </button>
        </div>

        <div className="product-modal-body">
          <div className="product-modal-left">
            <div ref={visualWrapRef} className="product-modal-media">
              <img
                className="product-modal-img"
                src={activeImage}
                alt={`${product.name} — ${activeColor.name}`}
              />
            </div>

            <div className="drawer-specs">
              <div>
                <strong>Estructura:</strong> {product.specs.estructura}
              </div>
              <div>
                <strong>Relleno:</strong> {product.specs.relleno}
              </div>
              <div>
                <strong>Garantía:</strong> {product.specs.garantia}
              </div>
            </div>
          </div>

          <div className="product-modal-right">
            <h2 id="bruma-drawer-title" className="product-modal-title">
              {product.name}
            </h2>

            <div className="product-modal-price-row">
              <span className="product-modal-price">
                {product.priceOnRequest ? 'A cotizar por WhatsApp' : formatCLP(unitPrice)}
              </span>
              {!product.priceOnRequest && showComparePrice && product.compareAtPrice && (
                <span className="product-modal-compare">
                  {formatCLP(product.compareAtPrice)}
                </span>
              )}
              <span className="product-modal-shipping">Despacho gratis</span>
            </div>

            <p className="drawer-desc">{product.fullDesc}</p>

            <div className="drawer-tags">
              <span>{product.sku}</span>
              <span>·</span>
              <span>{product.leadTime}</span>
              {!product.priceOnRequest && (
                <>
                  <span>·</span>
                  <span>12× {formatCLP(Math.round(unitPrice / 12))} SIN INTERÉS</span>
                </>
              )}
            </div>

            <div>
              <div className="option-label" style={{ marginBottom: '7px' }}>
                TAPIZ Y COLOR · {activeColor.name} ({activeColor.fabric})
              </div>
              <div className="choices" role="group" aria-label="Tapiz y color">
                {product.colors.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="choice"
                    aria-pressed={activeColor.id === c.id ? 'true' : 'false'}
                    onClick={() => setSelectedColorId(c.id)}
                  >
                    <span className="swatch-chip" style={{ backgroundColor: c.hex }} />
                    {c.name}
                  </button>
                ))}
              </div>
              {product.colors.length === 1 && (
                <p className="product-modal-color-note">
                  ¿Deseas otro tono o tela a pedido? Consúltanos por WhatsApp.
                </p>
              )}
            </div>

            <div>
              <div className="option-label" style={{ marginBottom: '7px' }}>
                {product.sizes.length > 1 && !product.priceOnRequest
                  ? `PRECIOS POR MEDIDA · ${activeSize.dimensions}`
                  : `FORMATO Y MEDIDAS · ${activeSize.dimensions}`}
              </div>
              {product.sizes.length > 1 && !product.priceOnRequest ? (
                <div
                  role="group"
                  aria-label="Precios por medida"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  {product.sizes.map((s) => {
                    const sizeTotal = product.basePrice + s.priceDelta;
                    const isSelected = activeSize.id === s.id;
                    const cleanName = s.label
                      .replace(/\s*\([^)]*\$[\d.]+[^)]*\)\s*/g, ' ')
                      .replace(/\s*·\s*\$[\d.]+/g, '')
                      .trim();
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={isSelected ? 'true' : 'false'}
                        onClick={() => setSelectedSizeId(s.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: '10px',
                          border: isSelected ? '1.5px solid #2b241b' : '1px solid #d5cab6',
                          background: isSelected ? '#2b241b' : '#f7f2e8',
                          color: isSelected ? '#f7f1e3' : '#2b241b',
                          fontSize: '13.5px',
                          fontWeight: isSelected ? 700 : 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <span>
                          {cleanName}
                          <small
                            style={{
                              display: 'block',
                              fontSize: '11px',
                              fontWeight: 400,
                              opacity: isSelected ? 0.8 : 0.68,
                              marginTop: '1px',
                            }}
                          >
                            {s.dimensions}
                          </small>
                        </span>
                        <strong
                          style={{
                            fontSize: '14px',
                            whiteSpace: 'nowrap',
                            color: isSelected ? '#e2c08f' : '#2b241b',
                          }}
                        >
                          {formatCLP(sizeTotal)}
                        </strong>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="choices" role="group" aria-label="Formato y medidas">
                  {product.sizes.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className="choice"
                      aria-pressed={activeSize.id === s.id ? 'true' : 'false'}
                      onClick={() => setSelectedSizeId(s.id)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {product.priceOnRequest ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="primary drawer-add"
                style={{ width: '100%', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <MessageCircle size={16} />
                COTIZAR POR WHATSAPP
              </a>
            ) : (
              <>
                <button
                  id="add"
                  type="button"
                  className="primary drawer-add"
                  onClick={handleAddWithFly}
                >
                  AGREGAR · {formatCLP(unitPrice)}
                </button>

                {mpDirectLink && (
                  <a
                    href={mpDirectLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-mp-direct"
                  >
                    <CreditCard size={15} />
                    PAGAR DIRECTO CON MERCADO PAGO · {formatCLP(unitPrice)}
                  </a>
                )}

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-cream-outline"
                  style={{ width: '100%' }}
                >
                  <MessageCircle size={15} />
                  ¿Otra medida? Cotizar por WhatsApp
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
