import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Landing.css';

// ── SVG Decorations ───────────────────────────────────────────────────
function IndigenousDiamond({ size = 80, className = '' }) {
  const id = className.replace(/\s/g, '-');
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" className={`indigenous-diamond ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`dg-a-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D4A843" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#5DADE2" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={`dg-b-${id}`} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#5DADE2" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#D4A843" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      <rect x="30" y="30" width="20" height="20" rx="2"
        fill="none" stroke={`url(#dg-a-${id})`} strokeWidth="1.5"
        transform="rotate(45 40 40)" />
      <rect x="20" y="20" width="40" height="40" rx="3"
        fill="none" stroke={`url(#dg-b-${id})`} strokeWidth="1.5"
        transform="rotate(45 40 40)" />
      <rect x="8" y="8" width="64" height="64" rx="4"
        fill="none" stroke={`url(#dg-a-${id})`} strokeWidth="1"
        transform="rotate(45 40 40)" />
      <rect x="38" y="38" width="4" height="4" rx="1"
        fill={`url(#dg-a-${id})`} transform="rotate(45 40 40)" />
    </svg>
  );
}

function ZigzagDivider() {
  return (
    <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="zigzag-divider" aria-hidden="true">
      <polyline
        points="0,20 60,4 120,36 180,4 240,36 300,4 360,36 420,4 480,36 540,4 600,36 660,4 720,36 780,4 840,36 900,4 960,36 1020,4 1080,36 1140,4 1200,20"
        fill="none" stroke="#D4A843" strokeWidth="2" strokeOpacity="0.45"
      />
    </svg>
  );
}

// ── Hooks ─────────────────────────────────────────────────────────────
function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function useCountUp(target, duration = 1700, active = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    const numTarget = parseInt(String(target).replace(/\D/g, ''), 10);
    if (!numTarget) return;
    const start = performance.now();
    const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const frame = (now) => {
      const p = Math.min((now - start) / duration, 1);
      setCount(Math.round(ease(p) * numTarget));
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }, [active, target, duration]);
  const suffix = String(target).replace(/[\d,]/g, '');
  return count.toLocaleString() + suffix;
}

// ── Data ──────────────────────────────────────────────────────────────
const STATS = [
  { icon: '📍', value: '500+', label: 'Comunidades atendidas' },
  { icon: '💊', value: '100+', label: 'Medicamentos disponibles' },
  { icon: '❤️', value: '10000+', label: 'Familias beneficiadas' },
  { icon: '⭐', value: '98%',  label: 'Satisfacción clientes', gold: true },
];

const FEATURES = [
  {
    icon: '🛡️',
    title: 'Medicamentos Certificados',
    desc: 'Todos nuestros productos cuentan con registro INVIMA vigente, garantizando calidad y seguridad para tu comunidad.',
    tags: ['Registro INVIMA', 'Control de calidad', 'Trazabilidad completa'],
    dark: true,
  },
  {
    icon: '🚚',
    title: 'Envío a Comunidades',
    desc: 'Logística especializada que llega a las comunidades indígenas más remotas de Colombia con cobertura nacional.',
    tags: ['Cobertura nacional', 'Logística especializada', 'Entrega programada'],
    dark: false,
  },
  {
    icon: '🌿',
    title: 'Medicina Tradicional',
    desc: 'Catálogo con productos de medicina indígena ASOMOHANES certificados, respetando el conocimiento ancestral.',
    tags: ['Medicina ancestral', 'ASOMOHANES', 'Certificación especial'],
    dark: false,
  },
  {
    icon: '🔒',
    title: 'Pago Seguro',
    desc: 'Proceso de pago protegido con múltiples métodos disponibles y opciones de facturación para entidades y comunidades.',
    tags: ['Encriptación SSL', 'Múltiples métodos', 'Facturación para entidades'],
    dark: false,
  },
];

