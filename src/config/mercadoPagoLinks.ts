/**
 * Direct Mercado Pago Payment Links (https://mpago.la/...) without a backend server.
 * Paste each product's link from your Mercado Pago Chile panel ("Cobrar -> Link de pago").
 * Any entry left blank stays hidden until configured.
 */
export const MERCADO_PAGO_LINKS: Record<string, string> = {
  // Sofás
  'chester-premium': '', // $449.990 · Estándar 200 × 85 cm
  'chester-premium:xl': '', // $539.990 · Extendido 230 × 88 cm
  'chester-colores': '', // $789.990 · Estándar 200 × 85 cm
  'chester-seccional': '', // $649.990 · 250 × 200 cm (Vista Derecha / Izquierda)
  'chester-tradicional': '', // $389.990 · Estándar 200 × 85 cm
  'chesterfit-estilo': '', // $449.990 · Estándar 200 × 85 cm
  'sofa-alonso': '', // $449.990 · 3 Cuerpos 200 × 85 cm
  'sofa-anis': '', // $449.990 · 3 Cuerpos 200 × 85 cm
  'sofa-adonay': '', // $379.990 · Estándar 200 × 85 cm
  'sofa-inglaterra': '', // $389.990 · Estándar 200 × 85 cm
  'sofa-velora': '', // $1.199.990 · Estándar 300 × 90 cm

  // Comedores
  'comedor-gaviota': '', // $899.990 · Madera Pino
  'comedor-gaviota:castano': '', // $1.399.990 · Madera Castaño

  // Respaldos
  'respaldo-geometrico': '', // $170.000 · Para 2 Plazas (150 × 135 cm)
  'respaldo-geometrico:king': '', // $215.000 · King (180 × 135 cm)
  'respaldo-capitone': '', // $120.000 · Para 2 Plazas (150 × 135 cm)
  'respaldo-capitone:king': '', // $160.000 · King (180 × 135 cm)
  'respaldo-princess': '', // $180.000 · Para 2 Plazas (150 × 140 cm)
  'respaldo-princess:king': '', // $225.000 · King (180 × 140 cm)
  'respaldo-acanalado': '', // $170.000 · Para 2 Plazas (150 × 135 cm)
  'respaldo-acanalado:king': '', // $215.000 · King (180 × 135 cm)

  // Banquetas
  'banqueta-baul': '', // $249.990 · Pie de Cama 140 × 45 cm
  'banqueta-baul:king': '', // $284.990 · Formato King 160 × 45 cm

  // Mesas de Centro
  'mesa-centro-ovalada': '', // $190.000 · Grande 100 × 50 cm
  'mesa-centro-redonda': '', // $140.000 · Chica Ø 50 cm
};

/**
 * Optional open-amount Mercado Pago link used when paying a multi-item cart
 * or any variant that does not yet have a dedicated fixed link.
 */
export const MERCADO_PAGO_GENERAL_LINK = '';

export function sanitizeHttpsUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('https://')) return null;
  return trimmed;
}

export function getMercadoPagoDirectLink(
  productId: string,
  sizeId?: string
): string | null {
  if (sizeId) {
    const variantUrl = sanitizeHttpsUrl(MERCADO_PAGO_LINKS[`${productId}:${sizeId}`]);
    if (variantUrl) return variantUrl;
  }
  return sanitizeHttpsUrl(MERCADO_PAGO_LINKS[productId]);
}

export function getMercadoPagoCheckoutLink(
  items: Array<{ productId: string; sizeId: string; quantity: number }>
): string | null {
  if (items.length === 1 && items[0].quantity === 1) {
    return (
      getMercadoPagoDirectLink(items[0].productId, items[0].sizeId) ||
      sanitizeHttpsUrl(MERCADO_PAGO_GENERAL_LINK)
    );
  }
  return sanitizeHttpsUrl(MERCADO_PAGO_GENERAL_LINK);
}
