/**
 * Integración Khipu Transferencia Bancaria Automática (Chile)
 * Documentación: https://docs.khipu.com/
 */

export const CHILEAN_BANKS = [
  'Banco de Chile / Edwards',
  'Banco Santander Chile',
  'BancoEstado / CuentaRUT',
  'Banco BCI',
  'Scotiabank Chile',
  'Banco Itaú',
  'Banco BICE',
  'Banco Security',
];

export function getKhipuConfig() {
  const receiverId = (process.env.KHIPU_RECEIVER_ID || '').trim();
  const secret = (process.env.KHIPU_SECRET || '').trim();
  return {
    hasCredentials: Boolean(receiverId && secret),
    mode: receiverId && secret ? 'redirect' : 'sandbox_sim',
    banks: CHILEAN_BANKS,
  };
}

export function createKhipuPayment({ order }) {
  return {
    mode: 'sandbox_sim',
    paymentId: `KHP-${Date.now().toString(36).toUpperCase()}`,
    amount: order.amounts.total,
    banks: CHILEAN_BANKS,
  };
}

export function confirmKhipuSimulation({ simulation = {} }) {
  const approved = simulation.outcome !== 'rejected';
  const bankName = simulation.bankName || 'Banco Santander Chile';
  return {
    approved,
    status: approved ? 'PAGADO' : 'RECHAZADO',
    khipuTransactionId: approved
      ? `khipu-${Math.random().toString(36).slice(2, 10)}`
      : null,
    bankName,
    transactionDate: new Date().toISOString(),
  };
}
