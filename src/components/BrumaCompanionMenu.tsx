import React, { useEffect, useRef, useState } from 'react';
import { PRODUCTS, SofaProduct } from '../data/products';
import { formatCLP } from '../config/store';

interface BrumaCompanionMenuProps {
  onSelectProduct: (product: SofaProduct, viewMode?: 'photo' | '3d') => void;
}

const COMPANION_IDS = [
  'poltrona-providencia-cuero',
  'poltrona-las-condes-boucle',
  'chaise-costanera-terracota',
  'sofa-vitacura-esmeralda',
];

export const BrumaCompanionMenu: React.FC<BrumaCompanionMenuProps> = ({
  onSelectProduct,
}) => {
  const companions = COMPANION_IDS.map(
    (id) => PRODUCTS.find((p) => p.id === id) || PRODUCTS[0]
  );

  const [hoverSrc, setHoverSrc] = useState<string>('');
  const [isHovering, setIsHovering] = useState(false);

  const floatRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ fx: 0, fy: 0, px: 0, py: 0, hovering: false, raf: 0 });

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

  return (
    <section className="companion-section" id="complementos">
      <div className="companion-copy">
        <p className="section-kicker">— POLTRONAS &amp; PIEZAS DE AUTOR</p>
        <h2>
          El acento, <em>hecho</em>
          <br />a mano.
        </h2>
        <p>
          Poltronas en cuero plena flor, bouclé italiano y chaise longue de lectura fabricados en
          nuestro taller de Santiago. Pasa el cursor para descubrirlos o haz clic para rotarlos en{' '}
          <strong style={{ color: 'var(--cream)' }}>3D 360°</strong> y agregarlos al carrito.
        </p>
      </div>

      <div className="companion-menu">
        {companions.map((item, idx) => (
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
            <span className="num">0{idx + 1}</span>
            <span>
              <strong>{item.name}</strong>
              <small>
                {item.category} · {item.colors[0].fabric} · {item.leadTime}
              </small>
            </span>
            <span className="companion-row__end">
              <span className="companion-price">{formatCLP(item.basePrice)}</span>
              <span className="companion-row__tag">VER + 3D ↗</span>
            </span>
          </button>
        ))}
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
