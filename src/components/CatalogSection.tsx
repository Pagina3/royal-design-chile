import React, { useMemo, useState } from 'react';
import { Eye, Rotate3d, ShoppingBag } from 'lucide-react';
import { PRODUCTS, ProductCategory, SofaProduct } from '../data/products';
import { formatCLP } from '../config/store';
import { useCart } from '../context/CartContext';

interface CatalogSectionProps {
  onSelectProduct: (
    product: SofaProduct,
    selectedColorId?: string,
    viewMode?: 'photo' | '3d'
  ) => void;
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

export const CatalogSection: React.FC<CatalogSectionProps> = ({ onSelectProduct }) => {
  const { addItem } = useCart();
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | ProductCategory>('Todos');
  const [fabricFilter, setFabricFilter] = useState<string>('Todos');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [activeColors, setActiveColors] = useState<Record<string, string>>({});

  const availableFabrics = useMemo(() => {
    const set = new Set<string>();
    PRODUCTS.forEach((p) => p.colors.forEach((c) => set.add(c.fabric)));
    return ['Todos', ...Array.from(set)];
  }, []);

  const filteredProducts = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      const catMatch = selectedCategory === 'Todos' || p.category === selectedCategory;
      const fabMatch =
        fabricFilter === 'Todos' || p.colors.some((c) => c.fabric === fabricFilter);
      return catMatch && fabMatch;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.basePrice - b.basePrice);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.basePrice - a.basePrice);
    }
    return list;
  }, [selectedCategory, fabricFilter, sortBy]);

  return (
    <section id="catalogo" className="section-pad">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Colección 2026 · Vista 3D 360° en cada modelo</span>
          <h2 className="section-title">Catálogo de Sillones &amp; Poltronas</h2>
          <p className="section-subtitle">
            Cada pieza se fabrica bajo estrictos estándares de carpintería y tapicería. Explora cada
            modelo en <strong>3D desde todos los ángulos</strong>, selecciona tu tapiz o configura
            medidas personalizadas.
          </p>
        </div>

        <div className="catalog-controls">
          <div className="category-tabs" role="tablist" aria-label="Filtrar por categoría">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`tab-pill ${selectedCategory === category ? 'tab-pill--active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="catalog-filters">
            <select
              aria-label="Filtrar por tapiz"
              className="select-control"
              value={fabricFilter}
              onChange={(e) => setFabricFilter(e.target.value)}
            >
              {availableFabrics.map((fab) => (
                <option key={fab} value={fab}>
                  Tapiz: {fab}
                </option>
              ))}
            </select>

            <select
              aria-label="Ordenar productos"
              className="select-control"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
              }
            >
              <option value="featured">Orden: Destacados</option>
              <option value="price-asc">Precio: Menor a Mayor</option>
              <option value="price-desc">Precio: Mayor a Menor</option>
            </select>
          </div>
        </div>

        <div className="product-grid">
          {filteredProducts.map((product) => {
            const currentColorId = activeColors[product.id] || product.colors[0].id;
            const currentColor =
              product.colors.find((c) => c.id === currentColorId) || product.colors[0];
            const defaultSize =
              product.sizes.find((s) => s.priceDelta === 0) || product.sizes[0];
            const displayPrice = product.basePrice + defaultSize.priceDelta;
            const installment12 = Math.round(displayPrice / 12);

            return (
              <article key={product.id} className="product-card">
                <div
                  className="product-card__media"
                  onClick={() => onSelectProduct(product, currentColorId, 'photo')}
                >
                  <img src={product.image} alt={product.name} loading="lazy" />
                  <span className="product-card__tag">{product.tag}</span>
                  <button
                    type="button"
                    className="card-3d-badge"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProduct(product, currentColorId, '3d');
                    }}
                    aria-label={`Ver ${product.name} en 3D 360°`}
                  >
                    <Rotate3d size={14} />
                    Vista 3D 360°
                  </button>
                </div>

                <div className="product-card__body">
                  <div>
                    <div className="product-card__category">
                      {product.category} · {product.sku}
                    </div>
                    <h3
                      className="product-card__title"
                      onClick={() => onSelectProduct(product, currentColorId, 'photo')}
                    >
                      {product.name}
                    </h3>
                  </div>

                  <p className="product-card__desc">{product.shortDesc}</p>

                  <div>
                    <div
                      style={{
                        fontSize: '12px',
                        color: 'var(--ink-muted)',
                        marginBottom: '6px',
                      }}
                    >
                      Tapiz: <strong style={{ color: 'var(--ink)' }}>{currentColor.name}</strong> (
                      {currentColor.fabric})
                    </div>
                    <div className="swatch-row">
                      {product.colors.map((color) => (
                        <button
                          key={color.id}
                          type="button"
                          title={`${color.name} (${color.fabric})`}
                          aria-label={`Seleccionar color ${color.name}`}
                          className={`swatch-dot ${
                            currentColorId === color.id ? 'swatch-dot--active' : ''
                          }`}
                          style={{ backgroundColor: color.hex }}
                          onClick={() =>
                            setActiveColors((prev) => ({ ...prev, [product.id]: color.id }))
                          }
                        />
                      ))}
                    </div>
                  </div>

                  <div className="product-card__pricing">
                    <div>
                      <div className="price-main">{formatCLP(displayPrice)}</div>
                      <div className="price-installments">
                        12× {formatCLP(installment12)} sin interés
                      </div>
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                      {defaultSize.label.split(' ')[0]} · {product.leadTime}
                    </span>
                  </div>

                  <div className="product-card__actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onSelectProduct(product, currentColorId, 'photo')}
                    >
                      <Eye size={14} />
                      Ver Ficha
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        addItem({
                          product,
                          colorId: currentColorId,
                          sizeId: defaultSize.id,
                          quantity: 1,
                        })
                      }
                    >
                      <ShoppingBag size={14} />
                      Agregar
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
