import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import './ProductCard.css';

function formatPrice(price) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(price);
}

export default function ProductCard({ product }) {
  const { user, isClient } = useAuth();
  const { addToCart, loading } = useCart();

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Inicia sesión para agregar al carrito'); return; }
    try {
      await addToCart(product.id, 1);
      toast.success('Agregado al carrito');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al agregar');
    }
  };

  return (
    <Link to={`/productos/${product.id}`} className="product-card">
      <div className="product-img-wrap">
        {product.image_url
          ? <img src={product.image_url} alt={product.name} />
          : <div className="product-img-placeholder">💊</div>
        }
        {product.requires_prescription && (
          <span className="rx-badge">Rx</span>
        )}
      </div>
      <div className="product-body">
        <span className="product-category">{product.category?.name}</span>
        <h3 className="product-name">{product.name}</h3>
        {product.brand && <p className="product-brand">{product.brand} · {product.unit}</p>}
        <div className="product-footer">
          <span className="product-price">{formatPrice(product.price)}</span>
          {isClient() && (
            <button
              className="btn btn-primary btn-sm"
              onClick={handleAdd}
              disabled={loading || product.stock === 0}
            >
              {product.stock === 0 ? 'Agotado' : '+ Carrito'}
            </button>
          )}
        </div>
      </div>
    </Link>
  );
}
