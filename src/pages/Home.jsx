import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SERVICES } from '../data/services';
import { imgUrl, HERO_PHOTOS } from '../data/photos';

const STATS = [
  { num: '500+', label: 'Projects Completed' },
  { num: '15+', label: 'Years in Business' },
  { num: '1', label: 'Point of Contact' },
  { num: '4', label: 'Regions Served' },
];

function HeroSlideshow() {
  const [active, setActive] = useState(0);
  const timerRef = useRef(null);

  function start() {
    timerRef.current = setInterval(() => {
      setActive(a => (a + 1) % HERO_PHOTOS.length);
    }, 5000);
  }

  useEffect(() => {
    start();
    return () => clearInterval(timerRef.current);
  }, []);

  function goTo(i) {
    clearInterval(timerRef.current);
    setActive(i);
    start();
  }

  return (
    <section className="hero">
      {HERO_PHOTOS.map((photo, i) => (
        <div key={photo.id} className={`hero__slide ${i === active ? 'active' : ''}`}>
          <img
            src={imgUrl(photo.pid, i === active ? 'hero' : 'card')}
            alt={photo.alt}
            loading={i === 0 ? 'eager' : 'lazy'}
          />
        </div>
      ))}
      <div className="hero__overlay" />
      <div className="hero__content">
        <p className="hero__eyebrow">Greater Boston · North Shore · Southern NH · Southern ME</p>
        <h1 className="hero__title">
          Complete Site Packages,<br />
          <span className="gold">Excavation & Underground Utilities</span>
        </h1>
        <p className="hero__sub">
          One contractor, one point of contact — from the first dig to final grade.
        </p>
        <div className="hero__actions">
          <a href="#contact" className="btn btn--gold" onClick={e => {
            e.preventDefault();
            const el = document.getElementById('contact');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
              setTimeout(() => {
                const first = el.querySelector('input, select, textarea');
                if (first) first.focus();
              }, 400);
            }
          }}>
            Get a Free Estimate
          </a>
          <Link to="/services" className="btn btn--outline">View All Services</Link>
        </div>
      </div>
      <div className="hero__dots">
        {HERO_PHOTOS.map((_, i) => (
          <button
            key={i}
            className={`hero__dot ${i === active ? 'active' : ''}`}
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const navigate = useNavigate();

  return (
    <main className="page">
      <HeroSlideshow />

      {/* Stats strip */}
      <div className="stats">
        {STATS.map(s => (
          <div key={s.label} className="stat">
            <div className="stat__num">{s.num}</div>
            <div className="stat__label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Intro */}
      <section className="section">
        <div className="container">
          <div style={{ maxWidth: 720 }}>
            <p style={{ color: 'var(--gold)', fontFamily: 'Bebas Neue', letterSpacing: '0.1em', marginBottom: 8 }}>
              WHO WE ARE
            </p>
            <h2 style={{ marginBottom: 16 }}>One Point of Contact<br />for the Entire Site</h2>
            <p style={{ color: 'var(--muted)', lineHeight: 1.75, marginBottom: 16 }}>
              Beckmann Construction handles excavation, underground utilities, foundations,
              drainage, retaining walls, and site preparation — coordinating every phase so
              you don't have to manage multiple subs. We work directly with builders,
              developers, and homeowners throughout Greater Boston and beyond.
            </p>
            <p style={{ color: 'var(--muted)', lineHeight: 1.75 }}>
              Concrete flatwork and foundation walls are handled by our trusted concrete
              subcontractor, while all earthwork, utilities, and site prep are self-performed
              by our own crew.
            </p>
          </div>
        </div>
      </section>

      {/* Services grid */}
      <section className="section section--dark">
        <div className="container">
          <p style={{ color: 'var(--gold)', fontFamily: 'Bebas Neue', letterSpacing: '0.1em', marginBottom: 8 }}>
            WHAT WE DO
          </p>
          <h2 style={{ marginBottom: 32 }}>Our Services</h2>
          <div className="service-grid">
            {SERVICES.filter(s => !s.pending).map(s => (
              <Link key={s.slug} to={`/services/${s.slug}`} className="service-card">
                <div className="service-card__img">
                  <img
                    src={imgUrl(s.cardPhotoId, 'card')}
                    alt={s.title}
                    loading="lazy"
                  />
                </div>
                <div className="service-card__body">
                  <h3 className="service-card__title">{s.title}</h3>
                  <p className="service-card__desc">{s.shortDesc}</p>
                  <span className="service-card__link">Learn More →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Beckmann */}
      <section className="section">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: 24 }}>
            {[
              { icon: '📋', title: 'One Point of Contact', body: 'You deal with Thomas directly — not a dispatcher. One phone call covers every phase of your site work.' },
              { icon: '🏗️', title: 'Self-Performed Earthwork', body: 'All excavation, utilities, grading, and drainage is done by our own crew — no subs for the dirt work.' },
              { icon: '🤝', title: 'Trusted Concrete Partner', body: 'Foundations and flatwork are poured by our long-standing concrete subcontractor, vetted over hundreds of projects.' },
              { icon: '📍', title: 'Regional Expertise', body: 'Deep knowledge of local soils, frost conditions, permitting offices, and inspectors across four service regions.' },
            ].map(item => (
              <div key={item.title} style={{ padding: '24px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 4 }}>
                <div style={{ fontSize: '2rem', marginBottom: 12 }}>{item.icon}</div>
                <h3 style={{ marginBottom: 8, fontSize: '1.2rem' }}>{item.title}</h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.95rem', lineHeight: 1.65 }}>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section style={{ background: 'var(--gold)', padding: '48px 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ color: '#0b0a08', marginBottom: 8 }}>Ready to Break Ground?</h2>
          <p style={{ color: 'rgba(0,0,0,0.65)', marginBottom: 24, fontSize: '1.05rem' }}>
            Get a free estimate — we respond within one business day.
          </p>
          <a
            href="#contact"
            className="btn"
            style={{ background: '#0b0a08', color: '#fff' }}
            onClick={e => {
              e.preventDefault();
              const el = document.getElementById('contact');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
                setTimeout(() => {
                  const first = el.querySelector('input, select, textarea');
                  if (first) first.focus();
                }, 400);
              }
            }}
          >
            Request a Free Estimate
          </a>
        </div>
      </section>
    </main>
  );
}
