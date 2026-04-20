import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { ordersApi } from '../../api/endpoints';
import toast from 'react-hot-toast';
import './Checkout.css';

function formatPrice(p) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(p);
}

export default function Checkout() {
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [shipping, setShipping] = useState({
    shipping_address: user?.profile?.address || '',
    shipping_community: user?.profile?.community || '',
    notes: '',
  });
  const [payment, setPayment] = useState({
    method: 'card',
    card_number: '',
    card_holder: '',
    card_expiry: '',
    card_cvv: '',
  });

  const createOrder = async () => {
    setLoading(true);
    try {
      const { data } = await ordersApi.store(shipping);
      setOrderId(data.id);
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al crear el pedido');
    } finally { setLoading(false); }
  };

  const processPayment = async () => {
    setLoading(true);
    try {
      await ordersApi.pay(orderId, payment);
      await fetchCart();
      toast.success('¡Pago procesado exitosamente!');
      navigate(`/pedido-exitoso/${orderId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error en el pago');
    } finally { setLoading(false); }
  };

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="section-title" style={{ marginBottom: '2rem' }}>Checkout</h1>
        <div className="checkout-steps">
          <div className={`step ${step >= 1 ? 'active' : ''}`}><span>1</span> Envío</div>
          <div className="step-line" />
          <div className={`step ${step >= 2 ? 'active' : ''}`}><span>2</span> Pago</div>
        </div>

        <div className="checkout-layout">
          <div className="checkout-form">
            {step === 1 && (
              <div className="checkout-section">
                <h2>Información de envío</h2>
                <div className="form-group">
                  <label className="form-label">Dirección completa *</label>
                  <textarea className="form-textarea" placeholder="Vereda, municipio, departamento..." value={shipping.shipping_address} onChange={e => setShipping(s => ({ ...s, shipping_address: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Comunidad</label>
                  <input className="form-input" placeholder="Nombre de la comunidad" value={shipping.shipping_community} onChange={e => setShipping(s => ({ ...s, shipping_community: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Notas adicionales</label>
                  <textarea className="form-textarea" placeholder="Instrucciones de entrega, referencias..." value={shipping.notes} onChange={e => setShipping(s => ({ ...s, notes: e.target.value }))} style={{ minHeight: 70 }} />
                </div>
                <button className="btn btn-primary btn-lg" onClick={createOrder} disabled={loading || !shipping.shipping_address.trim()}>
                  {loading ? 'Procesando...' : 'Continuar al pago →'}
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="checkout-section">
                <h2>Método de pago</h2>
                <div className="payment-methods">
                  {['card', 'transfer', 'cash_on_delivery'].map(m => (
                    <label key={m} className={`payment-option ${payment.method === m ? 'selected' : ''}`}>
                      <input type="radio" name="method" value={m} checked={payment.method === m} onChange={e => setPayment(p => ({ ...p, method: e.target.value }))} />
                      <span>{m === 'card' ? '💳 Tarjeta' : m === 'transfer' ? '🏦 Transferencia' : '💵 Contra entrega'}</span>
                    </label>
                  ))}
                </div>
                {payment.method === 'card' && (
                  <div className="card-fields">
                    <div className="form-group">
                      <label className="form-label">Número de tarjeta</label>
                      <input className="form-input" placeholder="0000 0000 0000 0000" value={payment.card_number} onChange={e => setPayment(p => ({ ...p, card_number: e.target.value }))} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Titular</label>
                      <input className="form-input" placeholder="Nombre en la tarjeta" value={payment.card_holder} onChange={e => setPayment(p => ({ ...p, card_holder: e.target.value }))} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Vencimiento</label>
                        <input className="form-input" placeholder="MM/AA" value={payment.card_expiry} onChange={e => setPayment(p => ({ ...p, card_expiry: e.target.value }))} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">CVV</label>
                        <input className="form-input" placeholder="•••" type="password" maxLength={4} value={payment.card_cvv} onChange={e => setPayment(p => ({ ...p, card_cvv: e.target.value }))} />
                      </div>
                    </div>
                  </div>
                )}
                <div className="sim-notice">⚠️ Pago simulado — no se realizarán cargos reales.</div>
                <button className="btn btn-accent btn-lg" onClick={processPayment} disabled={loading}>
                  {loading ? 'Procesando pago...' : `Pagar ${formatPrice(cart.total)}`}
                </button>
              </div>
            )}
          </div>

          <div className="checkout-summary">
            <h3>Resumen</h3>
            {cart.items.map(item => (
              <div key={item.id} className="checkout-item">
                <span>{item.product.name} ×{item.quantity}</span>
                <span>{formatPrice(item.subtotal)}</span>
              </div>
            ))}
            <div className="checkout-total">
              <span>Total</span>
              <span>{formatPrice(cart.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
