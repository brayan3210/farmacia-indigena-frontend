import { useEffect, useState } from 'react';
import { adminApi } from '../../api/endpoints';
import './Dashboard.css';

function formatPrice(p) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(p);
}

const statusBadge = {
  pending: 'badge-orange', confirmed: 'badge-blue',
  processing: 'badge-blue', shipped: 'badge-blue',
  delivered: 'badge-green', cancelled: 'badge-red',
};
const statusLabel = {
  pending: 'Pendiente', confirmed: 'Confirmado', processing: 'En proceso',
  shipped: 'Enviado', delivered: 'Entregado', cancelled: 'Cancelado',
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.dashboard().then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const kpis = [
    { label: 'Ingresos totales',  value: formatPrice(data.kpis.total_revenue),  icon: '💰', color: '#2E7D32' },
    { label: 'Órdenes totales',   value: data.kpis.total_orders,                icon: '📦', color: '#1565C0' },
    { label: 'Clientes',          value: data.kpis.total_clients,               icon: '👥', color: '#6A1B9A' },
    { label: 'Productos activos', value: data.kpis.total_products,              icon: '💊', color: '#E65100' },
    { label: 'Stock bajo',        value: data.kpis.low_stock,                   icon: '⚠️', color: '#C62828' },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="section-title">Dashboard</h1>
        <p className="section-subtitle">Vista general del sistema</p>
      </div>

      <div className="kpi-grid">
        {kpis.map(k => (
          <div key={k.label} className="kpi-card" style={{ borderTopColor: k.color }}>
            <div className="kpi-icon">{k.icon}</div>
            <div>
              <div className="kpi-value">{k.value}</div>
              <div className="kpi-label">{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="card dash-card">
          <h3>Órdenes recientes</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>N° Orden</th><th>Cliente</th><th>Total</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {data.recent_orders.map(o => (
                  <tr key={o.id}>
                    <td><strong>{o.order_number}</strong></td>
                    <td>{o.user?.name || '-'}</td>
                    <td>{formatPrice(o.total)}</td>
                    <td>
                      <span className={`badge ${statusBadge[o.status] || 'badge-gray'}`}>
                        {statusLabel[o.status] || o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card dash-card">
          <h3>Productos más vendidos</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Producto</th><th>Vendidos</th><th>Ingreso</th></tr>
              </thead>
              <tbody>
                {data.top_products.map((p, i) => (
                  <tr key={i}>
                    <td>{p.product_name}</td>
                    <td>{p.total_sold}</td>
                    <td>{formatPrice(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card dash-card" style={{ marginTop: '1.5rem' }}>
        <h3>Órdenes por estado</h3>
        <div className="status-bars">
          {data.orders_by_status.map(s => {
            const total = data.kpis.total_orders || 1;
            const pct = Math.round((s.total / total) * 100);
            return (
              <div key={s.status} className="status-bar-row">
                <span className={`badge ${statusBadge[s.status] || 'badge-gray'}`} style={{ minWidth: 100 }}>
                  {statusLabel[s.status] || s.status}
                </span>
                <div className="status-bar-track">
                  <div className="status-bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="status-bar-count">{s.total}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
