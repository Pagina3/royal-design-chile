import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createOrder,
  getOrderById,
  updateOrder,
  SHIPPING_RATES_CLP,
  FREE_RM_SHIPPING_THRESHOLD,
  TRANSFER_DISCOUNT_RATE,
} from './store/orders.js';
import {
  getTransbankConfig,
  createWebpayTransaction,
  commitWebpayTransaction,
} from './payments/transbank.js';
import {
  getMercadoPagoConfig,
  createMercadoPagoPreference,
  confirmMercadoPagoSimulation,
} from './payments/mercadopago.js';
import {
  getKhipuConfig,
  createKhipuPayment,
  confirmKhipuSimulation,
} from './payments/khipu.js';
import { BANK_TRANSFER_ACCOUNT } from './payments/transfer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;
const APP_BASE_URL = process.env.APP_BASE_URL || `http://localhost:${PORT}`;

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'royal-design-chile-api',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/payments/config', (_req, res) => {
  const tbk = getTransbankConfig();
  const mp = getMercadoPagoConfig();
  const khipu = getKhipuConfig();

  res.json({
    currency: 'CLP',
    shippingRates: SHIPPING_RATES_CLP,
    freeRmShippingThreshold: FREE_RM_SHIPPING_THRESHOLD,
    transferDiscountRate: TRANSFER_DISCOUNT_RATE,
    bankTransferAccount: BANK_TRANSFER_ACCOUNT,
    gateways: {
      webpay: {
        label: 'Transbank Webpay Plus',
        mode: tbk.isLiveApi ? tbk.env : 'sandbox_sim',
        supportsInstallments: true,
      },
      mercadopago: {
        label: 'Mercado Pago / Mercado Libre',
        mode: mp.mode,
        supportsInstallments: true,
      },
      khipu: {
        label: 'Khipu Transferencia Automática',
        mode: khipu.mode,
        banks: khipu.banks,
      },
      transfer: {
        label: 'Transferencia Bancaria Directa',
        mode: 'active',
        discountPercent: 5,
      },
    },
  });
});

