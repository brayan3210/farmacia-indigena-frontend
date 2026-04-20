import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ordersApi } from '../../api/endpoints';

function formatPrice(p) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(p);
}

const statusBadge = {
  pending:   { label: 'Pendiente', cls: 'badge-orange' },
  confirmed: { label: 'Confirmado', cls: 'badge-blue' },
  delivered: { label: 'Entregado', cls: 'badge-green' },
  cancelled: { label: 'Cancelado', cls: 'badge-red' },
};

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    ordersApi.get(id).then(r => setOrder(r.data)).catch(() => navigate('/pedidos'));
  }, [id, navigate]);

  if (!order) return <div className="loading-screen"><div className="spinner" /></div>;

  const s = statusBadge[order.status] || { label: order.status, cls: 'badge-gray' };

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container" style={{ maxWidth: 700 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1rem' }}>← Volver</button>
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{order.order_number}</h1>
              <p style={{ fontSize: '.85rem', color: 'var(--text-2)', marginTop: '.2rem' }}>{new Date(order.created_at).toLocaleString('es-CO')}</p>
            </div>
            <span className={`badge ${s.cls}`} style={{ fontSize: '.85rem', padding: '.35rem 1rem' }}>{s.label}</span>
          </div>

          <h3 style={{ fontSize: '.85rem', fontWeight: 700, color: 'var(--text-2)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '.05em' }}>Productos</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.6rem', marginBottom: '1.5rem' }}>
            {order.items.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.9rem', padding: '.6rem 0', borderBottom: '1px solid var(--border)' }}>
                <span>{item.product_name} <span style={{ color: 'var(--text-2)' }}>×{item.quantity}</span></span>
                <span style={{ fontWeight: 700 }}>{formatPrice(item.subtotal)}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 800 }}>
            <span>Total</span><span style={{ color: 'var(--primary)' }}>{formatPrice(order.total)}</span>
          </div>

          {order.shipping_address && (
            <div style={{ marginTop: '1.5rem', background: 'var(--surface-2)', padding: '1rem', borderRadius: 'var(--radius-sm)', fontSize: '.88rem' }}>
              <strong>Dirección de entrega:</strong>
              <p style={{ marginTop: '.3rem', color: 'var(--text-2)' }}>{order.shipping_address}</p>
              {order.shipping_community && <p style={{ color: 'var(--text-2)' }}>Comunidad: {order.shipping_community}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
