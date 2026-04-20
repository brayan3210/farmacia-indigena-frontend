import { useEffect, useState, useCallback } from 'react';
import { productsApi } from '../../api/endpoints';
import ProductCard from '../../components/common/ProductCard';
import './Catalog.css';

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: '', min_price: '', max_price: '' });
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== '')) };
      const { data } = await productsApi.list(params);
      setProducts(data.data);
      setMeta({ total: data.total, lastPage: data.last_page, from: data.from, to: data.to });
    } finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    productsApi.categories().then(r => setCategories(r.data));
  }, []);

  const handleFilter = (key, val) => {
    setFilters(f => ({ ...f, [key]: val }));
    setPage(1);
  };

  return (
    <div className="catalog-page">
      <div className="container">
        <div className="catalog-header">
          <div>
            <h1 className="section-title">Catálogo de Medicamentos</h1>
            {meta.total != null && <p className="section-subtitle">{meta.total} productos disponibles</p>}
          </div>
        </div>

        <div className="catalog-layout">
          {/* Sidebar filters */}
          <aside className="catalog-filters">
            <h3>Filtros</h3>
            <div className="filter-group">
              <label className="form-label">Buscar</label>
              <input
                className="form-input"
                placeholder="Nombre, marca..."
                value={filters.search}
                onChange={e => handleFilter('search', e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label className="form-label">Categoría</label>
              <select className="form-select" value={filters.category} onChange={e => handleFilter('category', e.target.value)}>
                <option value="">Todas</option>
                {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div className="filter-group">
              <label className="form-label">Precio mínimo</label>
              <input className="form-input" type="number" placeholder="$0" value={filters.min_price} onChange={e => handleFilter('min_price', e.target.value)} />
            </div>
            <div className="filter-group">
              <label className="form-label">Precio máximo</label>
              <input className="form-input" type="number" placeholder="Sin límite" value={filters.max_price} onChange={e => handleFilter('max_price', e.target.value)} />
            </div>
            <button className="btn btn-ghost btn-full btn-sm" onClick={() => { setFilters({ search: '', category: '', min_price: '', max_price: '' }); setPage(1); }}>
              Limpiar filtros
            </button>
          </aside>

          {/* Grid */}
          <div className="catalog-main">
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
                <div className="spinner" />
              </div>
            ) : products.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h3>No se encontraron productos</h3>
                <p>Prueba con otros filtros de búsqueda</p>
              </div>
            ) : (
              <div className="products-grid">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            )}

            {meta.lastPage > 1 && (
              <div className="pagination">
                <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>←</button>
                {Array.from({ length: meta.lastPage }, (_, i) => i + 1).map(n => (
                  <button key={n} className={`page-btn ${n === page ? 'active' : ''}`} onClick={() => setPage(n)}>{n}</button>
                ))}
                <button className="page-btn" disabled={page === meta.lastPage} onClick={() => setPage(p => p + 1)}>→</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
