# Maestri Vodnizza

Tienda online de alta tapicería, sofás, seccionales y poltronas de autor en Chile (**Av. Arauco 53, La Serena** y sucursal en **Coquimbo**), con vista 3D 360°, carrito de compras multi-pasarela (**Transbank Webpay Plus**, **Mercado Pago / Mercado Libre**, **Khipu** y **Transferencia Bancaria con 5% de descuento**) y configurador de **Sillones a la Medida con redirección directa a WhatsApp Ventas (+56 9 6448 7232)**.

## Requisitos y Ejecución Local

1. Instalar dependencias:
   ```bash
   npm.cmd install
   ```
2. Copiar `.env.example` a `.env` (incluido en modo `sandbox_sim` para probar sin credenciales).
3. Levantar frontend + servidor de pagos:
   ```bash
   npm.cmd run dev
   ```
   - Frontend Vite: `http://localhost:5173`
   - API de Pagos Express: `http://localhost:3001`
4. Compilar y servir todo desde un único servidor:
   ```bash
   npm.cmd run build
   npm.cmd run start
   ```

## WhatsApp Ventas

Configurado por defecto en `.env` y `src/config/store.ts`:
```env
VITE_WHATSAPP_NUMBER=56964487232
```

## Sucursales
- **Tienda Física La Serena** — Av. Arauco 53, La Serena, Región de Coquimbo (`Lunes a Sábado · 10:00 a 19:30 hrs`)
- **Sucursal Coquimbo** — Región de Coquimbo (`Lunes a Sábado · 10:00 a 19:30 hrs`)

## Pasar Pasarelas a Producción (Chile)
Configura las credenciales reales en `.env`:
- **Transbank Webpay Plus**: `TRANSBANK_MODE=live`, `TRANSBANK_ENV=production`, `TRANSBANK_COMMERCE_CODE`, `TRANSBANK_API_KEY`.
- **Mercado Pago / Mercado Libre**: `MP_ACCESS_TOKEN`.
- **Khipu**: `KHIPU_RECEIVER_ID`, `KHIPU_SECRET`.
- **Transferencia Directa (-5% dcto.)**: edita la cuenta en `server/payments/transfer.js`.
