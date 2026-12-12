import React, { useMemo, useState } from 'react';
import { Check, Copy, MessageCircle, Ruler } from 'lucide-react';
import { buildWhatsAppUrl, STORE_CONFIG } from '../config/store';

const SOFA_TYPES = [
  'Sofá Recto',
  'Seccional en L',
  'Seccional en U',
  'Poltrona / Butaca',
  'Sofá Cama de Autor',
  'Chaise Longue',
];

const FABRICS = [
  'Lino Belga Antimanchas',
  'Terciopelo Alemán Mate',
  'Bouclé Europeo',
  'Cuero Natural Plena Flor',
  'Felpa Pet-Friendly Alta Abrasión',
];

const COLOR_OPTIONS = [
  { name: 'Arena Natural', hex: '#D6CCBC' },
  { name: 'Marfil', hex: '#ECE7DD' },
  { name: 'Verde Esmeralda', hex: '#1F4B3B' },
  { name: 'Gris Grafito', hex: '#3D3E40' },
  { name: 'Coñac / Terracota', hex: '#9A5631' },
  { name: 'Azul Petróleo', hex: '#223B49' },
];

const LEG_OPTIONS = [
  'Nogal Americano Torneado',
  'Roble Natural Cepillado',
  'Acero Negro Mate',
  'Zócalo Bronce Antiguo',
];

export const CustomOrderSection: React.FC = () => {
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
      'Hola *Royal Design Chile*, deseo cotizar un *Sillón a la Medida*:',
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
      lines.push(`• *Comuna / Ciudad de despacho:* ${comuna.trim()}`);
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
    <section id="a-la-medida" className="custom-section">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">
            <Ruler size={14} />
            Atelier a la Medida · Atención Directa
          </span>
          <h2 className="section-title">¿Necesitas un sillón con medidas exactas?</h2>
          <p className="section-subtitle">
            Adaptamos largo, profundidad, firmeza del asiento, orientación del brazo y tapicería a
            los planos de tu departamento o casa. Configura tu requerimiento y envíalo directo por
            WhatsApp a nuestros maestros tapiceros.
          </p>
        </div>

        <div className="custom-grid">
          <div className="atelier-card">
            <img
              src="./images/atelier-tapiceria.jpg"
              alt="Muestrario de telas europeas y maderas nobles en el taller Royal Design Chile"
            />
            <div className="atelier-card__body">
              <div>
                <span className="eyebrow">Protocolo Atelier</span>
                <h3
                  style={{
                    margin: '6px 0 8px',
                    fontFamily: 'var(--font-serif)',
                    fontSize: '26px',
                    color: '#FFFFFF',
                  }}
                >
                  Acompañamiento técnico sin costo
                </h3>
                <p style={{ margin: 0, fontSize: '13px', color: '#C7BFB3' }}>
                  Revisamos accesos de ascensor y escaleras, enviamos muestras físicas de telas en
                  Santiago o por courier a regiones, y emitimos presupuesto formal en menos de 2
                  horas hábiles.
                </p>
              </div>

              <ul className="atelier-list">
                <li>
                  <Check size={16} color="#DFC08F" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    Medidas milimétricas desde 140 cm hasta 420 cm en módulos transportables.
                  </span>
                </li>
                <li>
                  <Check size={16} color="#DFC08F" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    Elección de firmeza de espuma (Soft, Equilibrada HR-35 o Firme arquitectónica).
                  </span>
                </li>
                <li>
                  <Check size={16} color="#DFC08F" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    Pago flexible en 2 cuotas (50% inicio de taller / 50% contra entrega) vía
                    Webpay, Mercado Pago o Transferencia.
                  </span>
                </li>
              </ul>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: '14px',
                  borderTop: '1px solid #34312C',
                  fontSize: '12px',
                  color: '#D7CFC3',
                }}
              >
                Atención directa WhatsApp: <strong>{STORE_CONFIG.whatsappDisplay}</strong> ·{' '}
                {STORE_CONFIG.showroomAddress}
              </div>
            </div>
          </div>

          <div className="configurator-card">
            <h3
              style={{
                margin: '0 0 4px',
                fontFamily: 'var(--font-serif)',
                fontSize: '26px',
              }}
            >
              Configurador a la Medida
            </h3>
            <p style={{ margin: '0 0 18px', fontSize: '13px', color: 'var(--ink-muted)' }}>
              Completa las especificaciones y presiona <strong>Cotizar por WhatsApp</strong> para
              abrir la conversación con tu ficha lista.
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
                  placeholder="Ej: 280"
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
                  placeholder="Ej: 95"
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
                      Chaise / Brazo Derecho (mirando el sillón de frente)
                    </option>
                    <option value="Brazo Izquierdo (mirando de frente)">
                      Chaise / Brazo Izquierdo (mirando el sillón de frente)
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
                    <option key={c.name} value={c.name}>
                      {c.name}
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
                  placeholder="Ej: Las Condes / Viña del Mar"
                />
              </div>

              <div className="form-field form-field--full">
                <label className="form-label" htmlFor="custom-notes">
                  Detalles adicionales (ascensor, altura respaldo, funda lavable, etc.)
                </label>
                <textarea
                  id="custom-notes"
                  rows={2}
                  className="form-textarea"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej: Necesito módulos separados para subir por ascensor de 190 cm."
                />
              </div>
            </div>

            <div className="wa-preview-box" aria-live="polite">
              <strong>Vista previa del mensaje a WhatsApp</strong>
              {whatsappMessage}
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                marginTop: '16px',
              }}
            >
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
                style={{ flex: 1 }}
              >
                <MessageCircle size={18} />
                Cotizar por WhatsApp Ahora
              </a>
              <button type="button" className="btn btn-outline" onClick={handleCopy}>
                <Copy size={16} />
                {copied ? 'Copiado' : 'Copiar Ficha'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
