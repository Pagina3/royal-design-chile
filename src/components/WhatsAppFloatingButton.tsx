import React from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, STORE_CONFIG } from '../config/store';

export const WhatsAppFloatingButton: React.FC = () => {
  const url = buildWhatsAppUrl(
    'Hola Maestri Vodnizza, quiero cotizar un sillón a la medida o consultar por su tienda física en Av. Arauco 53, La Serena.'
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-floating"
      title={`WhatsApp Ventas Maestri Vodnizza (${STORE_CONFIG.whatsappDisplay})`}
      aria-label={`Cotizar por WhatsApp Maestri Vodnizza (${STORE_CONFIG.whatsappDisplay})`}
    >
      <MessageCircle size={20} />
      <span>Sillón a la Medida · WhatsApp</span>
    </a>
  );
};
