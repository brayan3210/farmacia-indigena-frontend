import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersApi } from '../../api/endpoints';
import './Orders.css';

function formatPrice(p) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(p);
}

const statusBadge = {
  pending:    { label: 'Pendiente', cls: 'badge-orange' },
  confirmed:  { label: 'Confirmado', cls: 'badge-blue' },
  processing: { label: 'En proceso', cls: 'badge-blue' },
  shipped:    { label: 'Enviado', cls: 'badge-blue' },
  delivered:  { label: 'Entregado', cls: 'badge-green' },
  cancelled:  { label: 'Cancelado', cls: 'badge-red' },
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  useEffect(() => {
    ordersApi.list({ page })
      .then(r => { setOrders(r.data.data); setLastPage(r.data.last_page); })
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="orders-page">
      <div className="container">
        <h1 className="section-title" style={{ marginBottom: '2rem' }}>Mis Pedidos</h1>
        {orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>No tienes pedidos aún</h3>
            <p>Realiza tu primer pedido desde el catálogo</p>
            <Link to="/catalogo" className="btn btn-primary">Ver Catálogo</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => {
              const s = statusBadge[order.status] || { label: order.status, cls: 'badge-gray' };
              return (
                <Link to={`/pedidos/${order.id}`} key={order.id} className="order-card">
                  <div className="order-card-left">
                    <span className={`badge ${s.cls}`}>{s.label}</span>
                    <strong>{order.order_number}</strong>
                    <span>{new Date(order.created_at).toLocaleDateString('es-CO', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
                  </div>
                  <div className="order-card-right">
                    <span>{order.items?.length || 0} productos</span>
                    <strong>{formatPrice(order.total)}</strong>
                  </div>
                </Link>
              );
            })}
            {lastPage > 1 && (
              <div className="pagination">
                <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>←</button>
                <button className="page-btn" disabled={page === lastPage} onClick={() => setPage(p => p + 1)}>→</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