// 1. Transbank Webpay Plus
app.post('/api/payments/webpay/create', async (req, res) => {
  try {
    const { customer, items } = req.body;
    const order = createOrder({
      customer,
      items,
      paymentMethod: 'webpay',
    });

    const returnUrl = `${APP_BASE_URL}/api/payments/webpay/return?orderId=${encodeURIComponent(
      order.orderId
    )}`;

    const tx = await createWebpayTransaction({ order, returnUrl });

    updateOrder(order.orderId, (current) => ({
      paymentDetails: {
        ...current.paymentDetails,
        token: tx.token,
        buyOrder: tx.buyOrder,
        mode: tx.mode,
      },
    }));

    res.json({
      ok: true,
      orderId: order.orderId,
      amounts: order.amounts,
      ...tx,
    });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post('/api/payments/webpay/commit', async (req, res) => {
  try {
    const { orderId, token, simulation } = req.body;
    const existing = getOrderById(orderId);
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Orden no encontrada.' });
    }

    const result = await commitWebpayTransaction({
      token: token || existing.paymentDetails?.token,
      simulation,
    });

    const updated = updateOrder(orderId, (current) => ({
      status: result.approved ? 'PAGADO' : 'RECHAZADO',
      paymentDetails: {
        ...current.paymentDetails,
        authorizationCode: result.authorizationCode,
        paymentTypeCode: result.paymentTypeCode,
        paymentTypeLabel: result.paymentTypeLabel,
        installmentsNumber: result.installmentsNumber,
        cardLast4: result.cardLast4,
        transactionDate: result.transactionDate,
        vci: result.vci,
      },
    }));

    res.json({
      ok: result.approved,
      order: updated,
      result,
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.all('/api/payments/webpay/return', async (req, res) => {
  const token = req.body?.token_ws || req.query?.token_ws;
  const orderId = req.query?.orderId || '';
  if (!token || !orderId) {
    return res.redirect(`/?webpay_status=aborted&orderId=${encodeURIComponent(orderId)}`);
  }

  try {
    const result = await commitWebpayTransaction({ token });
    updateOrder(orderId, (current) => ({
      status: result.approved ? 'PAGADO' : 'RECHAZADO',
      paymentDetails: {
        ...current.paymentDetails,
        authorizationCode: result.authorizationCode,
        installmentsNumber: result.installmentsNumber,
        cardLast4: result.cardLast4,
        transactionDate: result.transactionDate,
      },
    }));
    const statusParam = result.approved ? 'approved' : 'rejected';
    return res.redirect(
      `/?webpay_status=${statusParam}&orderId=${encodeURIComponent(orderId)}`
    );
  } catch {
    return res.redirect(`/?webpay_status=error&orderId=${encodeURIComponent(orderId)}`);
  }
});

// 2. Mercado Pago / Mercado Libre
app.post('/api/payments/mercadopago/create', async (req, res) => {
  try {
    const { customer, items } = req.body;
    const order = createOrder({
      customer,
      items,
      paymentMethod: 'mercadopago',
    });

    const pref = await createMercadoPagoPreference({
      order,
      baseUrl: APP_BASE_URL,
    });

    updateOrder(order.orderId, (current) => ({
      paymentDetails: {
        ...current.paymentDetails,
        preferenceId: pref.preferenceId,
        mode: pref.mode,
      },
    }));

    res.json({
      ok: true,
      orderId: order.orderId,
      amounts: order.amounts,
      ...pref,
    });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post('/api/payments/mercadopago/confirm', (req, res) => {
  const { orderId, simulation } = req.body;
  const existing = getOrderById(orderId);
  if (!existing) {
    return res.status(404).json({ ok: false, error: 'Orden no encontrada.' });
  }

  const result = confirmMercadoPagoSimulation({ simulation });
  const updated = updateOrder(orderId, (current) => ({
    status: result.approved ? 'PAGADO' : 'RECHAZADO',
    paymentDetails: {
      ...current.paymentDetails,
      mpPaymentId: result.paymentId,
      methodLabel: result.methodLabel,
      installments: result.installments,
      transactionDate: result.transactionDate,
    },
  }));

  res.json({
    ok: result.approved,
    order: updated,
    result,
  });
});

// 3. Khipu Transferencia Automática
app.post('/api/payments/khipu/create', (req, res) => {
  try {
    const { customer, items } = req.body;
    const order = createOrder({
      customer,
      items,
      paymentMethod: 'khipu',
    });

    const khipuTx = createKhipuPayment({ order });
    updateOrder(order.orderId, (current) => ({
      paymentDetails: {
        ...current.paymentDetails,
        khipuPaymentId: khipuTx.paymentId,
        mode: khipuTx.mode,
      },
    }));

    res.json({
      ok: true,
      orderId: order.orderId,
      amounts: order.amounts,
      ...khipuTx,
    });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post('/api/payments/khipu/confirm', (req, res) => {
  const { orderId, simulation } = req.body;
  const existing = getOrderById(orderId);
  if (!existing) {
    return res.status(404).json({ ok: false, error: 'Orden no encontrada.' });
  }

  const result = confirmKhipuSimulation({ simulation });
  const updated = updateOrder(orderId, (current) => ({
    status: result.approved ? 'PAGADO' : 'RECHAZADO',
    paymentDetails: {
      ...current.paymentDetails,
      khipuTransactionId: result.khipuTransactionId,
      bankName: result.bankName,
      transactionDate: result.transactionDate,
    },
  }));

  res.json({
    ok: result.approved,
    order: updated,
    result,
  });
});

// 4. Transferencia Bancaria Directa (5% Descuento)
app.post('/api/payments/transfer/create', (req, res) => {
  try {
    const { customer, items } = req.body;
    const order = createOrder({
      customer,
      items,
      paymentMethod: 'transfer',
      gatewayMeta: {
        bankAccount: BANK_TRANSFER_ACCOUNT,
      },
    });

    const updated = updateOrder(order.orderId, () => ({
      status: 'PENDIENTE_TRANSFERENCIA',
    }));

    res.json({
      ok: true,
      order: updated,
      bankAccount: BANK_TRANSFER_ACCOUNT,
    });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.get('/api/orders/:orderId', (req, res) => {
  const order = getOrderById(req.params.orderId);
  if (!order) {
    return res.status(404).json({ ok: false, error: 'Orden no encontrada.' });
  }
  res.json({ ok: true, order });
});

// Servir build de Vite en producción si existe dist/
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Royal Design Chile API escuchando en http://localhost:${PORT}`);
});
