import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../api/endpoints';
import toast from 'react-hot-toast';
import './AdminTable.css';

const typeConfig = {
  entry:      { label: 'Entrada',  cls: 'badge-green' },
  exit:       { label: 'Salida',   cls: 'badge-red'   },
  adjustment: { label: 'Ajuste',   cls: 'badge-blue'  },
};

export default function Inventory() {
  const [movements, setMovements] = useState([]);
  const [lowStock, setLowStock]   = useState([]);
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState({ product_id: '', quantity: '', reason: '' });
  const [saving, setSaving]       = useState(false);
  const [filterType, setFilterType] = useState('');
  const [page, setPage]           = useState(1);
  const [lastPage, setLastPage]   = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page };
      if (filterType) params.type = filterType;
      const [movRes, lowRes, prodRes] = await Promise.all([
        adminApi.inventory(params),
        adminApi.lowStock(),
        adminApi.products({ per_page: 100 }),
      ]);
      setMovements(movRes.data.data);
      setLastPage(movRes.data.last_page);
      setLowStock(lowRes.data);
      setProducts(prodRes.data.data);
    } finally { setLoading(false); }
  }, [page, filterType]);

  useEffect(() => { load(); }, [load]);

  const adjust = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.adjustInventory({ ...form, quantity: parseInt(form.quantity, 10) });
      toast.success('Ajuste de stock aplicado');
      setShowModal(false);
      setForm({ product_id: '', quantity: '', reason: '' });
      load();
    } catch (err) {
      const errs = err.response?.data?.errors;
      toast.error(errs ? Object.values(errs).flat()[0] : 'Error al ajustar inventario');
    } finally { setSaving(false); }
  };

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="section-title">Inventario</h1>
          <p className="section-subtitle">Control de stock y movimientos de productos</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Ajustar stock</button>
      </div>

      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <div style={{
          background: '#ffebee', border: '1px solid #ef9a9a',
          borderRadius: 'var(--radius-md)', padding: '1rem 1.25rem',
          marginBottom: '1.5rem',
        }}>
          <strong style={{ color: 'var(--danger)' }}>
            ⚠️ {lowStock.length} producto(s) con stock crítico (≤ 10 unidades):
          </strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem', marginTop: '.6rem' }}>
            {lowStock.map(p => (
              <span key={p.id} className="badge badge-red">
                {p.name} — {p.stock} uds.
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="admin-toolbar">
        <select
          className="form-select"
          style={{ width: 200 }}
          value={filterType}
          onChange={e => { setFilterType(e.target.value); setPage(1); }}
        >
          <option value="">Todos los tipos</option>
          <option value="entry">Entradas</option>
          <option value="exit">Salidas</option>
          <option value="adjustment">Ajustes</option>
        </select>
      </div>

      <div className="card">
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '.9rem' }}>
          Movimientos de inventario
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Tipo</th>
                <th>Cantidad</th>
                <th>Stock antes</th>
                <th>Stock después</th>
                <th>Razón</th>
                <th>Usuario</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '3rem' }}>
                    <div className="spinner" style={{ margin: '0 auto' }} />
                  </td>
                </tr>
              ) : movements.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-2)' }}>
                    No hay movimientos registrados
                  </td>
                </tr>
              ) : movements.map(m => {
                const t = typeConfig[m.type] || { label: m.type, cls: 'badge-gray' };
                return (
                  <tr key={m.id}>
                    <td><strong>{m.product?.name}</strong></td>
                    <td><span className={`badge ${t.cls}`}>{t.label}</span></td>
                    <td style={{ fontWeight: 700, color: m.quantity > 0 ? 'var(--success)' : 'var(--danger)' }}>
                      {m.quantity > 0 ? '+' : ''}{m.quantity}
                    </td>
                    <td>{m.stock_before}</td>
                    <td style={{ fontWeight: 600 }}>{m.stock_after}</td>
                    <td style={{ fontSize: '.8rem', color: 'var(--text-2)', maxWidth: 180 }}>{m.reason}</td>
                    <td style={{ fontSize: '.8rem', color: 'var(--text-2)' }}>{m.user?.name || 'Sistema'}</td>
                    <td style={{ fontSize: '.78rem', color: 'var(--text-2)', whiteSpace: 'nowrap' }}>
                      {new Date(m.created_at).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}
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

      {/* Adjust modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Ajustar Stock</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={adjust} className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div className="form-group">
                <label className="form-label">Producto *</label>
                <select className="form-select" value={form.product_id} onChange={e => setField('product_id', e.target.value)} required>
                  <option value="">Selecciona un producto...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Stock actual: {p.stock})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Cantidad *</label>
                <input
                  className="form-input"
                  type="number"
                  placeholder="+50 para entrada, -10 para salida"
                  value={form.quantity}
                  onChange={e => setField('quantity', e.target.value)}
                  required
                />
                <span style={{ fontSize: '.78rem', color: 'var(--text-2)', marginTop: '.2rem' }}>
                  Usa valores positivos (+) para entradas y negativos (−) para salidas.
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Razón del ajuste *</label>
                <input
                  className="form-input"
                  placeholder="Compra a proveedor, merma, devolución..."
                  value={form.reason}
                  onChange={e => setField('reason', e.target.value)}
                  required
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Aplicando...' : 'Aplicar ajuste'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
