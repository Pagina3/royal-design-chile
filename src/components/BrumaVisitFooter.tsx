import React from 'react';
import { Building2, CreditCard, Landmark, ShieldCheck } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';

export const BrumaVisitFooter: React.FC = () => {
  return (
    <>
      <section className="visit" id="visitanos" data-reveal>
        <p className="section-kicker">— VITACURA · SANTIAGO DE CHILE</p>
        <h2>
          Un diseño.
          <br />
          <em>Para toda la vida.</em>
        </h2>
        <p className="visit-sub">
          {STORE_CONFIG.showroomAddress} · {STORE_CONFIG.showroomHours}. Emitimos Boleta o Factura
          Electrónica SII con despacho guante blanco en Santiago y envío asegurado a todo Chile.
        </p>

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
        <i>royal design</i>
        <span>ALTA TAPICERÍA CHILE · WEBPAY · MERCADO LIBRE · WHATSAPP</span>
        <a href="#proceso">VOLVER ARRIBA ↑</a>
      </footer>
    </>
  );
};
