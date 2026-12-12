import React from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../config/store';

export const WhatsAppFloatingButton: React.FC = () => {
  const url = buildWhatsAppUrl(
    'Hola Royal Design Chile, quiero cotizar un sillón a la medida o recibir asesoría sobre un modelo del catálogo.'
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-floating"
      aria-label="Cotizar sillón a la medida por WhatsApp"
    >
      <MessageCircle size={20} />
      <span>Sillón a la Medida · WhatsApp</span>
    </a>
  );
};
