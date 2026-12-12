# Royal Design Chile

Tienda online de alta tapicería, sofás, seccionales y poltronas de autor en Chile, con carrito de compras multi-pasarela (**Transbank Webpay Plus**, **Mercado Pago / Mercado Libre**, **Khipu** y **Transferencia Bancaria con 5% de descuento**) y un configurador interactivo de **Sillones a la Medida con redirección directa a WhatsApp**.

## Requisitos y Ejecución Local

1. Instalar dependencias:
   ```bash
   npm.cmd install
   ```
2. Copiar `.env.example` a `.env` (ya incluido por defecto en modo `sandbox_sim` para probar todo sin credenciales).
3. Levantar frontend + servidor de pagos en paralelo:
   ```bash
   npm.cmd run dev
   ```
   - Frontend Vite: `http://localhost:5173`
   - API de Pagos Express: `http://localhost:3001`
4. O compilar y servir todo desde un único servidor:
   ```bash
   npm.cmd run build
   npm.cmd run start
   ```
   Luego abrir `http://localhost:3001`.

## Configurar WhatsApp Comercial

Edita `.env` (o `src/config/store.ts`) con el número comercial real de la tienda en formato internacional sin `+`:
```env
VITE_WHATSAPP_NUMBER=56987654321
```

## Pasar Pasarelas a Producción (Chile)

### 1. Transbank Webpay Plus (REST API v1.2)
El archivo `server/payments/transbank.js` implementa `POST /rswebpaytransaction/api/webpay/v1.2/transactions` y `PUT /rswebpaytransaction/api/webpay/v1.2/transactions/{token}`.
- Para pruebas reales en el portal de integración Transbank:
  ```env
  TRANSBANK_MODE=integration_live
  TRANSBANK_ENV=integration
  ```
- Para producción con tus credenciales de comercio:
  ```env
  TRANSBANK_MODE=live
  TRANSBANK_ENV=production
  TRANSBANK_COMMERCE_CODE=TU_CODIGO_COMERCIO
  TRANSBANK_API_KEY=TU_API_KEY_SECRET
  ```

### 2. Mercado Pago / Mercado Libre (Checkout Pro)
El archivo `server/payments/mercadopago.js` crea preferencias reales en `https://api.mercadopago.com/checkout/preferences` en moneda `CLP`:
```env
MP_ACCESS_TOKEN=APP_USR-tu-access-token-productivo
```

### 3. Khipu y Transferencia Directa
- Para Khipu productivo, configura `KHIPU_RECEIVER_ID` y `KHIPU_SECRET` en `.env`.
- Los datos de la cuenta corriente para Transferencia Directa (-5% dcto.) se editan en `server/payments/transfer.js`.
