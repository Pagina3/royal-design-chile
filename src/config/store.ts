export interface StoreBranch {
  id: string;
  roleLabel?: string;
  name: string;
  city: string;
  address?: string;
  mapsUrl?: string;
  mapsEmbedUrl?: string;
  mapPillLabel?: string;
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
  showroomAddress: 'Av. Arauco 53, La Serena, Región de Coquimbo',
  factoryAddress: 'El Trebal 1, La Ligua, Región de Valparaíso',
  mapsUrl:
    'https://www.google.com/maps/place/Av.+Arauco+53,+1700000+La+Serena,+Coquimbo/@-29.9245784,-71.1992284,17z/data=!3m1!4b1!4m6!3m5!1s0x9691cbd6ecc8e3e7:0xe83e9e67c7ab5938!8m2!3d-29.9245784!4d-71.1992284!16s%2Fg%2F11r0zz3wjm?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D',
  mapsEmbedUrl: 'https://www.google.com/maps?q=-29.9245784,-71.1992284&z=16&output=embed',
  factoryMapsUrl: 'https://maps.app.goo.gl/RJmJbghSJNUJVYiM8?g_st=aw',
  factoryMapsEmbedUrl: 'https://www.google.com/maps?q=-32.2743371,-71.353704&z=16&output=embed',
  showroomHours: 'Lunes a Sábado · 10:00 a 19:30 hrs',
  freeRmShippingThreshold: 0,
  freeLocalShippingThreshold: 0,
  branches: [
    {
      id: 'la-serena',
      roleLabel: 'TIENDA FÍSICA',
      name: 'Maestri Vodnizza La Serena',
      city: 'Tienda Física · La Serena, Coquimbo',
      address: 'Av. Arauco 53, 1700000 La Serena, Región de Coquimbo',
      mapsUrl:
        'https://www.google.com/maps/place/Av.+Arauco+53,+1700000+La+Serena,+Coquimbo/@-29.9245784,-71.1992284,17z/data=!3m1!4b1!4m6!3m5!1s0x9691cbd6ecc8e3e7:0xe83e9e67c7ab5938!8m2!3d-29.9245784!4d-71.1992284!16s%2Fg%2F11r0zz3wjm?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D',
      mapsEmbedUrl: 'https://www.google.com/maps?q=-29.9245784,-71.1992284&z=16&output=embed',
      mapPillLabel: 'Av. Arauco 53, La Serena ↗',
      hours: 'Lunes a Sábado · 10:00 a 19:30 hrs',
      note: 'Tienda física y showroom: exhibición de sillones, comedores, respaldos, muestrario de telas europeas y asesoría a la medida.',
    },
    {
      id: 'fabrica-la-ligua',
      roleLabel: 'FÁBRICA PROPIA',
      name: 'Fábrica Maestri Vodnizza',
      city: 'Fábrica y Taller · La Ligua, Valparaíso',
      address: 'El Trebal 1, La Ligua, Región de Valparaíso',
      mapsUrl: 'https://maps.app.goo.gl/RJmJbghSJNUJVYiM8?g_st=aw',
      mapsEmbedUrl: 'https://www.google.com/maps?q=-32.2743371,-71.353704&z=16&output=embed',
      mapPillLabel: 'Fábrica · El Trebal 1, La Ligua ↗',
      hours: 'Lunes a Sábado · Visitas coordinadas por WhatsApp',
      note: 'Fábrica propia de carpintería en madera seca en cámara, alta tapicería artesanal y fabricación a la medida con despacho gratis.',
    },
  ] as StoreBranch[],
};

export const CHILE_REGIONS: { name: string; shippingClp: number }[] = [
  { name: 'Coquimbo', shippingClp: 0 },
  { name: 'Región Metropolitana', shippingClp: 0 },
  { name: 'Valparaíso', shippingClp: 0 },
  { name: 'Atacama', shippingClp: 0 },
  { name: "O'Higgins", shippingClp: 0 },
  { name: 'Maule', shippingClp: 0 },
  { name: 'Ñuble', shippingClp: 0 },
  { name: 'Biobío', shippingClp: 0 },
  { name: 'La Araucanía', shippingClp: 0 },
  { name: 'Antofagasta', shippingClp: 0 },
  { name: 'Los Ríos', shippingClp: 0 },
  { name: 'Los Lagos', shippingClp: 0 },
  { name: 'Tarapacá', shippingClp: 0 },
  { name: 'Arica y Parinacota', shippingClp: 0 },
  { name: 'Aysén', shippingClp: 0 },
  { name: 'Magallanes', shippingClp: 0 },
];

export function formatCLP(amount: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function calculateShippingEstimate(_regionName: string, _subtotal: number): number {
  return 0;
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
