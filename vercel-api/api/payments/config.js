import { jsonResponse, optionsResponse } from '../../lib/cors.js';
import { getMercadoPagoConfig } from '../../lib/mercadopago.js';
import {
  FREE_COQUIMBO_SHIPPING_THRESHOLD,
  SHIPPING_RATES_CLP,
  TRANSFER_DISCOUNT_RATE,
} from '../../lib/orders.js';

export function OPTIONS(request) {
  return optionsResponse(request);
}

export function GET(request) {
  const mp = getMercadoPagoConfig();
  return jsonResponse(request, {
    ok: true,
    currency: 'CLP',
    shippingRates: SHIPPING_RATES_CLP,
    freeRmShippingThreshold: FREE_COQUIMBO_SHIPPING_THRESHOLD,
    transferDiscountRate: TRANSFER_DISCOUNT_RATE,
    gateways: {
      mercadopago: {
        label: 'Mercado Pago / Mercado Libre',
        mpConfigured: mp.hasCredentials,
        mode: mp.mode,
        supportsInstallments: true,
      },
    },
  });
}