const STEPS = [
  {
    num: '01',
    icon: '📋',
    title: 'Regístrate',
    desc: 'Crea tu cuenta gratis con los datos de tu comunidad. Solo toma unos minutos, sin costo alguno.',
  },
  {
    num: '02',
    icon: '🛒',
    title: 'Elige tus productos',
    desc: 'Navega por nuestro catálogo certificado INVIMA y agrega los medicamentos que necesita tu comunidad.',
  },
  {
    num: '03',
    icon: '🚀',
    title: 'Recibe en tu territorio',
    desc: 'Confirmamos tu pedido y lo enviamos con logística especializada directamente a tu comunidad.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Marisol Yalanda',
    role: 'Médica tradicional, Comunidad Nasa',
    text: 'Gracias a Farmacia Indígena podemos acceder a medicamentos certificados sin tener que viajar horas. El servicio es rápido y confiable.',
    avatar: 'M',
  },
  {
    name: 'Carlos Muchavisoy',
    role: 'Líder comunitario, Inga del Putumayo',
    text: 'La plataforma es muy fácil de usar. Pedimos los medicamentos para toda la comunidad y llegan sin problemas. Excelente logística.',
    avatar: 'C',
  },
  {
    name: 'Ana Wayuu',
    role: 'Promotora de salud, La Guajira',
    text: 'Encontramos los productos de medicina indígena ASOMOHANES junto con los convencionales. Todo en un solo lugar, muy práctico.',
    avatar: 'A',
  },
];

