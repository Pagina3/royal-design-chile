export const STORE_CONFIG = {
  brandName: 'Royal Design Chile',
  tagline: 'Alta Tapicería & Sillones a la Medida',
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER as string) || '56987654321',
  whatsappDisplay: '+56 9 8765 4321',
  email: 'contacto@royaldesignchile.cl',
  showroomAddress: 'Av. Alonso de Córdova 3890, Vitacura, Santiago',
  showroomHours: 'Lunes a Sábado · 10:00 a 19:30 hrs',
  freeRmShippingThreshold: 1000000,
};

export const CHILE_REGIONS: { name: string; shippingClp: number }[] = [
  { name: 'Región Metropolitana', shippingClp: 29990 },
  { name: 'Valparaíso', shippingClp: 49990 },
  { name: "O'Higgins", shippingClp: 49990 },
  { name: 'Coquimbo', shippingClp: 59990 },
  { name: 'Maule', shippingClp: 59990 },
  { name: 'Ñuble', shippingClp: 64990 },
  { name: 'Biobío', shippingClp: 69990 },
  { name: 'La Araucanía', shippingClp: 69990 },
  { name: 'Atacama', shippingClp: 69990 },
  { name: 'Los Ríos', shippingClp: 74990 },
  { name: 'Los Lagos', shippingClp: 79990 },
  { name: 'Antofagasta', shippingClp: 79990 },
  { name: 'Tarapacá', shippingClp: 84990 },
  { name: 'Arica y Parinacota', shippingClp: 89990 },
  { name: 'Aysén', shippingClp: 89990 },
  { name: 'Magallanes', shippingClp: 89990 },
];

export function formatCLP(amount: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function calculateShippingEstimate(regionName: string, subtotal: number): number {
  if (
    regionName === 'Región Metropolitana' &&
    subtotal >= STORE_CONFIG.freeRmShippingThreshold
  ) {
    return 0;
  }
  const found = CHILE_REGIONS.find((r) => r.name === regionName);
  return found ? found.shippingClp : 69990;
}

export function buildWhatsAppUrl(message: string): string {
  const cleanNumber = STORE_CONFIG.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function formatRutInput(raw: string): string {
  const clean = raw.replace(/[^0-9kK]/g, '').toUpperCase();
  if (clean.length <= 1) return clean;
  const body = clean.slice(0, -1);
  const dv = clean.slice(-1);
  const formattedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formattedBody}-${dv}`;
}

export function validateRut(rut: string): boolean {
  const clean = rut.replace(/[^0-9kK]/g, '').toUpperCase();
  if (clean.length < 8 || clean.length > 9) return false;
  const body = clean.slice(0, -1);
  const dv = clean.slice(-1);
  let sum = 0;
  let multiplier = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const mod = 11 - (sum % 11);
  const expectedDv = mod === 11 ? '0' : mod === 10 ? 'K' : String(mod);
  return dv === expectedDv;
}
