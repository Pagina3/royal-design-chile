import React, { useMemo, useState } from 'react';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, STORE_CONFIG } from '../config/store';

const SOFA_TYPES = [
  'Sofá / Chesterfield',
  'Seccional en L / U',
  'Comedor de Madera + Sillas',
  'Respaldo de Cama',
  'Banqueta Pie de Cama',
  'Mesa de Centro',
];

const FABRICS = [
  'Lino Belga Antimanchas',
  'Terciopelo Alemán Mate',
  'Bouclé Europeo',
  'Cuero Natural Plena Flor',
  'Felpa Pet-Friendly Alta Abrasión',
];

const COLOR_OPTIONS = [
  'Arena Natural',
  'Marfil',
  'Verde Esmeralda',
  'Gris Grafito',
  'Coñac / Terracota',
  'Azul Petróleo',
];

const LEG_OPTIONS = [
  'Nogal Americano Torneado',
  'Roble Natural Cepillado',
  'Acero Negro Mate',
  'Zócalo Bronce Antiguo',
];

export const BrumaCustomSection: React.FC = () => {
  const [sofaType, setSofaType] = useState('Seccional en L');
  const [widthCm, setWidthCm] = useState('280');
  const [depthCm, setDepthCm] = useState('95');
  const [chaiseSide, setChaiseSide] = useState('Brazo Derecho (mirando de frente)');
  const [fabric, setFabric] = useState('Lino Belga Antimanchas');
  const [colorName, setColorName] = useState('Arena Natural');
  const [legs, setLegs] = useState('Roble Natural Cepillado');
  const [customerName, setCustomerName] = useState('');
  const [comuna, setComuna] = useState('');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);

  const isSectional = sofaType.includes('Seccional');

  const whatsappMessage = useMemo(() => {
    const lines = [
      'Hola *Maestri Vodnizza*, deseo cotizar un *Sillón a la Medida*:',
      '',
      `• *Modelo / Tipo:* ${sofaType}`,
      `• *Largo total:* ${widthCm || 'Por definir'} cm`,
      `• *Profundidad:* ${depthCm || '95'} cm`,
    ];
    if (isSectional) {
      lines.push(`• *Orientación Chaise:* ${chaiseSide}`);
    }
    lines.push(
      `• *Tapiz:* ${fabric}`,
      `• *Tono preferido:* ${colorName}`,
      `• *Patas / Base:* ${legs}`
    );
    if (customerName.trim()) {
      lines.push(`• *Nombre:* ${customerName.trim()}`);
    }
    if (comuna.trim()) {
      lines.push(`• *Comuna / Ciudad:* ${comuna.trim()}`);
    }
    if (notes.trim()) {
      lines.push(`• *Observaciones:* ${notes.trim()}`);
    }
    lines.push('', 'Quedo atento a su propuesta y tiempo estimado de entrega.');
    return lines.join('\n');
  }, [
    sofaType,
    widthCm,
    depthCm,
    isSectional,
    chaiseSide,
    fabric,
    colorName,
    legs,
    customerName,
    comuna,
    notes,
  ]);

  const waUrl = useMemo(() => buildWhatsAppUrl(whatsappMessage), [whatsappMessage]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section id="a-la-medida" className="custom-atelier" data-reveal>
      <p className="section-kicker">— FABRICACIÓN A LA MEDIDA · WHATSAPP DIRECTO</p>
      <h2>
        Tu espacio, <em>exacto</em>
        <br />
        al centímetro.
      </h2>
      <p
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '15px',
          color: '#c7bda7',
          maxWidth: '580px',
          lineHeight: 1.6,
        }}
      >
        Adaptamos largo, profundidad, firmeza de espuma HR-35 y tapicería europea a tus planos.
        Completa tu especificación y envíala directo por WhatsApp a nuestra tienda física en Av.
        Arauco 53, La Serena.
      </p>

      <div className="custom-atelier-grid">
        <div className="atelier-showcase">
          <img
            src="./images/atelier-tapiceria.jpg"
            alt="Muestrario de telas europeas y maderas nobles en Maestri Vodnizza"
          />
          <div className="atelier-showcase__body">
            <div>
              <p className="section-kicker" style={{ marginBottom: '8px' }}>
                PROTOCOLO ATELIER · AV. ARAUCO 53, LA SERENA
              </p>
              <strong
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '28px',
                  fontWeight: 400,
                  color: 'var(--cream)',
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
                Muestras a domicilio y presupuesto en 2 hrs
              </strong>
            </div>

            <ul className="atelier-checks">
              <li>
                <Check size={16} color="#c8a270" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>Carpintería en pino radiata y raulí seco en cámara (garantía 5 años).</span>
              </li>
              <li>
                <Check size={16} color="#c8a270" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>Módulos diseñados para subir sin inconvenientes por ascensor o escala.</span>
              </li>
              <li>
                <Check size={16} color="#c8a270" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  Pago seguro en línea con Mercado Pago (crédito en cuotas, débito o saldo ML).
                </span>
              </li>
            </ul>

            <div
              style={{
                marginTop: 'auto',
                paddingTop: '14px',
                borderTop: '1px solid var(--line)',
                fontSize: '12px',
                color: 'var(--muted)',
              }}
            >
              WhatsApp Atelier: <strong style={{ color: 'var(--cream)' }}>{STORE_CONFIG.whatsappDisplay}</strong>{' '}
              · {STORE_CONFIG.showroomAddress}
            </div>
          </div>
        </div>

        <div className="configurator-panel">
          <h3>Configurador a la Medida</h3>
          <p style={{ margin: '0 0 18px', fontSize: '13px', color: '#615644' }}>
            Define medidas, tela y comuna para abrir WhatsApp con tu ficha técnica lista.
          </p>

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="custom-type">
                Tipo de Sillón
              </label>
              <select
                id="custom-type"
                className="form-select"
                value={sofaType}
                onChange={(e) => setSofaType(e.target.value)}
              >
                {SOFA_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="custom-fabric">
                Tapicería
              </label>
              <select
                id="custom-fabric"
                className="form-select"
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
              >
                {FABRICS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="custom-width">
                Largo deseado (cm)
              </label>
              <input
                id="custom-width"
                type="number"
                min={70}
                max={500}
                className="form-input"
                value={widthCm}
                onChange={(e) => setWidthCm(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="custom-depth">
                Profundidad (cm)
              </label>
              <input
                id="custom-depth"
                type="number"
                min={70}
                max={140}
                className="form-input"
                value={depthCm}
                onChange={(e) => setDepthCm(e.target.value)}
              />
            </div>

            {isSectional && (
              <div className="form-field form-field--full">
                <label className="form-label" htmlFor="custom-chaise">
                  Orientación del Seccional
                </label>
                <select
                  id="custom-chaise"
                  className="form-select"
                  value={chaiseSide}
                  onChange={(e) => setChaiseSide(e.target.value)}
                >
                  <option value="Brazo Derecho (mirando de frente)">
                    Chaise / Brazo Derecho (mirando de frente)
                  </option>
                  <option value="Brazo Izquierdo (mirando de frente)">
                    Chaise / Brazo Izquierdo (mirando de frente)
                  </option>
                  <option value="Simétrico / Reversible">Simétrico / Reversible</option>
                </select>
              </div>
            )}

            <div className="form-field">
              <label className="form-label" htmlFor="custom-color">
                Tono Principal
              </label>
              <select
                id="custom-color"
                className="form-select"
                value={colorName}
                onChange={(e) => setColorName(e.target.value)}
              >
                {COLOR_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="custom-legs">
                Patas o Zócalo
              </label>
              <select
                id="custom-legs"
                className="form-select"
                value={legs}
                onChange={(e) => setLegs(e.target.value)}
              >
                {LEG_OPTIONS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="custom-name">
                Tu Nombre (opcional)
              </label>
              <input
                id="custom-name"
                type="text"
                className="form-input"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ej: Camila Rojas"
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="custom-comuna">
                Comuna / Ciudad
              </label>
              <input
                id="custom-comuna"
                type="text"
                className="form-input"
                value={comuna}
                onChange={(e) => setComuna(e.target.value)}
                placeholder="Ej: La Serena / Región de Coquimbo"
              />
            </div>

            <div className="form-field form-field--full">
              <label className="form-label" htmlFor="custom-notes">
                Observaciones de acceso o diseño
              </label>
              <textarea
                id="custom-notes"
                rows={2}
                className="form-textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej: Módulos divididos para ascensor de 190 cm."
              />
            </div>
          </div>

          <div className="wa-preview-box" aria-live="polite">
            <strong>Vista previa del mensaje a WhatsApp</strong>
            {whatsappMessage}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '16px' }}>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-wa-primary"
              style={{ flex: 1 }}
            >
              <MessageCircle size={16} />
              Cotizar por WhatsApp Ahora ↗
            </a>
            <button type="button" className="btn-cream-outline" onClick={handleCopy}>
              <Copy size={15} />
              {copied ? 'Copiado' : 'Copiar Ficha'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