// ── Stat Item with count-up ───────────────────────────────────────────
function StatItem({ icon, value, label, gold, active }) {
  const displayed = useCountUp(value, 1600, active);
  return (
    <div className={`stat-item${gold ? ' stat-item-gold' : ''}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-value">{displayed}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

// ── Landing Page ──────────────────────────────────────────────────────
export default function Landing() {
  const [statsRef, statsInView]             = useInView(0.2);
  const [featuresRef, featuresInView]       = useInView(0.08);
  const [stepsRef, stepsInView]             = useInView(0.08);
  const [testimonialsRef, testimonialsInView] = useInView(0.08);
  const [ctaRef, ctaInView]                 = useInView(0.15);

  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const obs = new IntersectionObserver(
      (entries) => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); }
      }),
      { threshold: 0.1 }
    );
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <div className="landing">

      {/* ── Hero ────────────────────────────────────────────── */}
      <section id="inicio" className="hero">
        <div className="hero-bg" />
        <div className="hero-diamonds" aria-hidden="true">
          <IndigenousDiamond size={220} className="hero-diamond hero-d1" />
          <IndigenousDiamond size={130} className="hero-diamond hero-d2" />
          <IndigenousDiamond size={170} className="hero-diamond hero-d3" />
        </div>

        <div className="container hero-inner">
          <div className="hero-content">
            <div className="hero-eyebrow reveal">
              <span className="hero-eyebrow-dot" />
              Salud para todas las comunidades
            </div>
            <h1 className="hero-title reveal" style={{ '--delay': '.08s' }}>
              Medicamentos esenciales<br />
              al alcance de tu
              <span className="hero-title-accent"> comunidad<br />indígena</span>
            </h1>
            <p className="hero-desc reveal" style={{ '--delay': '.16s' }}>
              Plataforma digital especializada en el acceso a medicamentos
              certificados INVIMA para comunidades indígenas de Colombia.
              Rápido, seguro y con logística que llega a tu territorio.
            </p>
            <div className="hero-cta reveal" style={{ '--delay': '.24s' }}>
              <Link to="/catalogo" className="btn btn-gold btn-xl">Ver Catálogo →</Link>
              <Link to="/registro" className="btn btn-outline-white btn-lg">Registrarse Gratis</Link>
            </div>
            <div className="hero-trust reveal" style={{ '--delay': '.32s' }}>
              <div className="hero-avatars">
                <span className="hav">A</span>
                <span className="hav">W</span>
                <span className="hav">M</span>
                <span className="hav">N</span>
              </div>
              <span>+500 comunidades confían en nosotros</span>
            </div>
          </div>

          <div className="hero-visual reveal" style={{ '--delay': '.1s' }}>
            <div className="hero-card">
              <div className="hero-card-glow" />
              <div className="hero-card-body">
                <div className="hero-icon-ring">
                  <span>💊</span>
                </div>
                <div className="hero-pills-row">
                  <span className="hpill hpill-blue">INVIMA ✓</span>
                  <span className="hpill hpill-gold">+100 productos</span>
                  <span className="hpill hpill-muted">Envío nacional</span>
                </div>
              </div>

              <div className="hero-float hf-top">
                <div className="hf-check">✓</div>
                <div>
                  <p className="hf-title">Entrega Confirmada</p>
                  <p className="hf-sub">Sierra Nevada · Hoy</p>
                </div>
              </div>

              <div className="hero-float hf-bottom">
                <div className="hf-icon">🛡️</div>
                <div>
                  <p className="hf-title">Productos Certificados</p>
                  <p className="hf-sub">Registro INVIMA vigente</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ZigzagDivider />
      </section>

      {/* ── Stats Bar ──────────────────────────────────────── */}
      <section className="stats-section" ref={statsRef}>
        <div className="container stats-grid">
          {STATS.map(s => (
            <StatItem key={s.label} {...s} active={statsInView} />
          ))}
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────── */}
      <section id="servicios" className="features-section" ref={featuresRef}>
        <div className="container">
          <div className="section-header reveal">
            <div className="section-pill">
              <span className="pill-dot" />
              NUESTROS SERVICIOS
            </div>
            <h2 className="section-h2">¿Por qué elegirnos?</h2>
            <div className="section-bar" />
            <p className="section-sub">
              Comprometidos con la salud y el bienestar de las comunidades
              indígenas de Colombia, con estándares de calidad certificados.
            </p>
          </div>

          <div className="features-grid">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className={`feature-card reveal${f.dark ? ' feature-card-dark' : ''}`}
                style={{ '--delay': `${i * 0.1}s` }}
              >
                <div className={`feature-icon-box${f.dark ? ' feature-icon-dark' : ''}`}>
                  {f.icon}
                </div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
                <ul className="feature-tags">
                  {f.tags.map(t => (
                    <li key={t} className={`feature-tag${f.dark ? ' feature-tag-dark' : ''}`}>✓ {t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Steps ──────────────────────────────────────────── */}
      <section id="proceso" className="steps-section" ref={stepsRef}>
        <div className="steps-deco" aria-hidden="true">
          <IndigenousDiamond size={200} className="sdeco sdeco-1" />
          <IndigenousDiamond size={110} className="sdeco sdeco-2" />
        </div>
        <div className="container">
          <div className="section-header reveal">
            <div className="section-pill section-pill-light">
              <span className="pill-dot" />
              PROCESO SIMPLE
            </div>
            <h2 className="section-h2 section-h2-white">¿Cómo funciona?</h2>
            <div className="section-bar section-bar-gold" />
            <p className="section-sub section-sub-light">
              En tres pasos sencillos, tu comunidad accede a los medicamentos que necesita.
            </p>
          </div>

          <div className="steps-grid">
            {STEPS.map((step, i) => (
              <div
                key={step.num}
                className="step-card reveal"
                style={{ '--delay': `${i * 0.15}s` }}
              >
                <div className="step-num">{step.num}</div>
                <div className="step-icon">{step.icon}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-desc">{step.desc}</p>
                {i < STEPS.length - 1 && <div className="step-connector" aria-hidden="true">→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ───────────────────────────────────── */}
      <section id="testimonios" className="testimonials-section" ref={testimonialsRef}>
        <div className="container">
          <div className="section-header reveal">
            <div className="section-pill">
              <span className="pill-dot" />
              TESTIMONIOS
            </div>
            <h2 className="section-h2">Lo que dicen nuestras comunidades</h2>
            <div className="section-bar" />
          </div>

          <div className="testimonials-grid">
            {TESTIMONIALS.map((t, i) => (
              <div
                key={t.name}
                className="testimonial-card reveal"
                style={{ '--delay': `${i * 0.12}s` }}
              >
                <div className="testimonial-stars">{'⭐'.repeat(5)}</div>
                <p className="testimonial-text">"{t.text}"</p>
                <div className="testimonial-author">
                  <span className="testimonial-av">{t.avatar}</span>
                  <div>
                    <p className="testimonial-name">{t.name}</p>
                    <p className="testimonial-role">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────── */}
      <section id="contacto" className="cta-section" ref={ctaRef}>
        <div className="cta-deco" aria-hidden="true">
          <IndigenousDiamond size={160} className="cdeco cdeco-1" />
          <IndigenousDiamond size={95} className="cdeco cdeco-2" />
        </div>
        <div className="container">
          <div className={`cta-box reveal${ctaInView ? ' revealed' : ''}`}>
            <div className="cta-badge">✦ Únete hoy ✦</div>
            <h2 className="cta-title">¿Listo para acceder a<br />medicamentos esenciales?</h2>
            <p className="cta-desc">
              Regístrate gratis y conecta tu comunidad con la salud que merece.
              Sin costos ocultos, con soporte personalizado.
            </p>
            <div className="cta-checks">
              <span>✓ Sin costo de registro</span>
              <span>✓ Envío a todo el país</span>
              <span>✓ Soporte 24/7</span>
              <span>✓ Productos certificados INVIMA</span>
            </div>
            <div className="cta-btns">
              <Link to="/registro" className="btn btn-gold btn-xl cta-pulse">Crear cuenta gratis</Link>
              <Link to="/catalogo" className="btn btn-outline-white btn-lg">Ver catálogo</Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
