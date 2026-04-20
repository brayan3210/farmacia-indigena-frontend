import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../api/endpoints';
import toast from 'react-hot-toast';
import './AdminTable.css';

function formatPrice(p) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(p);
}

const emptyForm = {
  name: '', category_id: '', price: '', stock: '',
  description: '', unit: '', brand: '',
  status: 'active', requires_prescription: false,
};

export default function Products() {
  const [products, setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [saving, setSaving]       = useState(false);
  const [search, setSearch]       = useState('');
  const [page, setPage]           = useState(1);
  const [lastPage, setLastPage]   = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page };
      if (search) params.search = search;
      const [prodRes, catRes] = await Promise.all([
        adminApi.products(params),
        adminApi.adminCategories(),
      ]);
      setProducts(prodRes.data.data);
      setLastPage(prodRes.data.last_page);
      setCategories(catRes.data);
    } finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview(null);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name, category_id: p.category_id, price: p.price,
      stock: p.stock, description: p.description || '',
      unit: p.unit || '', brand: p.brand || '',
      status: p.status, requires_prescription: p.requires_prescription,
    });
    setImageFile(null);
    setImagePreview(p.image_url || null);
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditing(null); setImageFile(null); setImagePreview(null); };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let productId;
      if (editing) {
        await adminApi.updateProduct(editing.id, form);
        productId = editing.id;
        toast.success('Producto actualizado');
      } else {
        const res = await adminApi.createProduct(form);
        productId = res.data.id;
        toast.success('Producto creado');
      }
      if (imageFile) {
        await adminApi.uploadProductImage(productId, imageFile);
      }
      closeModal();
      load();
    } catch (err) {
      const errs = err.response?.data?.errors;
      toast.error(errs ? Object.values(errs).flat()[0] : 'Error al guardar');
    } finally { setSaving(false); }
  };

  const deactivate = async (id) => {
    if (!window.confirm('¿Desactivar este producto?')) return;
    await adminApi.deleteProduct(id);
    toast.success('Producto desactivado');
    load();
  };

  const setField = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const stockColor = (stock) => stock <= 5
    ? 'var(--danger)' : stock <= 10
    ? 'var(--warning)' : 'inherit';

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="section-title">Productos</h1>
          <p className="section-subtitle">Gestión del catálogo de medicamentos</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Nuevo producto</button>
      </div>

      <div className="admin-toolbar">
        <input
          className="form-input"
          style={{ maxWidth: 320 }}
          placeholder="🔍 Buscar por nombre o marca..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem' }}>
                    <div className="spinner" style={{ margin: '0 auto' }} />
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-2)' }}>
                    No se encontraron productos
                  </td>
                </tr>
              ) : products.map(p => (
                <tr key={p.id}>
                  <td>
                    <strong style={{ display: 'block' }}>{p.name}</strong>
                    {p.brand && <span style={{ fontSize: '.75rem', color: 'var(--text-3)' }}>{p.brand} · {p.unit}</span>}
                    {p.requires_prescription && (
                      <span className="badge badge-orange" style={{ marginTop: '.2rem', fontSize: '.65rem' }}>Rx</span>
                    )}
                  </td>
                  <td>{p.category?.name || '-'}</td>
                  <td style={{ fontWeight: 700 }}>{formatPrice(p.price)}</td>
                  <td>
                    <span style={{ fontWeight: 700, color: stockColor(p.stock) }}>
                      {p.stock}
                    </span>
                    {p.stock <= 10 && p.status !== 'inactive' && (
                      <span style={{ marginLeft: '.4rem', fontSize: '.7rem', color: 'var(--danger)' }}>⚠️</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${p.status === 'active' ? 'badge-green' : p.status === 'out_of_stock' ? 'badge-orange' : 'badge-gray'}`}>
                      {p.status === 'active' ? 'Activo' : p.status === 'out_of_stock' ? 'Agotado' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '.5rem' }}>
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)}>Editar</button>
                      {p.status !== 'inactive' && (
                        <button className="btn btn-danger btn-sm" onClick={() => deactivate(p.id)}>Desactivar</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {lastPage > 1 && (
          <div className="pagination" style={{ padding: '1rem 1.5rem' }}>
            <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>←</button>
            {Array.from({ length: lastPage }, (_, i) => i + 1).map(n => (
              <button key={n} className={`page-btn ${n === page ? 'active' : ''}`} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button className="page-btn" disabled={page === lastPage} onClick={() => setPage(p => p + 1)}>→</button>
          </div>
        )}
      </div>

      {/* ── Modal ── */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? 'Editar Producto' : 'Nuevo Producto'}</h2>
              <button className="btn btn-ghost btn-icon" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={save} className="modal-body">
              <div className="form-grid">
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Nombre del medicamento *</label>
                  <input className="form-input" value={form.name} onChange={e => setField('name', e.target.value)} required placeholder="Acetaminofén 500mg" />
                </div>

                <div className="form-group">
                  <label className="form-label">Categoría *</label>
                  <select className="form-select" value={form.category_id} onChange={e => setField('category_id', e.target.value)} required>
                    <option value="">Selecciona una categoría...</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Estado</label>
                  <select className="form-select" value={form.status} onChange={e => setField('status', e.target.value)}>
                    <option value="active">Activo</option>
                    <option value="inactive">Inactivo</option>
                    <option value="out_of_stock">Agotado</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Precio (COP) *</label>
                  <input className="form-input" type="number" min="0" step="100" value={form.price} onChange={e => setField('price', e.target.value)} required placeholder="5000" />
                </div>

                <div className="form-group">
                  <label className="form-label">Stock *</label>
                  <input className="form-input" type="number" min="0" value={form.stock} onChange={e => setField('stock', e.target.value)} required placeholder="100" />
                </div>

                <div className="form-group">
                  <label className="form-label">Marca</label>
                  <input className="form-input" value={form.brand} onChange={e => setField('brand', e.target.value)} placeholder="Genfar, Pfizer..." />
                </div>

                <div className="form-group">
                  <label className="form-label">Presentación / Unidad</label>
                  <input className="form-input" value={form.unit} onChange={e => setField('unit', e.target.value)} placeholder="caja x 10, frasco 120ml..." />
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Descripción</label>
                  <textarea className="form-textarea" value={form.description} onChange={e => setField('description', e.target.value)} placeholder="Descripción del medicamento, indicaciones generales..." />
                </div>

                <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '.6rem' }}>
                  <input type="checkbox" id="rx" checked={form.requires_prescription} onChange={e => setField('requires_prescription', e.target.checked)} style={{ width: 'auto', accentColor: 'var(--primary)' }} />
                  <label htmlFor="rx" className="form-label" style={{ margin: 0, cursor: 'pointer' }}>Requiere prescripción médica (Rx)</label>
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Imagen del producto</label>
                  {imagePreview && (
                    <img src={imagePreview} alt="preview" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, marginBottom: '.5rem', border: '1px solid var(--border)' }} />
                  )}
                  <input type="file" accept="image/*" onChange={handleImageChange} className="form-input" style={{ padding: '.45rem' }} />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
