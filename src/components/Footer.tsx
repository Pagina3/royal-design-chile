import React from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppUrl, STORE_CONFIG } from '../config/store';

export const Footer: React.FC = () => {
  const waUrl = buildWhatsAppUrl(
    'Hola Royal Design Chile, deseo información sobre sus sillones y showroom.'
  );

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '26px',
                color: '#FFFFFF',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              Royal Design Chile
            </div>
            <p style={{ fontSize: '13px', color: '#B8B0A4', margin: '10px 0 16px' }}>
              Alta tapicería contemporánea y fabricación de sillones a la medida en Santiago de
              Chile. Diseño sobrio, materiales nobles y respaldo garantizado.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={15} color="#DFC08F" />
                {STORE_CONFIG.showroomAddress}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={15} color="#DFC08F" />
                {STORE_CONFIG.whatsappDisplay}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={15} color="#DFC08F" />
                {STORE_CONFIG.email}
              </span>
            </div>
          </div>

          <div>
            <h4>Colecciones</h4>
            <ul>
              <li>
                <a href="#catalogo">Sofás 3 Cuerpos</a>
              </li>
              <li>
                <a href="#catalogo">Seccionales en L y U</a>
              </li>
              <li>
                <a href="#catalogo">Poltronas de Autor</a>
              </li>
              <li>
                <a href="#catalogo">Chaise Longue</a>
              </li>
              <li>
                <a href="#a-la-medida">Fabricación a la Medida</a>
              </li>
            </ul>
          </div>

          <div>
            <h4>Respaldo y Despacho</h4>
            <ul>
              <li>
                <a href="#taller">Garantía Estructural 5 Años</a>
              </li>
              <li>
                <a href="#medios-de-pago">Transbank Webpay Plus</a>
              </li>
              <li>
                <a href="#medios-de-pago">Mercado Pago / Mercado Libre</a>
              </li>
              <li>
                <a href="#medios-de-pago">Khipu y Transferencia (-5%)</a>
              </li>
              <li>
                <span>Boleta y Factura Electrónica SII</span>
              </li>
            </ul>
          </div>

          <div>
            <h4>Showroom Vitacura</h4>
            <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#B8B0A4' }}>
              {STORE_CONFIG.showroomHours}
              <br />
              Atención personalizada previa cita o visita directa.
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-sm"
            >
              <MessageCircle size={15} />
              Agendar / Cotizar por WhatsApp
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Royal Design Chile SpA · Todos los derechos reservados.
          </span>
          <span>
            Pagos procesados en CLP vía Transbank Webpay Plus · Mercado Pago · Khipu ·
            Transferencia
          </span>
        </div>
      </div>
    </footer>
  );
};
