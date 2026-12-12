import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Camera, MessageCircle, Rotate3d, ShoppingBag, X } from 'lucide-react';
import { SofaProduct } from '../data/products';
import { buildWhatsAppUrl, formatCLP } from '../config/store';
import { useCart } from '../context/CartContext';

const SofaViewer3D = lazy(() => import('./SofaViewer3D'));

interface ProductModalProps {
  product: SofaProduct | null;
  initialColorId?: string;
  initialViewMode?: 'photo' | '3d';
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  initialColorId,
  initialViewMode = 'photo',
  onClose,
}) => {
  const { addItem } = useCart();
  const [selectedColorId, setSelectedColorId] = useState<string>('');
  const [selectedSizeId, setSelectedSizeId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'photo' | '3d'>(initialViewMode);

  useEffect(() => {
    if (!product) return;
    setSelectedColorId(initialColorId || product.colors[0].id);
    const defaultSize = product.sizes.find((s) => s.priceDelta === 0) || product.sizes[0];
    setSelectedSizeId(defaultSize.id);
    setQuantity(1);
    setViewMode(initialViewMode);
  }, [product, initialColorId, initialViewMode]);

  if (!product) return null;

  const activeColor =
    product.colors.find((c) => c.id === selectedColorId) || product.colors[0];
  const activeSize =
    product.sizes.find((s) => s.id === selectedSizeId) || product.sizes[0];
  const unitPrice = product.basePrice + activeSize.priceDelta;
  const totalPrice = unitPrice * quantity;
  const transferPrice = Math.round(totalPrice * 0.95);

  const customMeasureWaUrl = buildWhatsAppUrl(
    `Hola Royal Design Chile, me interesa el modelo *${product.name}* (SKU ${product.sku}) en tapiz *${activeColor.name} (${activeColor.fabric})*, pero necesito cotizarlo *a la medida*. ¿Me pueden asesorar?`
  );

  return (
    <div className="overlay-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow">{product.category}</span>
            <h3 style={{ margin: '2px 0 0', fontFamily: 'var(--font-serif)', fontSize: '26px' }}>
              {product.name}
            </h3>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="product-modal-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="view-mode-switch" role="tablist" aria-label="Modo de visualización">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'photo'}
                className={`view-mode-btn ${viewMode === 'photo' ? 'view-mode-btn--active' : ''}`}
                onClick={() => setViewMode('photo')}
              >
                <Camera size={15} />
                Foto Estudio
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === '3d'}
                className={`view-mode-btn ${viewMode === '3d' ? 'view-mode-btn--active' : ''}`}
                onClick={() => setViewMode('3d')}
              >
                <Rotate3d size={15} />
                Vista 3D 360°
              </button>
            </div>

            {viewMode === 'photo' ? (
              <div style={{ position: 'relative' }}>
                <img
                  src={product.image}
                  alt={product.name}
                  style={{
                    width: '100%',
                    aspectRatio: '4 / 3',
                    objectFit: 'cover',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                  }}
                />
                <button
                  type="button"
                  className="card-3d-badge"
                  onClick={() => setViewMode('3d')}
                >
                  <Rotate3d size={14} />
                  Explorar en 3D 360°
                </button>
              </div>
            ) : (
              <Suspense
                fallback={
                  <div className="viewer-3d-loading">
                    <Rotate3d size={28} />
                    <span>Cargando estudio 3D interactivo...</span>
                  </div>
                }
              >
                <SofaViewer3D
                  productId={product.id}
                  productName={product.name}
                  colorHex={activeColor.hex}
                  colorName={activeColor.name}
                  fabric={activeColor.fabric}
                  sizeId={activeSize.id}
                  dimensionsLabel={activeSize.dimensions}
                />
              </Suspense>
            )}

            <div>
              <h4
                style={{
                  margin: '0 0 8px',
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                }}
              >
                Especificaciones Técnicas
              </h4>
              <table className="specs-table">
                <tbody>
                  <tr>
                    <td>SKU / Tiempo</td>
                    <td>
                      {product.sku} · {product.leadTime}
                    </td>
                  </tr>
                  <tr>
                    <td>Estructura</td>
                    <td>{product.specs.estructura}</td>
                  </tr>
                  <tr>
                    <td>Relleno</td>
                    <td>{product.specs.relleno}</td>
                  </tr>
                  <tr>
                    <td>Tapicería</td>
                    <td>{product.specs.tapiz}</td>
                  </tr>
                  <tr>
                    <td>Base / Patas</td>
                    <td>{product.specs.patas}</td>
                  </tr>
                  <tr>
                    <td>Garantía</td>
                    <td>{product.specs.garantia}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-muted)' }}>
              {product.fullDesc}
            </p>

            <div>
              <div className="form-label" style={{ marginBottom: '8px' }}>
                1. Tapiz y Color: {activeColor.name} ({activeColor.fabric})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {product.colors.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => setSelectedColorId(color.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border:
                        activeColor.id === color.id
                          ? '2px solid var(--dark)'
                          : '1px solid var(--border-strong)',
                      backgroundColor: '#FFFFFF',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    <span
                      style={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '50%',
                        backgroundColor: color.hex,
                        border: '1px solid rgba(0,0,0,0.2)',
                      }}
                    />
                    {color.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="form-label" style={{ marginBottom: '8px' }}>
                2. Formato / Dimensiones:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {product.sizes.map((size) => (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setSelectedSizeId(size.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border:
                        activeSize.id === size.id
                          ? '2px solid var(--dark)'
                          : '1px solid var(--border-strong)',
                      backgroundColor:
                        activeSize.id === size.id ? 'var(--surface-warm)' : '#FFFFFF',
                      cursor: 'pointer',
                      fontSize: '13px',
                    }}
                  >
                    <span>
                      <strong>{size.label}</strong>
                      <span style={{ display: 'block', fontSize: '11px', color: 'var(--ink-muted)' }}>
                        Medidas: {size.dimensions}
                      </span>
                    </span>
                    <strong>{formatCLP(product.basePrice + size.priceDelta)}</strong>
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                padding: '16px',
                backgroundColor: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div>
                <div style={{ fontSize: '26px', fontWeight: 700 }}>{formatCLP(totalPrice)}</div>
                <div style={{ fontSize: '12px', color: 'var(--success)', fontWeight: 600 }}>
                  12 cuotas sin interés de {formatCLP(Math.round(totalPrice / 12))} (Webpay / Mercado Pago)
                </div>
                <div style={{ fontSize: '12px', color: 'var(--gold-dark)', fontWeight: 600 }}>
                  Pago Transferencia (-5%): {formatCLP(transferPrice)}
                </div>
              </div>

              <div className="qty-control">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Disminuir cantidad"
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Aumentar cantidad"
                >
                  +
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => {
                  addItem({
                    product,
                    colorId: activeColor.id,
                    sizeId: activeSize.id,
                    quantity,
                  });
                  onClose();
                }}
              >
                <ShoppingBag size={18} />
                Agregar al Carrito · {formatCLP(totalPrice)}
              </button>

              <a
                href={customMeasureWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                <MessageCircle size={17} />
                ¿Lo necesitas en otra medida? Cotizar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
