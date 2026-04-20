import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productsApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import './ProductDetail.css';

function formatPrice(price) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(price);
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isClient } = useAuth();
  const { addToCart, loading } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    productsApi.get(id)
      .then(r => setProduct(r.data))
      .catch(() => navigate('/catalogo'))
      .finally(() => setFetching(false));
  }, [id, navigate]);

  const handleAdd = async () => {
    if (!user) { toast.error('Inicia sesión para agregar al carrito'); navigate('/login'); return; }
    try {
      await addToCart(product.id, qty);
      toast.success(`${qty} unidad(es) agregada(s) al carrito`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al agregar');
    }
  };

  if (fetching) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!product) return null;

  const statusMap = { active: { label: 'Disponible', cls: 'badge-green' }, out_of_stock: { label: 'Agotado', cls: 'badge-red' }, inactive: { label: 'No disponible', cls: 'badge-gray' } };
  const status = statusMap[product.status] || statusMap.inactive;

  return (
    <div className="detail-page">
      <div className="container">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1rem' }}>← Volver</button>
        <div className="detail-grid">
          <div className="detail-img-wrap">
            {product.image_url
              ? <img src={product.image_url} alt={product.name} />
              : <div className="detail-img-placeholder">💊</div>
            }
          </div>

          <div className="detail-info">
            <span className="detail-category">{product.category?.name}</span>
            <h1 className="detail-title">{product.name}</h1>
            {product.brand && <p className="detail-meta">{product.brand} · {product.unit}</p>}
            <span className={`badge ${status.cls}`}>{status.label}</span>

            <div className="detail-price">{formatPrice(product.price)}</div>

            {product.description && (
              <div className="detail-desc">
                <h4>Descripción</h4>
                <p style={{ whiteSpace: 'pre-line' }}>{product.description}</p>
              </div>
            )}

            {product.requires_prescription && (
              <div className="rx-notice">⚠️ Este medicamento requiere prescripción médica.</div>
            )}

            <div className="detail-stock">Stock disponible: <strong>{product.stock} unidades</strong></div>

            {isClient() && product.status === 'active' && (
              <div className="detail-actions">
                <div className="qty-control">
                  <button className="btn btn-ghost btn-icon" onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                  <span className="qty-display">{qty}</span>
                  <button className="btn btn-ghost btn-icon" onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
                </div>
                <button className="btn btn-primary btn-lg" onClick={handleAdd} disabled={loading}>
                  {loading ? 'Agregando...' : 'Agregar al carrito'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
