import React, { useMemo } from 'react';
import { ArrowDown, MessageCircle } from 'lucide-react';
import { ProductCategory, SofaProduct } from '../data/products';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppUrl, formatCLP } from '../config/store';

interface BrumaCompanionMenuProps {
  selectedCategory: 'Todos' | ProductCategory;
  onSelectCategory: (category: 'Todos' | ProductCategory) => void;
  onSelectProduct: (product: SofaProduct) => void;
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

const CUSTOM_CATEGORY_INFO: Partial<
  Record<
    ProductCategory,
    {
      kicker: string;
      title: string;
      desc: string;
      bullets: string[];
      waMessage: string;
    }
  >
> = {
  'Mesas de Centro': {
    kicker: 'CARPINTERÍA DE AUTOR · PINO, CASTAÑO Y ROBLE',
    title: 'Mesas de Centro de Autor',
    desc: 'Diseñamos y fabricamos mesas de centro en madera sólida de Pino, Castaño o Roble chileno con cubiertas en madera noble, mármol o cristal templado adaptadas a las medidas de tu sofá.',
    bullets: ['Pino, Castaño o Roble macizo', 'Formatos rectangulares, redondos u orgánicos', 'Envíos a todo Chile'],
    waMessage:
      'Hola *Maestri Vodnizza*, deseo cotizar una *Mesa de Centro* fabricada a medida para mi living.',
  },
};

export const BrumaCompanionMenu: React.FC<BrumaCompanionMenuProps> = ({
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
}) => {
  const { products } = useCatalog();
  const visibleProducts = useMemo(() => {
    if (selectedCategory === 'Todos') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [selectedCategory, products]);

  const scrollToCustom = () => {
    document.getElementById('a-la-medida')?.scrollIntoView({ behavior: 'smooth' });
  };

  const customInfo =
    selectedCategory !== 'Todos' ? CUSTOM_CATEGORY_INFO[selectedCategory] : undefined;

  return (
    <section className="companion-section" id="catalogo">
      <div className="companion-copy">
        <p className="section-kicker">— CATÁLOGO COMPLETO · {products.length} MODELOS</p>
        <h2>
          Cada pieza,
          <br />
          <em>hecha a mano.</em>
        </h2>
        <p>
          Todos nuestros sofás, poltronas, comedores, respaldos, banquetas, puffs y mesas de
          centro nacen con esta misma estructura y tapicería en Maestri Vodnizza (La Serena).
          Selecciona cualquier modelo para abrir su ficha completa, elegir tapiz, medidas y comprar
          con Mercado Pago.
        </p>

        <div className="catalog-filter-pills" role="tablist" aria-label="Filtrar catálogo">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`dark-filter-pill ${
                selectedCategory === category ? 'dark-filter-pill--active' : ''
              }`}
              onClick={() => onSelectCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <p className="catalog-count">
          Mostrando {visibleProducts.length} de {products.length} modelos
        </p>
      </div>

      <div className="catalog-grid">
        {visibleProducts.length > 0 ? (
          visibleProducts.map((item, idx) => {
            const cleanDimensions = item.sizes[0].dimensions
              .replace(' × 78 cm', '')
              .replace(' × 80 cm', '')
              .replace(' × 82 cm', '')
              .replace(' × 76 cm', '')
              .replace(' × 10 cm', '')
              .replace(' × 11 cm', '');
            const hasOffer = Boolean(item.compareAtPrice && item.compareAtPrice > item.basePrice);

            return (
              <button
                key={item.id}
                type="button"
                className="catalog-card"
                onClick={() => onSelectProduct(item)}
              >
                <div className="catalog-card__media">
                  <span className="catalog-card__badge">
                    {String(idx + 1).padStart(2, '0')} · {item.category}
                  </span>
                  {hasOffer && <span className="catalog-card__sale">OFERTA</span>}
                  <img
                    className="catalog-card__img"
                    src={item.image}
                    alt={item.name}
                    loading="eager"
                  />
                </div>

                <div className="catalog-card__body">
                  <strong className="catalog-card__title">{item.name}</strong>
                  <small className="catalog-card__meta">
                    {cleanDimensions} · {item.colors[0].fabric}
                  </small>
                  {item.colors.length > 1 && (
                    <div className="catalog-card__swatches">
                      {item.colors.map((c) => (
                        <span
                          key={c.id}
                          className="catalog-card__swatch-dot"
                          style={{ backgroundColor: c.hex }}
                          title={c.name}
                        />
                      ))}
                      <span className="catalog-card__swatch-label">
                        {item.colors.length} colores
                      </span>
                    </div>
                  )}
                  <div className="catalog-card__footer">
                    <div className="catalog-card__prices">
                      {!item.priceOnRequest && hasOffer && item.compareAtPrice && (
                        <span className="catalog-card__compare">
                          {formatCLP(item.compareAtPrice)}
                        </span>
                      )}
                      <span className="catalog-card__price">
                        {item.priceOnRequest ? 'A cotizar' : formatCLP(item.basePrice)}
                      </span>
                    </div>
                    <span className="catalog-card__cta">VER FICHA ↗</span>
                  </div>
                </div>
              </button>
            );
          })
        ) : (
          customInfo && (
            <div className="category-empty-atelier">
              <span className="category-empty-atelier__kicker">{customInfo.kicker}</span>
              <h3>{customInfo.title}</h3>
              <p>{customInfo.desc}</p>
              <div className="category-empty-atelier__bullets">
                {customInfo.bullets.map((b) => (
                  <span key={b}>{b}</span>
                ))}
              </div>
              <div className="category-empty-atelier__actions">
                <a
                  href={buildWhatsAppUrl(customInfo.waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-wa-primary"
                >
                  <MessageCircle size={15} />
                  Cotizar {selectedCategory} por WhatsApp
                </a>
                <button
                  type="button"
                  className="dark-filter-pill"
                  onClick={scrollToCustom}
                >
                  <ArrowDown size={14} />
                  Configurar Medidas
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
};
