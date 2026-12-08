import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { SERVICES } from '../data/services';

export default function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    function handler(e) {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
    setDropOpen(false);
  }, [navigate]);

  function handleQuote(e) {
    e.preventDefault();
    setMenuOpen(false);
    setDropOpen(false);
    // Navigate to home then scroll to contact
    if (window.location.pathname === '/') {
      const el = document.getElementById('contact');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        const first = el.querySelector('input, select, textarea');
        if (first) first.focus();
      }
    } else {
      navigate('/#contact');
    }
  }

  return (
    <nav className="nav">
      <div className="nav__inner">
        <Link to="/" className="nav__logo" onClick={() => setMenuOpen(false)}>
          <img src="/logo.jpeg" alt="Beckmann Construction logo" />
          <span>Beckmann Construction</span>
        </Link>

        <ul className="nav__links">
          <li><NavLink to="/about">About</NavLink></li>
          <li ref={dropRef} style={{ position: 'relative' }}>
            <button
              className="nav__services-btn"
              onClick={() => setDropOpen(o => !o)}
              aria-expanded={dropOpen}
            >
              Services <span style={{ fontSize: '0.7em' }}>{dropOpen ? '▲' : '▼'}</span>
            </button>
            {dropOpen && (
              <div className="nav__dropdown" style={{ position: 'absolute', top: '100%', left: '-20px', minWidth: '240px', right: 'auto' }}>
                <div style={{ display: 'flex', flexDirection: 'column', padding: '8px 0' }}>
                  <Link to="/services" onClick={() => setDropOpen(false)} style={{ padding: '8px 20px', fontSize: '0.85rem', color: 'var(--gold)', fontWeight: 700 }}>
                    All Services →
                  </Link>
                  {SERVICES.map(s => (
                    <Link
                      key={s.slug}
                      to={`/services/${s.slug}`}
                      onClick={() => setDropOpen(false)}
                      style={{ padding: '8px 20px', fontSize: '0.9rem', color: 'var(--muted)', transition: 'color 0.15s' }}
                      onMouseEnter={e => e.target.style.color = 'var(--text)'}
                      onMouseLeave={e => e.target.style.color = 'var(--muted)'}
                    >
                      {s.title}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </li>
          <li><NavLink to="/gallery">Gallery</NavLink></li>
          <li><NavLink to="/locations">Locations</NavLink></li>
          <li><NavLink to="/blog">Blog</NavLink></li>
        </ul>

        <button className="btn btn--gold btn--sm nav__quote" onClick={handleQuote}
          style={{ padding: '8px 20px', fontSize: '0.9rem' }}>
          Get a Quote
        </button>

        <button
          className="nav__hamburger"
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span style={menuOpen ? { transform: 'translateY(7px) rotate(45deg)' } : {}} />
          <span style={menuOpen ? { opacity: 0 } : {}} />
          <span style={menuOpen ? { transform: 'translateY(-7px) rotate(-45deg)' } : {}} />
        </button>
      </div>

      {/* Mobile menu */}
      <div className={`nav__mobile ${menuOpen ? 'open' : ''}`}>
        <Link to="/" className="nav__links" onClick={() => setMenuOpen(false)}>Home</Link>
        <Link to="/about" onClick={() => setMenuOpen(false)}>About</Link>
        <Link to="/services" onClick={() => setMenuOpen(false)} style={{ color: 'var(--gold)', fontWeight: 700 }}>All Services</Link>
        {SERVICES.map(s => (
          <Link key={s.slug} to={`/services/${s.slug}`} className="sub" onClick={() => setMenuOpen(false)}>
            {s.title}
          </Link>
        ))}
        <Link to="/gallery" onClick={() => setMenuOpen(false)}>Gallery</Link>
        <Link to="/locations" onClick={() => setMenuOpen(false)}>Locations</Link>
        <Link to="/blog" onClick={() => setMenuOpen(false)}>Blog</Link>
        <button onClick={handleQuote} style={{ background: 'var(--gold)', color: '#0b0a08', borderRadius: 4, marginTop: 8, fontWeight: 700 }}>
          Get a Quote
        </button>
      </div>
    </nav>
  );
}
