import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import './Cart.css';

function formatPrice(p) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(p);
}

export default function Cart() {
  const { cart, updateItem, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  const handleQty = async (item, qty) => {
    try { await updateItem(item.id, qty); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleRemove = async (item) => {
    await removeItem(item.id);
    toast.success('Producto eliminado');
  };

  if (cart.items.length === 0) return (
    <div className="container" style={{ padding: '4rem 1.25rem' }}>
      <div className="empty-state">
        <div className="empty-icon">🛒</div>
        <h3>Tu carrito está vacío</h3>
        <p>Agrega productos desde el catálogo para continuar</p>
        <Link to="/catalogo" className="btn btn-primary">Ver Catálogo</Link>
      </div>
    </div>
  );

  return (
    <div className="cart-page">
      <div className="container">
        <h1 className="section-title" style={{ marginBottom: '2rem' }}>Carrito de Compras</h1>
        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map(item => (
              <div key={item.id} className="cart-item">
                <div className="cart-item-img">💊</div>
                <div className="cart-item-info">
                  <h4>{item.product.name}</h4>
                  <p>{item.product.brand} · {item.product.unit}</p>
                  <span className="cart-item-price">{formatPrice(item.product.price)} c/u</span>
                </div>
                <div className="cart-item-controls">
                  <div className="qty-control">
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => handleQty(item, item.quantity - 1)} disabled={item.quantity <= 1}>−</button>
                    <span className="qty-display">{item.quantity}</span>
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => handleQty(item, item.quantity + 1)} disabled={item.quantity >= item.product.stock}>+</button>
                  </div>
                  <span className="cart-item-subtotal">{formatPrice(item.subtotal)}</span>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => handleRemove(item)} title="Eliminar">🗑️</button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h3>Resumen del pedido</h3>
            <div className="summary-row"><span>Subtotal ({cart.count} items)</span><span>{formatPrice(cart.total)}</span></div>
            <div className="summary-row"><span>Envío</span><span style={{ color: 'var(--success)' }}>Gratis</span></div>
            <div className="summary-total"><span>Total</span><span>{formatPrice(cart.total)}</span></div>
            <button className="btn btn-primary btn-full btn-lg" onClick={() => navigate('/checkout')}>
              Proceder al pago →
            </button>
            <button className="btn btn-ghost btn-full btn-sm" onClick={clearCart} style={{ marginTop: '.5rem' }}>Vaciar carrito</button>
          </div>
        </div>
      </div>
    </div>
  );
}
