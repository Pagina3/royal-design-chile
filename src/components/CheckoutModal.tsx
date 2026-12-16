import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  MessageCircle,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import {
  buildWhatsAppUrl,
  calculateShippingEstimate,
  CHILE_REGIONS,
  formatCLP,
  formatRutInput,
  validateRut,
} from '../config/store';
import {
  confirmPaymentSimulation,
  createPaymentSession,
  fetchOrderById,
  GatewayId,
  isMercadoPagoTestMode,
  verifyMercadoPagoReturn,
} from '../services/paymentService';
import { getMercadoPagoCheckoutLink } from '../config/mercadoPagoLinks';

type CheckoutStep = 'form' | 'gateway_sim' | 'receipt';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  externalOrderId?: string | null;
}

interface OrderResponse {
  orderId: string;
  createdAt: string;
  status: string;
  paymentMethod: GatewayId;
  customer: {
    fullName: string;
    rut: string;
    email: string;
    phone: string;
    region: string;
    comuna: string;
    address: string;
    documentType: 'boleta' | 'factura';
    companyName?: string;
    companyRut?: string;
  };
  items: Array<{
    name: string;
    colorName: string;
    sizeLabel: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  amounts: {
    subtotal: number;
    discount: number;
    shipping: number;
    total: number;
  };
  paymentDetails: Record<string, any>;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  externalOrderId,
}) => {
  const { items, subtotal, clearCart } = useCart();

  const [step, setStep] = useState<CheckoutStep>('form');
  const gateway: GatewayId = 'mercadopago';
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form state
  const [fullName, setFullName] = useState('');
  const [rut, setRut] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+56 9 ');
  const [region, setRegion] = useState('Coquimbo');
  const [comuna, setComuna] = useState('');
  const [address, setAddress] = useState('');
  const [documentType, setDocumentType] = useState<'boleta' | 'factura'>('boleta');
  const [companyName, setCompanyName] = useState('');
  const [companyRut, setCompanyRut] = useState('');
  const [notes, setNotes] = useState('');

  // Sandbox gateway fallback state
  const [pendingTx, setPendingTx] = useState<{
    orderId: string;
    token?: string;
    preferenceId?: string;
    amount: number;
  } | null>(null);

  // MercadoPago simulator fallback options
  const [mpMethod, setMpMethod] = useState<'account_money' | 'credit_card' | 'debit_card'>(
    'credit_card'
  );
  const [mpInstallments, setMpInstallments] = useState<number>(6);

  // Final order receipt
  const [orderReceipt, setOrderReceipt] = useState<OrderResponse | null>(null);
  const mpTestMode = isMercadoPagoTestMode();

  useEffect(() => {
    if (!isOpen) return;
    if (externalOrderId) {
      setLoading(true);
      const params = new URLSearchParams(window.location.search);
      const mpStatus = params.get('mp_status');
      const mpPaymentId = params.get('payment_id') || params.get('collection_id');
      const urlTestMode = params.get('mp_test') === '1';

      const resolveOrder = mpStatus
        ? verifyMercadoPagoReturn(externalOrderId, mpPaymentId, mpStatus, urlTestMode)
        : fetchOrderById(externalOrderId);

      resolveOrder
        .then((order) => {
          if (order) {
            setOrderReceipt(order as OrderResponse);
            if (order.status === 'PAGADO') {
              clearCart();
            }
            setStep('receipt');
            if (mpStatus) {
              const cleanSearch = urlTestMode ? '?mp_test=1' : '';
              window.history.replaceState({}, '', `${window.location.pathname}${cleanSearch}`);
            }
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    } else if (step === 'receipt' && !orderReceipt) {
      setStep('form');
    }
  }, [isOpen, externalOrderId]);

  if (!isOpen) return null;

  const shippingCost = calculateShippingEstimate(region, subtotal);
  const finalTotal = Math.max(0, subtotal + shippingCost);

  const resetAndClose = () => {
    setErrorMsg('');
    if (step === 'receipt') {
      setStep('form');
      setOrderReceipt(null);
    }
    onClose();
  };

  const handleStartCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || !email.trim() || !comuna.trim() || !address.trim()) {
      setErrorMsg('Por favor completa todos los campos obligatorios de despacho y contacto.');
      return;
    }
    if (!validateRut(rut)) {
      setErrorMsg('El RUT ingresado no es válido. Verifica el dígito verificador.');
      return;
    }
    if (documentType === 'factura' && (!companyName.trim() || !validateRut(companyRut))) {
      setErrorMsg('Para Factura Electrónica debes ingresar Razón Social y RUT empresa válido.');
      return;
    }
    if (items.length === 0) {
      setErrorMsg('Tu carrito está vacío.');
      return;
    }

    if (gateway === 'mercadopago') {
      const directMpUrl = getMercadoPagoCheckoutLink(items);
      if (directMpUrl) {
        window.location.href = directMpUrl;
        return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        customer: {
          fullName,
          rut,
          email,
          phone,
          region,
          comuna,
          address,
          documentType,
          companyName,
          companyRut,
          notes,
        },
        items: items.map((i) => ({
          productId: i.productId,
          sku: i.sku,
          name: i.name,
          colorName: i.colorName,
          sizeLabel: i.sizeLabel,
          unitPrice: i.unitPrice,
          quantity: i.quantity,
          image: i.image,
        })),
      };

      const data = await createPaymentSession(gateway, {
        ...payload,
        testMode: mpTestMode,
      });
      if (!data.ok) {
        throw new Error(data.error || 'No pudimos iniciar el pago.');
      }

      if (data.mode === 'redirect' && data.initPoint) {
        window.location.href = data.initPoint;
        return;
      }

      setPendingTx({
        orderId: data.orderId,
        token: data.token,
        preferenceId: data.preferenceId,
        amount: data.amounts?.total ?? finalTotal,
      });
      setStep('gateway_sim');
    } catch (err: any) {
      setErrorMsg(err.message || 'Ocurrió un error procesando el checkout.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmGatewaySimulation = async (outcome: 'approved' | 'rejected') => {
    if (!pendingTx) return;
    setLoading(true);
    setErrorMsg('');

    try {
      const simulation: Record<string, any> = {
        outcome,
        method: mpMethod,
        installments: mpMethod === 'credit_card' ? mpInstallments : 1,
      };

      const data = await confirmPaymentSimulation('mercadopago', {
        orderId: pendingTx.orderId,
        token: pendingTx.token,
        simulation,
      });
      if (!data.order) {
        throw new Error(data.error || 'No pudimos confirmar la transacción.');
      }

      setOrderReceipt(data.order);
      if (data.order.status === 'PAGADO') {
        clearCart();
      }
      setStep('receipt');
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al confirmar la transacción.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="overlay-backdrop" onClick={resetAndClose} role="dialog" aria-modal="true">
      <div
        className={`modal-card ${step !== 'form' ? 'modal-card--narrow' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header no-print">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Lock size={18} color="var(--gold-dark)" />
            <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: '24px' }}>
              {step === 'form' && 'Finalizar Compra · Maestri Vodnizza'}
              {step === 'gateway_sim' && 'Pasarela de Pago Segura'}
              {step === 'receipt' && 'Comprobante de Pedido'}
            </h3>
          </div>
          <button type="button" className="modal-close" onClick={resetAndClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        {step === 'form' && (
          <form onSubmit={handleStartCheckout} className="checkout-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <h4 style={{ margin: '0 0 12px', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  1. Datos del Cliente y Despacho
                </h4>
                <div className="form-grid">
                  <div className="form-field">
                    <label className="form-label" htmlFor="chk-name">
                      Nombre Completo *
                    </label>
                    <input
                      id="chk-name"
                      type="text"
                      required
                      className="form-input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ej: Rodrigo Valenzuela"
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="chk-rut">
                      RUT *
                    </label>
                    <input
                      id="chk-rut"
                      type="text"
                      required
                      className="form-input"
                      value={rut}
                      onChange={(e) => setRut(formatRutInput(e.target.value))}
                      placeholder="12.345.678-9"
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="chk-email">
                      Correo Electrónico *
                    </label>
                    <input
                      id="chk-email"
                      type="email"
                      required
                      className="form-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nombre@correo.cl"
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="chk-phone">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      id="chk-phone"
                      type="tel"
                      required
                      className="form-input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+56 9 6448 7232"
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="chk-region">
                      Región de Despacho *
                    </label>
                    <select
                      id="chk-region"
                      className="form-select"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                    >
                      {CHILE_REGIONS.map((r) => (
                        <option key={r.name} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="chk-comuna">
                      Comuna *
                    </label>
                    <input
                      id="chk-comuna"
                      type="text"
                      required
                      className="form-input"
                      value={comuna}
                      onChange={(e) => setComuna(e.target.value)}
                      placeholder="Ej: La Serena / Coquimbo"
                    />
                  </div>

                  <div className="form-field form-field--full">
                    <label className="form-label" htmlFor="chk-address">
                      Dirección Completa (Calle, Número, Depto/Casa) *
                    </label>
                    <input
                      id="chk-address"
                      type="text"
                      required
                      className="form-input"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Ej: Av. Arauco 53, La Serena"
                    />
                  </div>

                  <div className="form-field form-field--full">
                    <label className="form-label">Documento Tributario SII</label>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button
                        type="button"
                        className={`tab-pill ${documentType === 'boleta' ? 'tab-pill--active' : ''}`}
                        onClick={() => setDocumentType('boleta')}
                      >
                        Boleta Electrónica
                      </button>
                      <button
                        type="button"
                        className={`tab-pill ${documentType === 'factura' ? 'tab-pill--active' : ''}`}
                        onClick={() => setDocumentType('factura')}
                      >
                        Factura Electrónica
                      </button>
                    </div>
                  </div>

                  {documentType === 'factura' && (
                    <>
                      <div className="form-field">
                        <label className="form-label" htmlFor="chk-company">
                          Razón Social *
                        </label>
                        <input
                          id="chk-company"
                          type="text"
                          className="form-input"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="Inmobiliaria o Estudio SpA"
                        />
                      </div>
                      <div className="form-field">
                        <label className="form-label" htmlFor="chk-company-rut">
                          RUT Empresa *
                        </label>
                        <input
                          id="chk-company-rut"
                          type="text"
                          className="form-input"
                          value={companyRut}
                          onChange={(e) => setCompanyRut(formatRutInput(e.target.value))}
                          placeholder="76.543.210-K"
                        />
                      </div>
                    </>
                  )}

                  <div className="form-field form-field--full">
                    <label className="form-label" htmlFor="chk-notes">
                      Notas de acceso o horario preferido (opcional)
                    </label>
                    <input
                      id="chk-notes"
                      type="text"
                      className="form-input"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ej: Conserjería solicita aviso 30 min antes."
                    />
                  </div>
                </div>
              </div>

              <div>
                <h4 style={{ margin: '0 0 12px', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  2. Medio de Pago
                </h4>

                {mpTestMode && (
                  <div
                    style={{
                      marginBottom: '10px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: '#FFF7E8',
                      border: '1px solid #E5B95C',
                      color: '#6E4C0A',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    Modo Prueba (Sandbox) activo · Puedes pagar con tarjetas de prueba de Mercado Pago sin cargos reales.
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label className="gateway-option gateway-option--selected">
                    <input type="radio" name="gateway" checked readOnly />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <ShieldCheck size={16} color="#0077C8" />
                          Mercado Pago
                        </strong>
                        <span className="gateway-pill">Tarjetas, Cuotas y Saldo ML</span>
                      </div>
                      <span style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                        Paga de forma segura con tarjetas de crédito en cuotas, débito, saldo o tu cuenta Mercado Libre.
                      </span>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="summary-box">
              <h4 style={{ margin: '0 0 14px', fontFamily: 'var(--font-serif)', fontSize: '22px' }}>
                Resumen del Pedido
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                {items.map((item) => (
                  <div
                    key={item.key}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '10px',
                      fontSize: '13px',
                    }}
                  >
                    <span>
                      <strong>{item.quantity}×</strong> {item.name}{' '}
                      <span style={{ color: 'var(--ink-muted)' }}>({item.colorName})</span>
                    </span>
                    <strong>{formatCLP(item.unitPrice * item.quantity)}</strong>
                  </div>
                ))}
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border)',
                  paddingTop: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  fontSize: '13px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--ink-muted)' }}>Subtotal</span>
                  <span>{formatCLP(subtotal)}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--ink-muted)' }}>Despacho ({region})</span>
                  <span>
                    {shippingCost === 0 ? (
                      <strong style={{ color: 'var(--success)' }}>Gratis</strong>
                    ) : (
                      formatCLP(shippingCost)
                    )}
                  </span>
                </div>

                <div
                  style={{
                    borderTop: '1px solid var(--border)',
                    paddingTop: '12px',
                    marginTop: '4px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                  }}
                >
                  <strong style={{ fontSize: '15px' }}>Total a Pagar</strong>
                  <strong style={{ fontSize: '22px' }}>{formatCLP(finalTotal)}</strong>
                </div>
              </div>

              {errorMsg && (
                <div
                  className="error-text"
                  style={{
                    marginTop: '12px',
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: '#FDECEC',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <AlertCircle size={16} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginTop: '16px' }}
              >
                {loading
                  ? 'Conectando con Mercado Pago...'
                  : `Pagar con Mercado Pago · ${formatCLP(finalTotal)}`}
              </button>

              <p
                style={{
                  margin: '10px 0 0',
                  fontSize: '11px',
                  color: 'var(--ink-muted)',
                  textAlign: 'center',
                }}
              >
                Transacción protegida · Maestri Vodnizza SpA
              </p>
            </div>
          </form>
        )}

        {step === 'gateway_sim' && pendingTx && (
          <div className="sim-gateway-box">
            <div className="mp-header-brand">
              <div>
                <div style={{ fontSize: '12px', opacity: 0.9 }}>MERCADO LIBRE CHILE</div>
                <strong style={{ fontSize: '20px' }}>Mercado Pago Checkout Pro</strong>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '11px', opacity: 0.9 }}>Orden {pendingTx.orderId}</div>
                <strong style={{ fontSize: '20px' }}>{formatCLP(pendingTx.amount)}</strong>
              </div>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--ink-muted)', marginTop: 0 }}>
              Ambiente de integración Mercado Pago. Elige tu medio de pago de Mercado Libre:
            </p>

            <div className="form-grid" style={{ marginBottom: '18px' }}>
              <div className="form-field">
                <label className="form-label">Medio en Mercado Pago</label>
                <select
                  className="form-select"
                  value={mpMethod}
                  onChange={(e) =>
                    setMpMethod(
                      e.target.value as 'account_money' | 'credit_card' | 'debit_card'
                    )
                  }
                >
                  <option value="credit_card">Tarjeta guardada en Mercado Libre</option>
                  <option value="account_money">Dinero disponible en Mercado Pago</option>
                  <option value="debit_card">Tarjeta de Débito / Prepago</option>
                </select>
              </div>

              {mpMethod === 'credit_card' && (
                <div className="form-field">
                  <label className="form-label">Cuotas</label>
                  <select
                    className="form-select"
                    value={mpInstallments}
                    onChange={(e) => setMpInstallments(Number(e.target.value))}
                  >
                    <option value={1}>1 pago</option>
                    <option value={3}>3 cuotas sin interés</option>
                    <option value={6}>6 cuotas sin interés</option>
                    <option value={12}>12 cuotas sin interés</option>
                  </select>
                </div>
              )}
            </div>

            {errorMsg && <p className="error-text">{errorMsg}</p>}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <button
                type="button"
                disabled={loading}
                className="btn btn-primary btn-lg"
                style={{ flex: 1 }}
                onClick={() => handleConfirmGatewaySimulation('approved')}
              >
                {loading ? 'Validando...' : 'Autorizar y Confirmar Pago'}
              </button>
              <button
                type="button"
                disabled={loading}
                className="btn btn-outline"
                onClick={() => handleConfirmGatewaySimulation('rejected')}
              >
                Simular Rechazo
              </button>
            </div>
          </div>
        )}

        {step === 'receipt' && orderReceipt && (
          <div style={{ padding: '24px' }} className="printable-receipt">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                backgroundColor:
                  orderReceipt.status === 'RECHAZADO'
                    ? '#FDECEC'
                    : orderReceipt.status === 'PENDIENTE_TRANSFERENCIA'
                    ? '#FFF7E8'
                    : '#EAF5EE',
                marginBottom: '20px',
              }}
            >
              {orderReceipt.status === 'RECHAZADO' ? (
                <AlertCircle size={28} color="var(--danger)" />
              ) : (
                <CheckCircle2 size={28} color="var(--success)" />
              )}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>
                    Estado: {orderReceipt.status.replace('_', ' ')}
                  </div>
                  {orderReceipt.paymentDetails?.mode === 'sandbox_live' && (
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '999px',
                        background: '#FFF7E8',
                        border: '1px solid #E5B95C',
                        color: '#6E4C0A',
                        letterSpacing: '0.06em',
                      }}
                    >
                      COMPRA DE PRUEBA (SANDBOX)
                    </span>
                  )}
                </div>
                <strong style={{ fontSize: '18px' }}>
                  Orden {orderReceipt.orderId} · {formatCLP(orderReceipt.amounts.total)}
                </strong>
              </div>
            </div>

            <div className="form-grid" style={{ marginBottom: '20px', fontSize: '13px' }}>
              <div>
                <div className="form-label">Cliente</div>
                <div>{orderReceipt.customer.fullName}</div>
                <div>RUT: {orderReceipt.customer.rut}</div>
                <div>{orderReceipt.customer.email}</div>
              </div>
              <div>
                <div className="form-label">Despacho</div>
                <div>{orderReceipt.customer.address}</div>
                <div>
                  {orderReceipt.customer.comuna}, {orderReceipt.customer.region}
                </div>
                <div>Documento: {orderReceipt.customer.documentType.toUpperCase()}</div>
              </div>
            </div>

            <table className="specs-table" style={{ marginBottom: '18px' }}>
              <tbody>
                {orderReceipt.items.map((item, idx) => (
                  <tr key={idx}>
                    <td>
                      {item.quantity}× {item.name} ({item.colorName} · {item.sizeLabel})
                    </td>
                    <td style={{ textAlign: 'right' }}>{formatCLP(item.lineTotal)}</td>
                  </tr>
                ))}
                {orderReceipt.amounts.discount > 0 && (
                  <tr>
                    <td>Descuento Transferencia (5%)</td>
                    <td style={{ textAlign: 'right', color: 'var(--success)' }}>
                      − {formatCLP(orderReceipt.amounts.discount)}
                    </td>
                  </tr>
                )}
                <tr>
                  <td>Despacho ({orderReceipt.customer.region})</td>
                  <td style={{ textAlign: 'right' }}>
                    {orderReceipt.amounts.shipping === 0
                      ? 'Gratis'
                      : formatCLP(orderReceipt.amounts.shipping)}
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Total Final</strong>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <strong>{formatCLP(orderReceipt.amounts.total)}</strong>
                  </td>
                </tr>
              </tbody>
            </table>

            {orderReceipt.paymentDetails?.mpPaymentId && (
              <p style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                ID Pago Mercado Pago: <strong>{orderReceipt.paymentDetails.mpPaymentId}</strong> ·{' '}
                {orderReceipt.paymentDetails.methodLabel}
              </p>
            )}

            <div
              className="no-print"
              style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '20px' }}
            >
              <button type="button" className="btn btn-outline" onClick={() => window.print()}>
                <Printer size={16} />
                Imprimir Comprobante
              </button>
              <a
                href={buildWhatsAppUrl(
                  `Hola Maestri Vodnizza, acabo de generar el pedido *${orderReceipt.orderId}* por ${formatCLP(
                    orderReceipt.amounts.total
                  )} a nombre de ${orderReceipt.customer.fullName}. Deseo coordinar fabricación y despacho.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
                style={{ flex: 1 }}
              >
                <MessageCircle size={17} />
                Coordinar Despacho por WhatsApp
              </a>
              <button type="button" className="btn btn-primary" onClick={resetAndClose}>
                Volver a la Tienda
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
