import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './Auth.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const user = await login(form);
      toast.success(`Bienvenido, ${user.name.split(' ')[0]}`);
      navigate(user.role?.slug === 'admin' ? '/admin' : '/catalogo');
    } catch (err) {
      const errs = err.response?.data?.errors || {};
      setErrors(errs);
      if (!Object.keys(errs).length) toast.error(err.response?.data?.message || 'Error al iniciar sesión');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">+</div>
          <h1>Iniciar Sesión</h1>
          <p>Accede a tu cuenta de MedicinaIndígena</p>
        </div>
        <form onSubmit={submit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Correo electrónico</label>
            <input className="form-input" type="email" name="email" placeholder="correo@ejemplo.com" value={form.email} onChange={handle} required />
            {errors.email && <span className="form-error">{errors.email[0]}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input className="form-input" type="password" name="password" placeholder="••••••••" value={form.password} onChange={handle} required />
            {errors.password && <span className="form-error">{errors.password[0]}</span>}
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Ingresando...' : 'Iniciar Sesión'}
          </button>
        </form>
        <div className="auth-divider">
          <div className="demo-accounts">
            <p><strong>Cuentas demo:</strong></p>
            <p>Admin: admin@medicinalindigena.com / admin123</p>
            <p>Cliente: maria@cliente.com / cliente123</p>
          </div>
        </div>
        <p className="auth-footer">¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link></p>
      </div>
    </div>
  );
}
