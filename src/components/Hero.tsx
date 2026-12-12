import React from 'react';
import {
  ArrowRight,
  CreditCard,
  MessageCircle,
  Ruler,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../config/store';

export const Hero: React.FC = () => {
  const customWaUrl = buildWhatsAppUrl(
    'Hola Royal Design Chile, quiero cotizar un sillón fabricado a la medida.'
  );

  return (
    <>
      <section id="inicio" className="hero">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="eyebrow">Atelier Vitacura · Fabricación Chilena</span>
            <h1 className="hero-title">
              Sillones de arquitectura <em>pensados para durar décadas.</em>
            </h1>
            <p className="hero-desc">
              Diseñamos y tapizamos sofás, seccionales y poltronas en madera nativa seca en cámara,
              linos belgas antimanchas y cueros plena flor. Inspecciona cada modelo en{' '}
              <strong>vista 3D 360°</strong>, compra con Transbank Webpay Plus o Mercado Pago, o
              encarga tu medida exacta por WhatsApp.
            </p>

            <div className="hero-ctas">
              <a href="#catalogo" className="btn btn-primary btn-lg">
                Explorar Colección
                <ArrowRight size={17} />
              </a>
              <a href="#a-la-medida" className="btn btn-whatsapp btn-lg">
                <MessageCircle size={17} />
                Cotizar Sillón a la Medida
              </a>
              <a
                href={customWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-lg"
              >
                WhatsApp Directo
              </a>
            </div>

            <div className="hero-meta">
              <div className="hero-meta__item">
                <strong>5 Años</strong>
                <span>Garantía estructural certificada</span>
              </div>
              <div className="hero-meta__item">
                <strong>12 Cuotas</strong>
                <span>Sin interés Webpay y Mercado Pago</span>
              </div>
              <div className="hero-meta__item">
                <strong>Vista 3D 360°</strong>
                <span>Todos los modelos desde cada ángulo</span>
              </div>
            </div>
          </div>

          <div className="hero-media">
            <img
              src="./images/hero-sofa.jpg"
              alt="Seccional modular en lino belga de Royal Design Chile en living contemporáneo"
            />
            <div className="hero-media__caption">
              <div>
                <strong style={{ display: 'block', color: '#FFFFFF' }}>
                  Seccional Andes Modular · Lino Belga Arena
                </strong>
                <span style={{ color: '#D3CBC0' }}>
                  Fabricación en taller propio · Despacho a todo Chile
                </span>
              </div>
              <a href="#catalogo" className="btn btn-gold btn-sm">
                Ver Modelos
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="trust-strip">
        <div className="container trust-strip__grid">
          <div className="trust-strip__item">
            <div className="trust-strip__icon">
              <CreditCard size={18} />
            </div>
            <div>
              <strong>Transbank &amp; Mercado Pago</strong>
              <span>Débito, Crédito y Mercado Libre</span>
            </div>
          </div>
          <div className="trust-strip__item">
            <div className="trust-strip__icon">
              <Ruler size={18} />
            </div>
            <div>
              <strong>Fabricación a la Medida</strong>
              <span>Asesoría directa por WhatsApp</span>
            </div>
          </div>
          <div className="trust-strip__item">
            <div className="trust-strip__icon">
              <ShieldCheck size={18} />
            </div>
            <div>
              <strong>Telas Antimanchas Europeas</strong>
              <span>Tratamiento Easy-Clean y Pet-Friendly</span>
            </div>
          </div>
          <div className="trust-strip__item">
            <div className="trust-strip__icon">
              <Truck size={18} />
            </div>
            <div>
              <strong>Despacho Guante Blanco</strong>
              <span>Instalación en domicilio y envío a regiones</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
