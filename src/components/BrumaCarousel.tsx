import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Rotate3d } from 'lucide-react';
import { PRODUCTS, SofaProduct } from '../data/products';

interface BrumaCarouselProps {
  onSelectProduct: (product: SofaProduct, viewMode?: 'photo' | '3d') => void;
}

interface ProcessStage {
  id: string;
  image: string;
  lines: [string, boolean][];
  breakLine?: boolean;
  subLabel: string;
  desc: string;
  tastes: string[];
  swatches: [string, string, string];
  ambientGlow: string;
  specValue?: string;
  specUnit?: string;
  isFinalSofa?: boolean;
}

const PROCESS_STAGES: ProcessStage[] = [
  {
    id: 'stage-estructura',
    image: './images/mat-estructura.jpg',
    lines: [
      ['Madera ', false],
      ['Raulí', true],
    ],
    subLabel: 'MATERIAL 01 · ESTRUCTURA INTERNA',
    desc: 'Armazón macizo en pino radiata y raulí chileno seco en cámara al 8 % de humedad, con ensambles espigados y refuerzos perimetrales que eliminan crujidos de por vida.',
    tastes: ['MADERA SECA 8%', 'ENSAMBLE ESPIGADO', 'GARANTÍA 5 AÑOS'],
    swatches: ['#6B472B', '#B68A5C', '#B6935A'],
    ambientGlow:
      'radial-gradient(ellipse at 67% 50%, rgba(168, 108, 52, 0.28) 0%, #19160f 68%)',
    specValue: '05',
    specUnit: 'AÑOS GARANTÍA',
  },
  {
    id: 'stage-relleno',
    image: './images/mat-relleno.jpg',
    lines: [
      ['Espuma ', false],
      ['HR-35', true],
    ],
    subLabel: 'MATERIAL 02 · CONFORT Y SUSPENSIÓN',
    desc: 'Bloques de espuma de alta resiliencia HR 35 kg/m³ sobre cinchas elásticas italianas y resortes de acero templado, terminados con fibra siliconada de recuperación inmediata.',
    tastes: ['HR 35 KG/M³', 'CINCHA ITALIANA', 'FIBRA SILICONADA'],
    swatches: ['#EDE5D5', '#C9BFA9', '#4A4945'],
    ambientGlow:
      'radial-gradient(ellipse at 67% 50%, rgba(224, 206, 172, 0.22) 0%, #19160f 68%)',
    specValue: '35',
    specUnit: 'KG/M³ DENSIDAD',
  },
  {
    id: 'stage-tapiz',
    image: './images/mat-tapiz.jpg',
    lines: [
      ['Tapiz ', false],
      ['Europeo', true],
    ],
    subLabel: 'MATERIAL 03 · ALTA TAPICERÍA',
    desc: 'Vestimos cada módulo a mano con terciopelos alemanes, linos belgas Easy-Clean y cueros plena flor sobre 80.000 ciclos Martindale: tacto noble, antimanchas y pet-friendly.',
    tastes: ['EASY-CLEAN', 'PET-FRIENDLY', '80.000 CICLOS'],
    swatches: ['#1F4B3B', '#D6CCBC', '#9A5631'],
    ambientGlow:
      'radial-gradient(ellipse at 67% 50%, rgba(36, 104, 78, 0.34) 0%, #19160f 68%)',
    specValue: '80.000',
    specUnit: 'CICLOS MARTINDALE',
  },
  {
    id: 'stage-sofa-final',
    image: './images/chester-premium.jpg',
    lines: [
      ['Chester ', false],
      ['Premium', true],
    ],
    subLabel: 'RESULTADO FINAL · 01 + 02 + 03 TERMINADO',
    desc: 'Así cobra vida la unión de madera seca en cámara, espuma HR-35 y tapicería artesanal. Rótalo en 3D 360°, elige tu tela o explora los 11 modelos reales abajo.',
    tastes: ['200 × 85 CM', '12 CUOTAS SIN INTERÉS', 'DESPACHO CHILE'],
    swatches: ['#6E3A24', '#43281C', '#222120'],
    ambientGlow:
      'radial-gradient(ellipse at 67% 50%, rgba(168, 108, 52, 0.34) 0%, rgba(110, 58, 36, 0.24) 40%, #19160f 70%)',
    isFinalSofa: true,
  },
];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const BrumaCarousel: React.FC<BrumaCarouselProps> = ({ onSelectProduct }) => {
  const finalProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === 'chester-premium') || PRODUCTS[0],
    []
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [hasChanged, setHasChanged] = useState(false);

  const sceneRef = useRef<HTMLElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const tableRef = useRef<HTMLDivElement | null>(null);
  const rimRef = useRef<SVGSVGElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const magnetAreaRef = useRef<HTMLDivElement | null>(null);
  const orderBtnRef = useRef<HTMLButtonElement | null>(null);

  const activeRef = useRef(0);
  const progressRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef(0);
  const snapTimerRef = useRef<number>(0);
  const isSnappingRef = useRef(false);
  const snapGuardTimerRef = useRef<number>(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const geoRef = useRef({
    cx: 0,
    cy: 0,
    radius: 0,
    orbitR: 0,
    size: 0,
    stepDeg: 92,
  });

  const goToIndex = (i: number) => {
    const scene = sceneRef.current;
    const hero = heroRef.current;
    if (!scene || !hero) return;
    const clampedIdx = clamp(i, 0, PROCESS_STAGES.length - 1);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top =
      scene.offsetTop +
      ((scene.offsetHeight - hero.clientHeight) * clampedIdx) /
        (PROCESS_STAGES.length - 1);

    isSnappingRef.current = true;
    window.clearTimeout(snapGuardTimerRef.current);
    snapGuardTimerRef.current = window.setTimeout(() => {
      isSnappingRef.current = false;
    }, 620);

    window.scrollTo({ top, behavior: reduce ? 'instant' : 'smooth' });
  };

  useEffect(() => {
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const renderOrbit = () => {
      const { cx, cy, orbitR, stepDeg } = geoRef.current;
      if (!orbitR || !tableRef.current) return;
      const p = progressRef.current;

      tableRef.current.style.transform = `rotate(${-p * stepDeg}deg)`;
      if (rimRef.current) {
        rimRef.current.style.transform = `rotate(${p * 14}deg)`;
      }

      itemRefs.current.forEach((el, i) => {
        if (!el) return;
        const dist = Math.abs(i - p);

        if (dist >= 0.72) {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
          el.style.pointerEvents = 'none';
          el.classList.remove('orbit-item--active');
          return;
        }

        const a = ((i - p) * stepDeg * Math.PI) / 180;
        const x = cx + Math.sin(a) * orbitR;
        const y = cy - Math.cos(a) * orbitR;

        const alpha = Math.pow(1 - dist / 0.72, 1.7);
        const scale = 1.04 - dist * 0.38;
        const blurPx = dist > 0.06 ? (dist * 7).toFixed(1) : '0';

        el.style.visibility = 'visible';
        el.style.pointerEvents = dist < 0.15 ? 'auto' : 'none';
        el.style.opacity = String(alpha);
        el.style.filter = blurPx !== '0' ? `blur(${blurPx}px)` : 'none';
        el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${
          (i - p) * (stepDeg * 0.52)
        }deg) scale(${scale})`;

        if (dist < 0.08) {
          el.classList.add('orbit-item--active');
        } else {
          el.classList.remove('orbit-item--active');
        }
      });
    };

    const tick = () => {
      rafRef.current = 0;
      const target = targetRef.current;
      let progress = progressRef.current;
      progress = reduceQuery.matches ? target : progress + (target - progress) * 0.19;
      if (Math.abs(target - progress) < 0.002) progress = target;
      progressRef.current = progress;

      renderOrbit();

      const nextActive = clamp(Math.round(progress), 0, PROCESS_STAGES.length - 1);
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
      const sceneTop = scene.offsetTop;
      const total = Math.max(1, scene.offsetHeight - hero.clientHeight);
      const y = window.scrollY;

      targetRef.current = clamp(
        ((y - sceneTop) / total) * (PROCESS_STAGES.length - 1),
        0,
        PROCESS_STAGES.length - 1
      );

      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      }

      window.clearTimeout(snapTimerRef.current);
      if (y >= sceneTop && y <= sceneTop + total && !isSnappingRef.current) {
        snapTimerRef.current = window.setTimeout(() => {
          const nearest = Math.round(targetRef.current);
          if (Math.abs(targetRef.current - nearest) > 0.03) {
            goToIndex(nearest);
          }
        }, 210);
      }
    };

    const computeGeometry = () => {
      const hero = heroRef.current;
      const table = tableRef.current;
      if (!hero || !table) return;
      const w = hero.clientWidth;
      const h = hero.clientHeight;
      const mobile = w <= 760;

      const stepDeg = mobile ? 84 : 92;
      const radius = mobile ? Math.max(w * 0.88, h * 0.44) : Math.min(w * 0.56, h * 0.96);
      const cx = mobile ? w * 0.5 : w * 0.67;
      const targetY = mobile ? h * 0.69 : h * 0.5;
      const orbitR = mobile ? radius * 0.72 : radius * 0.76;
      const cy = targetY + orbitR;
      const size = mobile ? Math.min(w * 0.58, h * 0.3) : Math.min(w * 0.34, h * 0.56);

      geoRef.current = { cx, cy, radius, orbitR, size, stepDeg };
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
      window.clearTimeout(snapTimerRef.current);
      window.clearTimeout(snapGuardTimerRef.current);
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', computeGeometry);
      reduceQuery.removeEventListener('change', updateTarget);
    };
  }, []);

  const handleNext = () => {
    if (activeIndex === PROCESS_STAGES.length - 1) {
      const targetEl = document.getElementById('catalogo');
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      targetEl?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
    } else {
      goToIndex(activeIndex + 1);
    }
  };

  const handlePrev = () => {
    if (activeIndex > 0) {
      goToIndex(activeIndex - 1);
    }
  };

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

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      e.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !heroRef.current
    ) {
      return;
    }
    const r = heroRef.current.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    heroRef.current.style.setProperty('--tilt-y', `${(nx * 5).toFixed(2)}deg`);
    heroRef.current.style.setProperty('--tilt-x', `${(-ny * 5).toFixed(2)}deg`);
    heroRef.current.style.setProperty('--par-x', `${(nx * 10).toFixed(1)}px`);
    heroRef.current.style.setProperty('--par-y', `${(ny * 10).toFixed(1)}px`);
  };

  const handleHeroPointerLeave = () => {
    if (!heroRef.current) return;
    heroRef.current.style.setProperty('--tilt-y', '0deg');
    heroRef.current.style.setProperty('--tilt-x', '0deg');
    heroRef.current.style.setProperty('--par-x', '0px');
    heroRef.current.style.setProperty('--par-y', '0px');
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0 && activeIndex < PROCESS_STAGES.length - 1) {
        goToIndex(activeIndex + 1);
      } else if (dx > 0 && activeIndex > 0) {
        goToIndex(activeIndex - 1);
      }
    }
  };

  const current = PROCESS_STAGES[activeIndex];
  const priceChars = finalProduct.basePrice.toLocaleString('es-CL').split('');
  let letterCounter = 0;

  const scrollLabels = [
    'DESLIZA · 01 DE 04',
    'DESLIZA · 02 DE 04',
    'DESLIZA AL SILLÓN FINAL',
    'EXPLORAR TODOS LOS SILLONES',
  ];

  return (
    <section
      id="proceso"
      ref={sceneRef}
      className="scroll-scene"
      aria-label="Materiales y fabricación del sillón"
    >
      <div
        className="hero"
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="visual" aria-hidden="true">
          <div
            className="visual-glow"
            style={{ background: current.ambientGlow }}
          />
          <div id="table" ref={tableRef} className="table">
            <svg ref={rimRef} className="rim" viewBox="0 0 1000 1000">
              <defs>
                <path
                  id="rim-path"
                  d="M 500,500 m -474,0 a 474,474 0 1,1 948,0 a 474,474 0 1,1 -948,0"
                />
              </defs>
              <text>
                <textPath href="#rim-path" startOffset="0%">
                  01 MADERA RAULÍ · 02 ESPUMA HR-35 · 03 TAPIZ EUROPEO · 04 SILLÓN TERMINADO ·
                  MAESTRI VODNIZZA · LA SERENA ·{' '}
                </textPath>
              </text>
            </svg>
          </div>

          <div id="orbit">
            {PROCESS_STAGES.map((stage, i) => (
              <div
                key={stage.id}
                className={`orbit-item ${i === 0 ? 'orbit-item--active' : ''}`}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
              >
                <div className="medallion-tilt">
                  <div className="medallion-halo" />
                  <div
                    className={`sofa-medallion ${stage.isFinalSofa ? 'sofa-medallion--product' : ''}`}
                    onClick={
                      stage.isFinalSofa
                        ? () => onSelectProduct(finalProduct, '3d')
                        : undefined
                    }
                    style={stage.isFinalSofa ? { cursor: 'pointer' } : undefined}
                  >
                    <img src={stage.image} alt="" />
                  </div>
                  <span
                    className="swatch-orbit sw1"
                    style={{ backgroundColor: stage.swatches[0] }}
                  />
                  <span
                    className="swatch-orbit sw2"
                    style={{ backgroundColor: stage.swatches[1] }}
                  />
                  <span
                    className="swatch-orbit sw3"
                    style={{ backgroundColor: stage.swatches[2] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-shade" />

        <div className="hero-copy">
          <div className="eyebrow">
            <span id="current-number">{String(activeIndex + 1).padStart(2, '0')}</span>
            <span className="tiny-line" />
            <span>0{PROCESS_STAGES.length}</span>
          </div>

          <h1
            key={current.id}
            aria-live="polite"
            aria-label={current.lines.map((l) => l[0]).join('')}
          >
            {current.lines.map(([str, isItalic], segIdx) => (
              <React.Fragment key={segIdx}>
                {current.breakLine && segIdx === 1 && <br />}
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

          <div
            key={`${current.id}-copy`}
            className={hasChanged ? 'copy-stage-animate' : undefined}
          >
            <div className="sub-label copy-stagger-1">✳ {current.subLabel}</div>
            <p className="copy-stagger-2">{current.desc}</p>

            <div className="tastes copy-stagger-3">
              {current.tastes.map((taste) => (
                <span key={taste}>{taste}</span>
              ))}
            </div>
          </div>

          <div className="buy-row">
            {current.isFinalSofa ? (
              <div
                className="price"
                aria-live="polite"
                aria-label={`$${finalProduct.basePrice.toLocaleString('es-CL')}`}
              >
                <span>$&#160;</span>
                {priceChars.map((ch, slotIdx) => {
                  if (ch === '.' || ch === ',') {
                    return (
                      <span key={slotIdx} className="price-dot">
                        .
                      </span>
                    );
                  }
                  const digitNum = Number(ch);
                  const translateIdx = hasChanged ? 10 + digitNum : digitNum;
                  return (
                    <span key={slotIdx} className="digit">
                      <span
                        className="digit-strip"
                        style={{ transform: `translateY(${-translateIdx * 1.15}em)` }}
                      >
                        {Array.from({ length: 30 }, (_, n) => (
                          <span key={n}>{n % 10}</span>
                        ))}
                      </span>
                    </span>
                  );
                })}
              </div>
            ) : (
              <div className="spec-counter" aria-live="polite">
                <strong>{current.specValue}</strong>
                <span>{current.specUnit}</span>
              </div>
            )}

            <div
              ref={magnetAreaRef}
              className="magnet-area"
              onPointerMove={handleMagnetMove}
              onPointerLeave={handleMagnetLeave}
            >
              {current.isFinalSofa ? (
                <button
                  ref={orderBtnRef}
                  id="order"
                  type="button"
                  className="primary magnet"
                  onClick={() => onSelectProduct(finalProduct, 'photo')}
                >
                  CONFIGURAR <span>↗</span>
                </button>
              ) : (
                <button
                  ref={orderBtnRef}
                  id="order"
                  type="button"
                  className="primary magnet"
                  onClick={handleNext}
                >
                  {activeIndex === 2 ? 'VER SILLÓN FINAL ↓' : 'SIGUIENTE MATERIAL ↓'}
                </button>
              )}
            </div>

            {current.isFinalSofa ? (
              <button
                type="button"
                className="btn-3d-pill"
                onClick={() => onSelectProduct(finalProduct, '3d')}
                aria-label={`Ver ${finalProduct.name} en 3D 360°`}
              >
                <Rotate3d size={14} />
                3D 360°
              </button>
            ) : (
              <button
                type="button"
                className="btn-3d-pill"
                onClick={() => goToIndex(3)}
              >
                VER SILLÓN (04)
              </button>
            )}
          </div>
        </div>

        <div className="hero-bottom">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div className="indicators" aria-label="Elegir etapa del proceso">
              {PROCESS_STAGES.map((stage, i) => (
                <button
                  key={stage.id}
                  type="button"
                  aria-label={`Etapa 0${i + 1}: ${stage.lines.map((l) => l[0]).join('')}`}
                  title={`0${i + 1} · ${stage.lines.map((l) => l[0]).join('')}`}
                  aria-current={activeIndex === i ? 'true' : 'false'}
                  onClick={() => goToIndex(i)}
                />
              ))}
            </div>

            <div className="stage-arrows">
              <button
                type="button"
                onClick={handlePrev}
                disabled={activeIndex === 0}
                aria-label="Etapa anterior"
                title="Etapa anterior"
              >
                <ArrowLeft size={13} />
              </button>
              <button
                type="button"
                onClick={() =>
                  activeIndex < PROCESS_STAGES.length - 1
                    ? goToIndex(activeIndex + 1)
                    : handleNext()
                }
                aria-label="Siguiente etapa"
                title="Siguiente etapa"
              >
                <ArrowRight size={13} />
              </button>
            </div>
          </div>

          <div className="scroll-tip">
            <span>{scrollLabels[activeIndex]}</span>
            <button
              type="button"
              onClick={handleNext}
              aria-label={
                activeIndex === PROCESS_STAGES.length - 1
                  ? 'Explorar catálogo completo de sillones'
                  : 'Siguiente material'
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
