export interface StoreBranch {
  id: string;
  name: string;
  city: string;
  address?: string;
  mapsUrl?: string;
  hours: string;
  note: string;
}

export const STORE_CONFIG = {
  brandName: 'Maestri Vodnizza',
  tagline: 'Alta Tapicería & Sillones a la Medida',
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER as string) || '56964487232',
  whatsappDisplay: '+56 9 6448 7232',
  whatsappSecondaryNumber: '56997902291',
  whatsappSecondaryDisplay: '+56 9 9790 2291',
  email: 'contacto@maestrivodnizza.cl',
  showroomAddress: 'Av. Arauco 53, La Serena · Sucursal Coquimbo',
  mapsUrl:
    'https://www.google.com/maps/place/Av.+Arauco+53,+1700000+La+Serena,+Coquimbo/@-29.9245784,-71.1992284,17z/data=!3m1!4b1!4m6!3m5!1s0x9691cbd6ecc8e3e7:0xe83e9e67c7ab5938!8m2!3d-29.9245784!4d-71.1992284!16s%2Fg%2F11r0zz3wjm?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D',
  mapsEmbedUrl: 'https://www.google.com/maps?q=-29.9245784,-71.1992284&z=16&output=embed',
  showroomHours: 'Lunes a Sábado · 10:00 a 19:30 hrs',
  freeRmShippingThreshold: 1000000,
  freeLocalShippingThreshold: 1000000,
  branches: [
    {
      id: 'la-serena',
      name: 'Tienda Física La Serena',
      city: 'La Serena · Región de Coquimbo',
      address: 'Av. Arauco 53, 1700000 La Serena, Coquimbo',
      mapsUrl:
        'https://www.google.com/maps/place/Av.+Arauco+53,+1700000+La+Serena,+Coquimbo/@-29.9245784,-71.1992284,17z/data=!3m1!4b1!4m6!3m5!1s0x9691cbd6ecc8e3e7:0xe83e9e67c7ab5938!8m2!3d-29.9245784!4d-71.1992284!16s%2Fg%2F11r0zz3wjm?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D',
      hours: 'Lunes a Sábado · 10:00 a 19:30 hrs',
      note: 'Showroom principal, muestrario de telas europeas y asesoría para proyectos a la medida.',
    },
    {
      id: 'coquimbo',
      name: 'Sucursal Coquimbo',
      city: 'Coquimbo · Región de Coquimbo',
      hours: 'Lunes a Sábado · 10:00 a 19:30 hrs',
      note: 'Exhibición permanente de sofás, seccionales, poltronas y coordinación de despacho regional.',
    },
  ] as StoreBranch[],
};

export const CHILE_REGIONS: { name: string; shippingClp: number }[] = [
  { name: 'Coquimbo', shippingClp: 19990 },
  { name: 'Región Metropolitana', shippingClp: 39990 },
  { name: 'Valparaíso', shippingClp: 44990 },
  { name: 'Atacama', shippingClp: 49990 },
  { name: "O'Higgins", shippingClp: 54990 },
  { name: 'Maule', shippingClp: 59990 },
  { name: 'Ñuble', shippingClp: 64990 },
  { name: 'Biobío', shippingClp: 69990 },
  { name: 'La Araucanía', shippingClp: 74990 },
  { name: 'Antofagasta', shippingClp: 69990 },
  { name: 'Los Ríos', shippingClp: 79990 },
  { name: 'Los Lagos', shippingClp: 79990 },
  { name: 'Tarapacá', shippingClp: 79990 },
  { name: 'Arica y Parinacota', shippingClp: 84990 },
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
    regionName === 'Coquimbo' &&
    subtotal >= STORE_CONFIG.freeLocalShippingThreshold
  ) {
    return 0;
  }
  const found = CHILE_REGIONS.find((r) => r.name === regionName);
  return found ? found.shippingClp : 59990;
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
