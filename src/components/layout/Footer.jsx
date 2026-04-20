import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            <div className="footer-logo-icon">+</div>
            <span>Farmacia <span className="footer-logo-gold">Indígena</span></span>
          </div>
          <p>Plataforma digital especializada en el acceso a medicamentos de calidad para comunidades indígenas de Colombia.</p>
          <div className="footer-social">
            <span className="social-btn">F</span>
            <span className="social-btn">T</span>
            <span className="social-btn">I</span>
          </div>
        </div>

        <div className="footer-col">
          <h4>PLATAFORMA</h4>
          <Link to="/catalogo">Catálogo</Link>
          <Link to="/registro">Registro</Link>
          <Link to="/login">Iniciar sesión</Link>
        </div>

        <div className="footer-col">
          <h4>COMUNIDADES</h4>
          <span>Wayuu</span>
          <span>Arhuaca</span>
          <span>Emberá</span>
          <span>Nasa</span>
        </div>

        <div className="footer-col footer-col-contact">
          <h4>CONTACTO</h4>
          <span><span className="footer-contact-icon">📍</span> Bogotá, Colombia</span>
          <span><span className="footer-contact-icon">📞</span> +57 (601) 800-1234</span>
          <span><span className="footer-contact-icon">✉️</span> contacto@farmaciaindigena.co</span>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 Farmacia Indígena. Todos los derechos reservados.</p>
        <div className="footer-bottom-links">
          <span>Política de Privacidad</span>
          <span>Términos de Uso</span>
        </div>
      </div>
    </footer>
  );
}
