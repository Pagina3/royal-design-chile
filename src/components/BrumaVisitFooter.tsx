import React from 'react';
import { Building2, CreditCard, Landmark, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { buildWhatsAppUrl, STORE_CONFIG } from '../config/store';

export const BrumaVisitFooter: React.FC = () => {
  return (
    <>
      <section className="visit" id="visitanos" data-reveal>
        <p className="section-kicker">— 2 SUCURSALES · LA SERENA &amp; COQUIMBO</p>
        <h2>
          Visítanos en
          <br />
          <em>La Serena y Coquimbo.</em>
        </h2>
        <p className="visit-sub">
          {STORE_CONFIG.showroomHours}. Atención personalizada en nuestras dos sucursales de la
          Región de Coquimbo, emisión de Boleta o Factura Electrónica SII y despacho garantizado a
          todo Chile.
        </p>

        <div className="branches-grid">
          {STORE_CONFIG.branches.map((branch) => (
            <div key={branch.id} className="branch-card">
              <span className="branch-card__badge">
                <MapPin size={12} />
                {branch.city}
              </span>
              <h3>{branch.name}</h3>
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
                  WhatsApp {STORE_CONFIG.whatsappDisplay}
                </a>
              </div>
            </div>
          ))}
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
          LA SERENA &amp; COQUIMBO · WEBPAY · MERCADO LIBRE · WHATSAPP {STORE_CONFIG.whatsappDisplay}
        </span>
        <a href="#proceso">VOLVER ARRIBA ↑</a>
      </footer>
    </>
  );
};
