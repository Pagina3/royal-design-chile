import React from 'react';
import {
  Building2,
  CreditCard,
  ExternalLink,
  Landmark,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { buildWhatsAppUrl, STORE_CONFIG } from '../config/store';

export const BrumaVisitFooter: React.FC = () => {
  return (
    <>
      <section className="visit" id="visitanos" data-reveal>
        <p className="section-kicker">— TIENDA FÍSICA AV. ARAUCO 53 · LA SERENA &amp; COQUIMBO</p>
        <h2>
          Visítanos en
          <br />
          <em>La Serena y Coquimbo.</em>
        </h2>
        <p className="visit-sub">
          Showroom principal en <strong style={{ color: 'var(--cream)' }}>Av. Arauco 53, La Serena</strong>{' '}
          ({STORE_CONFIG.showroomHours}). Atención personalizada, muestrario de telas europeas y
          despacho garantizado a todo Chile.
        </p>

        <div className="branches-grid">
          {STORE_CONFIG.branches.map((branch) => (
            <div key={branch.id} className="branch-card">
              <span className="branch-card__badge">
                <MapPin size={12} />
                {branch.city}
              </span>
              <h3>{branch.name}</h3>
              {branch.address && (
                <div className="branch-card__address">
                  <span>{branch.address}</span>
                  {branch.mapsUrl && (
                    <a
                      href={branch.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="branch-card__maps"
                    >
                      Ver en Google Maps
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              )}
              <p>{branch.note}</p>
              <div className="branch-card__meta">
                <span>{branch.hours}</span>
                <a
                  href={buildWhatsAppUrl(
                    `Hola Maestri Vodnizza, quiero agendar visita o consultar por un sillón en *${branch.name}*.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="branch-card__wa"
                >
                  <MessageCircle size={13} />
                  Ventas {STORE_CONFIG.whatsappDisplay}
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="map-embed-wrap">
          <div className="map-embed-header">
            <span>
              <MapPin size={14} color="#c8a270" />
              Av. Arauco 53, 1700000 La Serena, Región de Coquimbo
            </span>
            <a
              href={STORE_CONFIG.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir en Google Maps ↗
            </a>
          </div>
          <iframe
            title="Ubicación Maestri Vodnizza - Av. Arauco 53, La Serena"
            src={STORE_CONFIG.mapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        <div className="payment-pills-row">
          <span className="payment-trust-pill">
            <CreditCard size={14} color="#c8a270" />
            Transbank Webpay Plus · 12 Cuotas
          </span>
          <span className="payment-trust-pill">
            <ShieldCheck size={14} color="#c8a270" />
            Mercado Pago / Mercado Libre
          </span>
          <span className="payment-trust-pill">
            <Building2 size={14} color="#c8a270" />
            Khipu Bancos Chile
          </span>
          <span className="payment-trust-pill">
            <Landmark size={14} color="#c8a270" />
            Transferencia Bancaria · 5% Dcto.
          </span>
        </div>

        <a href="#proceso" className="outline">
          VOLVER AL PROCESO ↑
        </a>
      </section>

      <footer className="bruma-footer">
        <i>maestri vodnizza</i>
        <span>
          AV. ARAUCO 53, LA SERENA &amp; COQUIMBO · VENTAS {STORE_CONFIG.whatsappDisplay} · WEBPAY · MERCADO LIBRE
        </span>
        <a href="#proceso">VOLVER ARRIBA ↑</a>
      </footer>
    </>
  );
};
