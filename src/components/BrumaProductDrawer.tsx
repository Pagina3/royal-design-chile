import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Camera, CreditCard, MessageCircle, Rotate3d } from 'lucide-react';
import { PRODUCTS, SofaProduct } from '../data/products';
import { buildWhatsAppUrl, formatCLP } from '../config/store';
import { getMercadoPagoDirectLink } from '../config/mercadoPagoLinks';
import { useCart } from '../context/CartContext';
import { flyToCart } from '../utils/flyToCart';

const SofaViewer3D = lazy(() => import('./SofaViewer3D'));

interface BrumaProductDrawerProps {
  product: SofaProduct | null;
  initialViewMode?: 'photo' | '3d';
  onClose: () => void;
  bagRef: React.RefObject<HTMLButtonElement | null>;
  onFlyArrive: (message: string) => void;
}

export const BrumaProductDrawer: React.FC<BrumaProductDrawerProps> = ({
  product,
  initialViewMode = 'photo',
  onClose,
  bagRef,
  onFlyArrive,
}) => {
  const { addItem } = useCart();
  const [selectedColorId, setSelectedColorId] = useState('');
  const [selectedSizeId, setSelectedSizeId] = useState('');
  const [viewMode, setViewMode] = useState<'photo' | '3d'>(initialViewMode);
  const visualWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!product) return;
    setSelectedColorId(product.colors[0].id);
    const defaultSize = product.sizes.find((s) => s.priceDelta === 0) || product.sizes[0];
    setSelectedSizeId(defaultSize.id);
    setViewMode(product.photoPending ? '3d' : initialViewMode);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, initialViewMode, onClose]);

  if (!product) return null;

  const productIndex = PRODUCTS.findIndex((p) => p.id === product.id);
  const activeColor =
    product.colors.find((c) => c.id === selectedColorId) || product.colors[0];
  const activeSize =
    product.sizes.find((s) => s.id === selectedSizeId) || product.sizes[0];
  const activeImage = activeColor.image || product.image;
  const unitPrice = product.basePrice + activeSize.priceDelta;
  const mpDirectLink = getMercadoPagoDirectLink(product.id, activeSize.id);

  const waUrl = buildWhatsAppUrl(
    `Hola *Maestri Vodnizza*, me interesa el modelo *${product.name}* (SKU ${product.sku}) en tapiz *${activeColor.name} (${activeColor.fabric})*, pero necesito cotizarlo *a la medida*.`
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
      className="bruma-drawer-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bruma-drawer-title"
    >
      <aside className="bruma-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-inner">
          <div className="drawer-head">
            <p className="drawer-kicker">
              {String(Math.max(1, productIndex + 1)).padStart(2, '0')} /{' '}
              {String(PRODUCTS.length).padStart(2, '0')} · {product.category}
            </p>
            <button
              type="button"
              className="drawer-close"
              onClick={onClose}
              aria-label="Cerrar panel"
            >
              ×
            </button>
          </div>

          <div className="view-mode-switch" role="tablist" aria-label="Modo de visualización">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'photo'}
              className={`view-mode-btn ${viewMode === 'photo' ? 'view-mode-btn--active' : ''}`}
              onClick={() => setViewMode('photo')}
            >
              <Camera size={14} />
              Foto Estudio
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === '3d'}
              className={`view-mode-btn ${viewMode === '3d' ? 'view-mode-btn--active' : ''}`}
              onClick={() => setViewMode('3d')}
            >
              <Rotate3d size={14} />
              Vista 3D 360°
            </button>
          </div>

          <div ref={visualWrapRef} className="drawer-product-wrap">
            {viewMode === 'photo' ? (
              <img
                className="drawer-product"
                src={activeImage}
                alt={`${product.name} — ${activeColor.name}`}
              />
            ) : (
              <Suspense
                fallback={
                  <div className="viewer-3d-loading">
                    <Rotate3d size={26} />
                    <span>Cargando estudio 3D interactivo...</span>
                  </div>
                }
              >
                <SofaViewer3D
                  productId={product.id}
                  productName={product.name}
                  colorId={activeColor.id}
                  colorHex={activeColor.hex}
                  colorName={activeColor.name}
                  fabric={activeColor.fabric}
                  sizeId={activeSize.id}
                  dimensionsLabel={activeSize.dimensions}
                />
              </Suspense>
            )}
          </div>

          <h2 id="bruma-drawer-title">{product.name}</h2>
          <p className="drawer-desc">{product.fullDesc}</p>

          <div className="drawer-tags">
            <span>{product.sku}</span>
            <span>·</span>
            <span>{product.leadTime}</span>
            <span>·</span>
            <span>12× {formatCLP(Math.round(unitPrice / 12))} SIN INTERÉS</span>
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
          </div>

          <div>
            <div className="option-label" style={{ marginBottom: '7px' }}>
              FORMATO Y MEDIDAS · {activeSize.dimensions}
            </div>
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
        </div>
      </aside>
    </div>
  );
};
