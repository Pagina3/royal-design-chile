import React from 'react';
import { Building2, CreditCard, Landmark, ShieldCheck } from 'lucide-react';

export const PaymentMethodsSection: React.FC = () => {
  return (
    <section id="medios-de-pago" className="payments-band">
      <div className="container">
        <div className="section-header section-header--center">
          <span className="eyebrow">Pasarelas Certificadas en Chile</span>
          <h2 className="section-title">Compra protegida y financiamiento flexible</h2>
          <p className="section-subtitle">
            Emitimos Boleta o Factura Electrónica SII en cada pedido. Elige tu medio de pago
            preferido directamente desde nuestro carrito de compras.
          </p>
        </div>

        <div className="gateways-grid">
          <div className="gateway-card">
            <div className="gateway-badge" style={{ color: '#58197D' }}>
              <CreditCard size={20} />
              Transbank Webpay Plus
            </div>
            <span className="gateway-pill">Hasta 12 cuotas sin interés</span>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink-muted)' }}>
              Paga con tarjetas de Crédito (Visa, Mastercard, Amex, Diners) o Débito Redcompra
              bajo protocolo cifrado Webpay Plus REST.
            </p>
          </div>

          <div className="gateway-card">
            <div className="gateway-badge" style={{ color: '#0077C8' }}>
              <ShieldCheck size={20} />
              Mercado Pago / Mercado Libre
            </div>
            <span className="gateway-pill">Compra Protegida</span>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink-muted)' }}>
              Usa tu saldo de Mercado Pago, tarjetas guardadas en Mercado Libre o cuotas sin
              interés con acreditación instantánea en pesos chilenos.
            </p>
          </div>

          <div className="gateway-card">
            <div className="gateway-badge" style={{ color: '#39287A' }}>
              <Building2 size={20} />
              Khipu Bancos Chile
            </div>
            <span className="gateway-pill">Validación Automática</span>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink-muted)' }}>
              Transferencia simplificada y verificada al instante con Banco de Chile, Santander,
              BancoEstado, BCI, Itaú y Scotiabank.
            </p>
          </div>

          <div className="gateway-card">
            <div className="gateway-badge" style={{ color: 'var(--gold-dark)' }}>
              <Landmark size={20} />
              Transferencia Directa
            </div>
            <span className="gateway-pill">5% Descuento Inmediato</span>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink-muted)' }}>
              Obtén un 5% de descuento automático sobre el valor de tus sillones pagando por
              transferencia electrónica a nuestra cuenta empresa.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
