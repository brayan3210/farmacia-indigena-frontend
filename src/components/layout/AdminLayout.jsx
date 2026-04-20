import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './AdminLayout.css';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Sesión cerrada');
    navigate('/');
  };

  const navItems = [
    { to: '/admin', label: '📊 Dashboard', end: true },
    { to: '/admin/productos', label: '💊 Productos' },
    { to: '/admin/ordenes', label: '📦 Órdenes' },
    { to: '/admin/inventario', label: '🗃️ Inventario' },
  ];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">+</div>
          <span>Farmacia <span className="admin-brand-gold">Indígena</span></span>
        </div>
        <nav className="admin-nav">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <span className="admin-user-info">{user?.name}</span>
          <button onClick={handleLogout} className="btn btn-ghost btn-sm btn-full">Salir</button>
        </div>
      </aside>
      <div className="admin-main">
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
