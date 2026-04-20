import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../api/endpoints';
import toast from 'react-hot-toast';
import './AdminTable.css';

function formatPrice(p) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(p);
}

const statusMap = {
  pending:    { label: 'Pendiente',   cls: 'badge-orange' },
  confirmed:  { label: 'Confirmado',  cls: 'badge-blue'   },
  processing: { label: 'En proceso',  cls: 'badge-blue'   },
  shipped:    { label: 'Enviado',     cls: 'badge-blue'   },
  delivered:  { label: 'Entregado',   cls: 'badge-green'  },
  cancelled:  { label: 'Cancelado',   cls: 'badge-red'    },
};

export default function Orders() {
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [status, setStatus]     = useState('');
  const [page, setPage]         = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page };
      if (status) params.status = status;
      const { data } = await adminApi.orders(params);
      setOrders(data.data);
      setLastPage(data.last_page);
    } finally { setLoading(false); }
  }, [page, status]);

  useEffect(() => { load(); }, [load]);

  const changeStatus = async (id, newStatus) => {
    try {
      await adminApi.updateOrder(id, { status: newStatus });
      toast.success('Estado actualizado');
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
      if (selected?.id === id) setSelected(s => ({ ...s, status: newStatus }));
    } catch {
      toast.error('Error al actualizar estado');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="section-title">Órdenes</h1>
          <p className="section-subtitle">Gestión y seguimiento de pedidos</p>
        </div>
      </div>

      <div className="admin-toolbar">
        <select
          className="form-select"
          style={{ width: 220 }}
          value={status}
          onChange={e => { setStatus(e.target.value); setPage(1); }}
        >
          <option value="">Todos los estados</option>
          {Object.entries(statusMap).map(([v, { label }]) => (
            <option key={v} value={v}>{label}</option>
          ))}
        </select>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>N° Orden</th>
                <th>Cliente</th>
                <th>Comunidad</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Cambiar estado</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem' }}>
                    <div className="spinner" style={{ margin: '0 auto' }} />
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-2)' }}>
                    No hay órdenes para mostrar
                  </td>
                </tr>
              ) : orders.map(o => {
                const s = statusMap[o.status] || { label: o.status, cls: 'badge-gray' };
                return (
                  <tr
                    key={o.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelected(o)}
                  >
                    <td><strong>{o.order_number}</strong></td>
                    <td>{o.user?.name || '-'}</td>
                    <td style={{ fontSize: '.82rem', color: 'var(--text-2)' }}>{o.shipping_community || '-'}</td>
                    <td style={{ fontWeight: 700 }}>{formatPrice(o.total)}</td>
                    <td><span className={`badge ${s.cls}`}>{s.label}</span></td>
                    <td style={{ fontSize: '.8rem', color: 'var(--text-2)' }}>
                      {new Date(o.created_at).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <select
                        className="form-select"
                        style={{ fontSize: '.8rem', padding: '.3rem .6rem' }}
                        value={o.status}
                        onChange={e => changeStatus(o.id, e.target.value)}
                      >
                        {Object.entries(statusMap).map(([v, { label }]) => (
                          <option key={v} value={v}>{label}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {lastPage > 1 && (
          <div className="pagination" style={{ padding: '1rem 1.5rem' }}>
            <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>←</button>
            <button className="page-btn" disabled={page === lastPage} onClick={() => setPage(p => p + 1)}>→</button>
          </div>
        )}
      </div>

      {/* Order detail modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" style={{ maxWidth: 580 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>{selected.order_number}</h2>
                <p style={{ fontSize: '.8rem', color: 'var(--text-2)', marginTop: '.15rem' }}>
                  {new Date(selected.created_at).toLocaleString('es-CO')}
                </p>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setSelected(null)}>✕</button>
            </div>

            <div className="modal-body">
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase' }}>Cliente</p>
                  <p style={{ fontWeight: 600 }}>{selected.user?.name}</p>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase' }}>Comunidad</p>
                  <p>{selected.shipping_community || '-'}</p>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase' }}>Estado</p>
                  <span className={`badge ${statusMap[selected.status]?.cls || 'badge-gray'}`}>
                    {statusMap[selected.status]?.label || selected.status}
                  </span>
                </div>
              </div>

              {selected.shipping_address && (
                <div style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', padding: '.75rem 1rem', marginBottom: '1.25rem', fontSize: '.88rem' }}>
                  📍 {selected.shipping_address}
                </div>
              )}

              <h4 style={{ fontSize: '.82rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', marginBottom: '.75rem' }}>Productos</h4>
              {selected.items?.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '.6rem 0', borderBottom: '1px solid var(--border)', fontSize: '.9rem' }}>
                  <span>
                    {item.product_name}
                    <span style={{ color: 'var(--text-2)', marginLeft: '.4rem' }}>×{item.quantity}</span>
                  </span>
                  <strong>{formatPrice(item.subtotal)}</strong>
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.05rem', marginTop: '1rem' }}>
                <span>Total</span>
                <span style={{ color: 'var(--primary)' }}>{formatPrice(selected.total)}</span>
              </div>

              {selected.payment && (
                <div style={{ marginTop: '1rem', background: '#e8f5e9', borderRadius: 'var(--radius-sm)', padding: '.75rem 1rem', fontSize: '.85rem', color: 'var(--primary)' }}>
                  ✅ Pago {selected.payment.method === 'card' ? 'con tarjeta' : selected.payment.method === 'transfer' ? 'por transferencia' : 'contra entrega'} — Ref: {selected.payment.reference}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
