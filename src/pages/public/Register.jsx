import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './Auth.css';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '', community: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      await register(form);
      toast.success('¡Cuenta creada exitosamente!');
      navigate('/catalogo');
    } catch (err) {
      const errs = err.response?.data?.errors || {};
      setErrors(errs);
      if (!Object.keys(errs).length) toast.error(err.response?.data?.message || 'Error al registrarse');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: '480px' }}>
        <div className="auth-header">
          <div className="auth-logo">+</div>
          <h1>Crear Cuenta</h1>
          <p>Únete a la plataforma MedicinaIndígena</p>
        </div>
        <form onSubmit={submit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Nombre completo</label>
            <input className="form-input" name="name" placeholder="Tu nombre" value={form.name} onChange={handle} required />
            {errors.name && <span className="form-error">{errors.name[0]}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Correo electrónico</label>
            <input className="form-input" type="email" name="email" placeholder="correo@ejemplo.com" value={form.email} onChange={handle} required />
            {errors.email && <span className="form-error">{errors.email[0]}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Comunidad (opcional)</label>
            <input className="form-input" name="community" placeholder="Tu comunidad indígena" value={form.community} onChange={handle} />
          </div>
          <div className="form-group">
            <label className="form-label">Teléfono (opcional)</label>
            <input className="form-input" name="phone" placeholder="300 000 0000" value={form.phone} onChange={handle} />
          </div>
          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input className="form-input" type="password" name="password" placeholder="Mínimo 8 caracteres" value={form.password} onChange={handle} required />
            {errors.password && <span className="form-error">{errors.password[0]}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Confirmar contraseña</label>
            <input className="form-input" type="password" name="password_confirmation" placeholder="Repite la contraseña" value={form.password_confirmation} onChange={handle} required />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
          </button>
        </form>
        <p className="auth-footer">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </div>
    </div>
  );
}
