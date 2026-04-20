import { useEffect, useState } from 'react';
import { profileApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', community: '', phone: '', address: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    profileApi.get().then(r => {
      const { name, profile } = r.data;
      setForm({ name, community: profile?.community || '', phone: profile?.phone || '', address: profile?.address || '' });
    });
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await profileApi.update(form);
      toast.success('Perfil actualizado');
    } catch { toast.error('Error al guardar'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container" style={{ maxWidth: 600 }}>
        <h1 className="section-title" style={{ marginBottom: '2rem' }}>Mi Perfil</h1>
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '2rem' }}>
            <div style={{ width: 56, height: 56, background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '1.4rem' }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <strong>{user?.name}</strong>
              <p style={{ fontSize: '.85rem', color: 'var(--text-2)' }}>{user?.email}</p>
            </div>
          </div>
          <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div className="form-group">
              <label className="form-label">Nombre</label>
              <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Comunidad</label>
              <input className="form-input" value={form.community} onChange={e => setForm(f => ({ ...f, community: e.target.value }))} placeholder="Tu comunidad" />
            </div>
            <div className="form-group">
              <label className="form-label">Teléfono</label>
              <input className="form-input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="300 000 0000" />
            </div>
            <div className="form-group">
              <label className="form-label">Dirección</label>
              <textarea className="form-textarea" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Vereda, municipio..." />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
