import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Rotate3d } from 'lucide-react';
import { PRODUCTS, SofaProduct } from '../data/products';

interface BrumaCarouselProps {
  onSelectProduct: (product: SofaProduct, viewMode?: 'photo' | '3d') => void;
}

interface FlagshipMeta {
  id: string;
  lines: [string, boolean][];
  breakLine?: boolean;
  subLabel: string;
  tastes: string[];
  swatches: [string, string, string];
}

const FLAGSHIP_META: FlagshipMeta[] = [
  {
    id: 'sofa-vitacura-esmeralda',
    lines: [
      ['Sofá ', false],
      ['Vitacura', true],
    ],
    subLabel: 'TERCIOPELO ALEMÁN · 3 CUERPOS',
    tastes: ['ESMERALDA', 'NOGAL AMERICANO', 'GARANTÍA 5 AÑOS'],
    swatches: ['#1F4B3B', '#223B49', '#CFC5B4'],
  },
  {
    id: 'seccional-cordillera-arena',
    lines: [
      ['Seccional ', false],
      ['Cordillera', true],
    ],
    breakLine: true,
    subLabel: 'LINO BELGA · FORMATO EN L',
    tastes: ['ARENA BELGA', 'ROBLE CEPILLADO', 'EASY-CLEAN'],
    swatches: ['#D6CCBC', '#9E8F7D', '#3D3E40'],
  },
  {
    id: 'sofa-lo-barnechea-grafito',
    lines: [
      ['Sofá Lo ', false],
      ['Barnechea', true],
    ],
    breakLine: true,
    subLabel: 'LANA TÉCNICA · PET-FRIENDLY',
    tastes: ['GRIS GRAFITO', 'ACERO NEGRO', '80.000 CICLOS'],
    swatches: ['#3B3D40', '#888A8C', '#A98563'],
  },
  {
    id: 'seccional-andes-modular',
    lines: [
      ['Seccional ', false],
      ['Andes U', true],
    ],
    breakLine: true,
    subLabel: 'GRAN FORMATO · MODULAR EN U',
    tastes: ['LINO PRELAVADO', '6-7 PERSONAS', 'ANCLAJE ACERO'],
    swatches: ['#D8CFC0', '#9D9B97', '#4F4238'],
  },
];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const BrumaCarousel: React.FC<BrumaCarouselProps> = ({ onSelectProduct }) => {
  const flagships = useMemo(
    () =>
      FLAGSHIP_META.map((meta) => ({
        meta,
        product: PRODUCTS.find((p) => p.id === meta.id) || PRODUCTS[0],
      })),
    []
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [hasChanged, setHasChanged] = useState(false);

  const sceneRef = useRef<HTMLElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const tableRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const magnetAreaRef = useRef<HTMLDivElement | null>(null);
  const orderBtnRef = useRef<HTMLButtonElement | null>(null);

  const activeRef = useRef(0);
  const progressRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef(0);
  const geoRef = useRef({ cx: 0, cy: 0, radius: 0, orbitR: 0, size: 0 });

  useEffect(() => {
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const renderOrbit = () => {
      const { cx, cy, orbitR } = geoRef.current;
      if (!orbitR || !tableRef.current) return;
      const p = progressRef.current;
      const stepDeg = 55;
      tableRef.current.style.transform = `rotate(${-p * stepDeg}deg)`;

      itemRefs.current.forEach((el, i) => {
        if (!el) return;
        const a = ((i - p) * stepDeg * Math.PI) / 180;
        const x = cx + Math.sin(a) * orbitR;
        const y = cy - Math.cos(a) * orbitR;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${(i - p) * stepDeg}deg)`;
        el.style.opacity = String(clamp((1.03 - Math.abs(i - p)) / 0.22, 0, 1));
      });
    };

    const tick = () => {
      rafRef.current = 0;
      const target = targetRef.current;
      let progress = progressRef.current;
      progress = reduceQuery.matches ? target : progress + (target - progress) * 0.22;
      if (Math.abs(target - progress) < 0.002) progress = target;
      progressRef.current = progress;

      renderOrbit();

      const nextActive = clamp(Math.round(progress), 0, flagships.length - 1);
      if (nextActive !== activeRef.current) {
        activeRef.current = nextActive;
        setHasChanged(true);
        setActiveIndex(nextActive);
      }

      if (progress !== target) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const updateTarget = () => {
      const scene = sceneRef.current;
      const hero = heroRef.current;
      if (!scene || !hero) return;
      const total = Math.max(1, scene.offsetHeight - hero.clientHeight);
      targetRef.current = clamp(
        ((window.scrollY - scene.offsetTop) / total) * (flagships.length - 1),
        0,
        flagships.length - 1
      );
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const computeGeometry = () => {
      const hero = heroRef.current;
      const table = tableRef.current;
      if (!hero || !table) return;
      const w = hero.clientWidth;
      const h = hero.clientHeight;
      const mobile = w <= 760;

      const radius = mobile ? Math.max(w * 0.95, h * 0.44) : Math.min(w * 0.61, h * 1.14);
      const cx = mobile ? w * 0.5 : w * 0.67;
      const cy = mobile ? h * 0.77 + radius * 0.7 : h * 0.22 + radius;
      const orbitR = mobile ? radius * 0.7 : cy - h * 0.52;
      const size = mobile ? Math.min(w * 0.54, h * 0.28) : Math.min(w * 0.29, h * 0.5);

      geoRef.current = { cx, cy, radius, orbitR, size };
      Object.assign(table.style, {
        width: `${2 * radius}px`,
        height: `${2 * radius}px`,
        left: `${cx - radius}px`,
        top: `${cy - radius}px`,
      });

      itemRefs.current.forEach((el) => {
        if (!el) return;
        Object.assign(el.style, {
          width: `${size}px`,
          height: `${size}px`,
          left: `${-size / 2}px`,
          top: `${-size / 2}px`,
        });
      });

      updateTarget();
      renderOrbit();
    };

    computeGeometry();
    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', computeGeometry, { passive: true });
    reduceQuery.addEventListener('change', updateTarget);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', computeGeometry);
      reduceQuery.removeEventListener('change', updateTarget);
    };
  }, [flagships.length]);

  const goToIndex = (i: number) => {
    const scene = sceneRef.current;
    const hero = heroRef.current;
    if (!scene || !hero) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top =
      scene.offsetTop +
      ((scene.offsetHeight - hero.clientHeight) * i) / (flagships.length - 1);
    window.scrollTo({ top, behavior: reduce ? 'instant' : 'smooth' });
  };

  const handleNext = () => {
    if (activeIndex === flagships.length - 1) {
      const targetEl = document.getElementById('complementos');
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      targetEl?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
    } else {
      goToIndex(activeIndex + 1);
    }
  };

  // Technique 4: Magnetic pointer tracking
  const handleMagnetMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      e.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const area = magnetAreaRef.current;
    const btn = orderBtnRef.current;
    if (!area || !btn) return;
    const r = area.getBoundingClientRect();
    const dx = clamp((e.clientX - r.left - r.width / 2) * 0.45, -25, 25);
    const dy = clamp((e.clientY - r.top - r.height / 2) * 0.45, -18, 18);
    btn.style.transform = `translate(${dx}px, ${dy}px)`;
  };

  const handleMagnetLeave = () => {
    if (orderBtnRef.current) {
      orderBtnRef.current.style.transform = '';
    }
  };

  const current = flagships[activeIndex];
  // 7-digit padded CLP odometer (e.g. "1290000" -> 1.290.000)
  const priceDigits = String(current.product.basePrice).padStart(7, '0').split('');
  let letterCounter = 0;

  return (
    <section
      id="coleccion"
      ref={sceneRef}
      className="scroll-scene"
      aria-label="Colección insignia de sillones"
    >
      <div className="hero" ref={heroRef}>
        <div className="visual" aria-hidden="true">
          <div id="table" ref={tableRef} className="table">
            <svg className="rim" viewBox="0 0 1000 1000">
              <defs>
                <path
                  id="rim-path"
                  d="M 500,500 m -474,0 a 474,474 0 1,1 948,0 a 474,474 0 1,1 -948,0"
                />
              </defs>
              <text>
                <textPath href="#rim-path" startOffset="0%">
                  SANTIAGO DE CHILE · ROYAL DESIGN · ALTA TAPICERÍA · FABRICACIÓN A LA MEDIDA ·
                  VITACURA · ROYAL DESIGN CHILE ·{' '}
                </textPath>
              </text>
            </svg>
          </div>

          <div id="orbit">
            {flagships.map((item, i) => (
              <div
                key={item.product.id}
                className="orbit-item"
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
              >
                <div className="sofa-medallion">
                  <img src={item.product.image} alt="" />
                </div>
                <span
                  className="swatch-orbit sw1"
                  style={{ backgroundColor: item.meta.swatches[0] }}
                />
                <span
                  className="swatch-orbit sw2"
                  style={{ backgroundColor: item.meta.swatches[1] }}
                />
                <span
                  className="swatch-orbit sw3"
                  style={{ backgroundColor: item.meta.swatches[2] }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="hero-shade" />

        <div className="hero-copy">
          <div className="eyebrow">
            <span id="current-number">{String(activeIndex + 1).padStart(2, '0')}</span>
            <span className="tiny-line" />
            <span>0{flagships.length}</span>
          </div>

          <h1 key={current.product.id} aria-live="polite" aria-label={current.product.name}>
            {current.meta.lines.map(([str, isItalic], segIdx) => (
              <React.Fragment key={segIdx}>
                {current.meta.breakLine && segIdx === 1 && <br />}
                {isItalic ? (
                  <em
                    className={`word ${hasChanged ? 'animate' : ''}`}
                    aria-hidden="true"
                  >
                    {Array.from(str).map((ch, idx) => (
                      <span
                        key={idx}
                        className="letter"
                        style={{ '--i': letterCounter++ } as React.CSSProperties}
                      >
                        {ch === ' ' ? '\u00a0' : ch}
                      </span>
                    ))}
                  </em>
                ) : (
                  <span
                    className={`word ${hasChanged ? 'animate' : ''}`}
                    aria-hidden="true"
                  >
                    {Array.from(str).map((ch, idx) => (
                      <span
                        key={idx}
                        className="letter"
                        style={{ '--i': letterCounter++ } as React.CSSProperties}
                      >
                        {ch === ' ' ? '\u00a0' : ch}
                      </span>
                    ))}
                  </span>
                )}
              </React.Fragment>
            ))}
          </h1>

          <div className="sub-label">✳ {current.meta.subLabel}</div>
          <p>{current.product.shortDesc}</p>

          <div className="tastes">
            {current.meta.tastes.map((taste) => (
              <span key={taste}>{taste}</span>
            ))}
          </div>

          <div className="buy-row">
            <div
              className="price"
              aria-live="polite"
              aria-label={`$${current.product.basePrice.toLocaleString('es-CL')}`}
            >
              <span>$&#160;</span>
              {priceDigits.map((digitChar, slotIdx) => {
                const digitNum = Number(digitChar);
                const translateIdx = hasChanged ? 10 + digitNum : digitNum;
                return (
                  <React.Fragment key={slotIdx}>
                    {(slotIdx === 1 || slotIdx === 4) && (
                      <span className="price-dot">.</span>
                    )}
                    <span className="digit">
                      <span
                        className="digit-strip"
                        style={{ transform: `translateY(${-translateIdx * 1.15}em)` }}
                      >
                        {Array.from({ length: 30 }, (_, n) => (
                          <span key={n}>{n % 10}</span>
                        ))}
                      </span>
                    </span>
                  </React.Fragment>
                );
              })}
            </div>

            <div
              ref={magnetAreaRef}
              className="magnet-area"
              onPointerMove={handleMagnetMove}
              onPointerLeave={handleMagnetLeave}
            >
              <button
                ref={orderBtnRef}
                id="order"
                type="button"
                className="primary magnet"
                onClick={() => onSelectProduct(current.product, 'photo')}
              >
                CONFIGURAR <span>↗</span>
              </button>
            </div>

            <button
              type="button"
              className="btn-3d-pill"
              onClick={() => onSelectProduct(current.product, '3d')}
              aria-label={`Ver ${current.product.name} en 3D 360°`}
            >
              <Rotate3d size={14} />
              3D 360°
            </button>
          </div>
        </div>

        <div className="hero-bottom">
          <div className="indicators" aria-label="Elegir sillón">
            {flagships.map((item, i) => (
              <button
                key={item.product.id}
                type="button"
                aria-label={item.product.name}
                title={item.product.name}
                aria-current={activeIndex === i ? 'true' : 'false'}
                onClick={() => goToIndex(i)}
              />
            ))}
          </div>

          <div className="scroll-tip">
            <span>
              {activeIndex === flagships.length - 1
                ? 'VER POLTRONAS & MÁS'
                : 'DESLIZA PARA EXPLORAR'}
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label={
                activeIndex === flagships.length - 1
                  ? 'Ir a poltronas y chaise'
                  : 'Siguiente sillón'
              }
            >
              ↓
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
