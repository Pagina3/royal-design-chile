import React from 'react';
import {
  Building2,
  Clock,
  CreditCard,
  ExternalLink,
  Landmark,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { buildWhatsAppUrl, STORE_CONFIG } from '../config/store';

export const BrumaVisitFooter: React.FC = () => {
  const branch = STORE_CONFIG.branches[0];

  return (
    <>
      <section className="visit" id="visitanos" data-reveal>
        <p className="section-kicker">— TIENDA FÍSICA · LA SERENA</p>
        <h2>
          Visítanos en
          <br />
          <em>La Serena.</em>
        </h2>
        <p className="visit-sub">
          Showroom principal en{' '}
          <strong style={{ color: 'var(--cream)' }}>Av. Arauco 53, La Serena</strong>. Atención
          personalizada, muestrario de telas europeas y despacho garantizado a toda la Región de
          Coquimbo y el país.
        </p>

        <div className="store-location-card">
          <div className="store-location-info">
            <span className="branch-card__badge">
              <MapPin size={12} />
              {branch.city}
            </span>

            <h3>{branch.name}</h3>

            <div className="branch-card__address">
              <span>{branch.address}</span>
            </div>

            <p>{branch.note}</p>

            <div className="store-hours-row">
              <Clock size={14} color="#c8a270" />
              <span>{branch.hours}</span>
            </div>

            <div className="store-location-actions">
              <a
                href={buildWhatsAppUrl(
                  `Hola Maestri Vodnizza, quiero agendar visita o consultar por un sillón en *${branch.name}* (Av. Arauco 53).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-wa-primary"
                style={{ flex: 1 }}
              >
                <MessageCircle size={15} />
                Ventas {STORE_CONFIG.whatsappDisplay}
              </a>
              <a
                href={STORE_CONFIG.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="store-maps-btn"
              >
                Google Maps
                <ExternalLink size={13} />
              </a>
            </div>
          </div>

          <div className="store-map-frame">
            <iframe
              title="Ubicación Maestri Vodnizza - Av. Arauco 53, La Serena"
              src={STORE_CONFIG.mapsEmbedUrl}
              loading="eager"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <div className="store-map-vignette" aria-hidden="true" />
            <a
              href={STORE_CONFIG.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="store-map-pill"
            >
              <MapPin size={12} color="#c8a270" />
              Av. Arauco 53, La Serena ↗
            </a>
          </div>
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
          AV. ARAUCO 53, LA SERENA · VENTAS {STORE_CONFIG.whatsappDisplay} · WEBPAY · MERCADO LIBRE
        </span>
        <a href="#proceso">VOLVER ARRIBA ↑</a>
      </footer>
    </>
  );
};
