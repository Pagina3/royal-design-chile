import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, MessageCircle } from 'lucide-react';
import { PRODUCTS, ProductCategory, SofaProduct } from '../data/products';
import { buildWhatsAppUrl, formatCLP } from '../config/store';

interface BrumaCompanionMenuProps {
  onSelectProduct: (product: SofaProduct, viewMode?: 'photo' | '3d') => void;
}

const CATEGORIES: ('Todos' | ProductCategory)[] = [
  'Todos',
  'Sofás',
  'Comedores',
  'Respaldos',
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
  Respaldos: {
    kicker: 'LÍNEA DORMITORIO · FABRICACIÓN A LA MEDIDA',
    title: 'Respaldos de Cama a la Medida',
    desc: 'Confeccionamos respaldos tapizados en capitoné inglés, lisos o en gajos verticales para camas de 1.5 plazas, 2 plazas, King y Super King en terciopelo alemán, lino belga o cuero.',
    bullets: ['Anchos 105 / 150 / 180 / 200 cm', 'Colgado mural o patas piso', 'Entrega 10 a 14 días'],
    waMessage:
      'Hola *Maestri Vodnizza*, quiero cotizar un *Respaldo de Cama a la Medida* (favor indicar plaza/tamaño y tela disponible).',
  },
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
  onSelectProduct,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | ProductCategory>('Todos');
  const [hoverSrc, setHoverSrc] = useState<string>('');
  const [isHovering, setIsHovering] = useState(false);

  const floatRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ fx: 0, fy: 0, px: 0, py: 0, hovering: false, raf: 0 });

  const visibleProducts = useMemo(() => {
    if (selectedCategory === 'Todos') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    return () => {
      if (posRef.current.raf) cancelAnimationFrame(posRef.current.raf);
    };
  }, []);

  const stepFollow = () => {
    const state = posRef.current;
    state.raf = 0;
    state.fx += (state.px - state.fx) * 0.2;
    state.fy += (state.py - state.fy) * 0.2;

    if (floatRef.current) {
      const w = floatRef.current.offsetWidth || 200;
      const h = floatRef.current.offsetHeight || 200;
      floatRef.current.style.transform = `translate3d(${state.fx - w / 2}px, ${
        state.fy - h / 2
      }px, 0)`;
    }

    if (
      state.hovering &&
      Math.abs(state.px - state.fx) + Math.abs(state.py - state.fy) > 0.2
    ) {
      state.raf = requestAnimationFrame(stepFollow);
    }
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>, imgSrc: string) => {
    if (
      e.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    setHoverSrc(imgSrc);
    setIsHovering(true);
    posRef.current.hovering = true;
    posRef.current.fx = posRef.current.px = e.clientX;
    posRef.current.fy = posRef.current.py = e.clientY;
    if (!posRef.current.raf) {
      posRef.current.raf = requestAnimationFrame(stepFollow);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!posRef.current.hovering) return;
    posRef.current.px = e.clientX;
    posRef.current.py = e.clientY;
    if (!posRef.current.raf) {
      posRef.current.raf = requestAnimationFrame(stepFollow);
    }
  };

  const handlePointerLeave = () => {
    posRef.current.hovering = false;
    setIsHovering(false);
  };

  const scrollToCustom = () => {
    document.getElementById('a-la-medida')?.scrollIntoView({ behavior: 'smooth' });
  };

  const customInfo =
    selectedCategory !== 'Todos' ? CUSTOM_CATEGORY_INFO[selectedCategory] : undefined;

  return (
    <section className="companion-section" id="catalogo" data-reveal>
      <div className="companion-copy">
        <p className="section-kicker">— CATÁLOGO COMPLETO · {PRODUCTS.length} MODELOS</p>
        <h2>
          Cada pieza,
          <br />
          <em>hecha a mano.</em>
        </h2>
        <p>
          Todos nuestros sofás, comedores, respaldos y mesas de centro nacen con esta misma
          estructura y tapicería en Maestri Vodnizza (La Serena). Pasa el cursor para previsualizar
          o haz clic para rotarlos en{' '}
          <strong style={{ color: 'var(--cream)' }}>3D 360°</strong>, elegir tapiz y comprar con
          Webpay o Mercado Libre.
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
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="companion-menu">
        {visibleProducts.length > 0 ? (
          visibleProducts.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className="companion-row"
              onPointerEnter={(e) => handlePointerEnter(e, item.image)}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              onClick={() => {
                handlePointerLeave();
                onSelectProduct(item, 'photo');
              }}
            >
              <span className="num">{String(idx + 1).padStart(2, '0')}</span>
              <img className="companion-thumb-mobile" src={item.image} alt="" loading="lazy" />
              <span>
                <strong>{item.name}</strong>
                <small>
                  {item.category} ·{' '}
                  {item.sizes[0].dimensions
                    .replace(' × 78 cm', '')
                    .replace(' × 80 cm', '')
                    .replace(' × 82 cm', '')
                    .replace(' × 76 cm', '')}{' '}
                  · {item.colors[0].fabric}
                </small>
              </span>
              <span className="companion-row__end">
                <span className="companion-price">{formatCLP(item.basePrice)}</span>
                <span className="companion-row__tag">VER + 3D ↗</span>
              </span>
            </button>
          ))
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

      <div
        ref={floatRef}
        className={`hover-image ${isHovering ? 'on' : ''}`}
        aria-hidden="true"
      >
        {hoverSrc && <img src={hoverSrc} alt="" />}
      </div>
    </section>
  );
};
