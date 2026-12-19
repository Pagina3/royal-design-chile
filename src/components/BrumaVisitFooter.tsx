import React from 'react';
import {
  Clock,
  CreditCard,
  ExternalLink,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { buildWhatsAppUrl, STORE_CONFIG } from '../config/store';

export const BrumaVisitFooter: React.FC = () => {
  return (
    <>
      <section className="visit" id="visitanos" data-reveal>
        <p className="section-kicker">— TIENDA FÍSICA Y FÁBRICA PROPIA</p>
        <h2>
          Visítanos en
          <br />
          <em>Tienda y Fábrica.</em>
        </h2>
        <p className="visit-sub">
          Showroom principal en{' '}
          <strong style={{ color: 'var(--cream)' }}>Av. Arauco 53, La Serena</strong> y fábrica
          propia en <strong style={{ color: 'var(--cream)' }}>El Trebal 1, La Ligua</strong>.
          Atención personalizada, muestrario de telas europeas y despacho gratis garantizado.
        </p>

        {STORE_CONFIG.branches.map((branch) => {
          const mapsUrl = branch.mapsUrl || STORE_CONFIG.mapsUrl;
          const mapsEmbedUrl = branch.mapsEmbedUrl || STORE_CONFIG.mapsEmbedUrl;
          const pillLabel = branch.mapPillLabel || `${branch.address} ↗`;

          return (
            <div key={branch.id} className="store-location-card">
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
                      `Hola Maestri Vodnizza, quiero agendar visita o consultar por un mueble en *${branch.name}* (${branch.address}).`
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
                    href={mapsUrl}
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
                  title={`Ubicación ${branch.name} - ${branch.address}`}
                  src={mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
                <div className="store-map-vignette" aria-hidden="true" />
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="store-map-pill"
                >
                  <MapPin size={12} color="#c8a270" />
                  {pillLabel}
                </a>
              </div>
            </div>
          );
        })}

        <div className="payment-pills-row">
          <span className="payment-trust-pill">
            <ShieldCheck size={14} color="#c8a270" />
            Mercado Pago · Checkout Pro
          </span>
          <span className="payment-trust-pill">
            <CreditCard size={14} color="#c8a270" />
            Crédito en Cuotas · Débito · Saldo ML
          </span>
        </div>

        <a href="#proceso" className="outline">
          VOLVER AL PROCESO ↑
        </a>
      </section>

      <footer className="bruma-footer">
        <i>maestri vodnizza</i>
        <span>
          TIENDA LA SERENA (AV. ARAUCO 53) · FÁBRICA LA LIGUA (EL TREBAL 1) · VENTAS{' '}
          {STORE_CONFIG.whatsappDisplay} · MERCADO PAGO
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <a href="#admin" style={{ opacity: 0.55, fontSize: '11px' }}>
            ADMIN
          </a>
          <a href="#proceso">VOLVER ARRIBA ↑</a>
        </div>
      </footer>
    </>
  );
};
