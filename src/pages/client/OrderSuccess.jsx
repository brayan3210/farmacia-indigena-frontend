import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ordersApi } from '../../api/endpoints';
import './OrderSuccess.css';

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    ordersApi.get(id).then(r => setOrder(r.data));
  }, [id]);

  return (
    <div className="success-page">
      <div className="success-card">
        <div className="success-icon">✅</div>
        <h1>¡Pedido confirmado!</h1>
        <p>Tu pedido ha sido recibido y está siendo procesado.</p>
        {order && (
          <div className="success-info">
            <div className="info-row"><span>N° Pedido</span><strong>{order.order_number}</strong></div>
            <div className="info-row"><span>Total</span><strong>{new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(order.total)}</strong></div>
            <div className="info-row"><span>Estado</span><strong>Confirmado</strong></div>
          </div>
        )}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link to="/pedidos" className="btn btn-primary">Ver mis pedidos</Link>
          <Link to="/catalogo" className="btn btn-outline">Seguir comprando</Link>
        </div>
      </div>
    </div>
  );
}
