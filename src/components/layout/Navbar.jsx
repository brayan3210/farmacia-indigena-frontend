import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import './Navbar.css';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast.success('Sesión cerrada');
    navigate('/');
  };

  const scrollTo = (id) => (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      setMenuOpen(false);
    }
  };

  return (
    <>
      <header className={`navbar${scrolled ? ' scrolled' : ''}`}>
        <div className="container navbar-inner">
          <Link to="/" className="navbar-brand">
            <div className="brand-icon-box">+</div>
            <span>Farmacia <span className="brand-gold">Indígena</span></span>
          </Link>

          <nav className="navbar-links">
            <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Inicio</NavLink>
            <a href="/#servicios" className="nav-link" onClick={scrollTo('servicios')}>Servicios</a>
            <a href="/#proceso" className="nav-link" onClick={scrollTo('proceso')}>Proceso</a>
            <NavLink to="/catalogo" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Catálogo</NavLink>
            <a href="/#contacto" className="nav-link" onClick={scrollTo('contacto')}>Contacto</a>
          </nav>

          <div className="navbar-actions">
            {user ? (
              <>
                {!isAdmin() && (
                  <Link to="/carrito" className="cart-btn">
                    🛒
                    {cart.count > 0 && <span className="cart-badge">{cart.count}</span>}
                  </Link>
                )}
                {isAdmin() ? (
                  <Link to="/admin" className="btn-nav-gold">Panel Admin</Link>
                ) : (
                  <div className="user-menu">
                    <span className="user-name">Hola, {user.name.split(' ')[0]}</span>
                    <div className="user-dropdown">
                      <Link to="/pedidos">Mis Pedidos</Link>
                      <Link to="/perfil">Mi Perfil</Link>
                      <button onClick={handleLogout}>Cerrar sesión</button>
                    </div>
                  </div>
                )}
                {isAdmin() && (
                  <button onClick={handleLogout} className="btn-nav-ghost">Salir</button>
                )}
              </>
            ) : (
              <>
                <Link to="/login" className="btn-nav-ghost">Iniciar sesión</Link>
                <Link to="/registro" className="btn-nav-gold">Registrarse</Link>
              </>
            )}
          </div>

          <button
            className={`hamburger${menuOpen ? ' open' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menú"
          >
            <span /><span /><span />
          </button>
        </div>
      </header>

      <div className={`mobile-overlay${menuOpen ? ' active' : ''}`} onClick={() => setMenuOpen(false)} />
      <div className={`mobile-drawer${menuOpen ? ' open' : ''}`}>
        <div className="mobile-drawer-header">
          <div className="navbar-brand">
            <div className="brand-icon-box">+</div>
            <span>Farmacia <span className="brand-gold">Indígena</span></span>
          </div>
        </div>
        <nav className="mobile-nav">
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>Inicio</NavLink>
          <a href="/#servicios" onClick={scrollTo('servicios')}>Servicios</a>
          <a href="/#proceso" onClick={scrollTo('proceso')}>Proceso</a>
          <NavLink to="/catalogo" onClick={() => setMenuOpen(false)}>Catálogo</NavLink>
          <a href="/#contacto" onClick={scrollTo('contacto')}>Contacto</a>
        </nav>
        <div className="mobile-actions">
          {user ? (
            <>
              {!isAdmin() && (
                <Link to="/carrito" onClick={() => setMenuOpen(false)} className="btn btn-outline btn-full">
                  🛒 Carrito {cart.count > 0 ? `(${cart.count})` : ''}
                </Link>
              )}
              {isAdmin() && (
                <Link to="/admin" onClick={() => setMenuOpen(false)} className="btn btn-primary btn-full">Panel Admin</Link>
              )}
              <button onClick={handleLogout} className="btn btn-ghost btn-full">Cerrar sesión</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="btn btn-outline btn-full">Iniciar sesión</Link>
              <Link to="/registro" onClick={() => setMenuOpen(false)} className="btn btn-gold btn-full">Registrarse</Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
