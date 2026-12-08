import { Link } from 'react-router-dom';
import { SERVICES } from '../data/services';
import { imgUrl } from '../data/photos';

export default function ServicesIndex() {
  return (
    <main className="page">
      {/* Header */}
      <section style={{
        background: 'linear-gradient(to bottom, var(--bg2), var(--bg))',
        padding: '64px 0 48px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div className="container">
          <p style={{ color: 'var(--gold)', fontFamily: 'Bebas Neue', letterSpacing: '0.1em', marginBottom: 8 }}>
            WHAT WE DO
          </p>
          <h1>Our Services</h1>
          <p style={{ color: 'var(--muted)', marginTop: 12, maxWidth: 560, lineHeight: 1.65 }}>
            Complete site packages from excavation through final grade — one crew, one contact,
            coordinated from start to finish.
          </p>
        </div>
      </section>

      {/* Services grid — audit fix: minmax(min(100%,320px),1fr) prevents horizontal scroll */}
      <section className="section">
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
            gap: 24,
          }}>
            {SERVICES.map(s => (
              <div key={s.slug} style={{
                border: '1px solid var(--border)',
                borderRadius: 4,
                overflow: 'hidden',
                background: 'var(--bg2)',
                opacity: s.pending ? 0.65 : 1,
              }}>
                <div style={{ aspectRatio: '16/9', overflow: 'hidden' }}>
                  <img
                    src={imgUrl(s.cardPhotoId, 'card')}
                    alt={s.title}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ padding: '16px 20px 20px' }}>
                  <h2 style={{ fontSize: '1.4rem', marginBottom: 6 }}>{s.title}</h2>
                  <p style={{ color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 14 }}>
                    {s.shortDesc}
                  </p>
                  {s.pending ? (
                    <span style={{ fontSize: '0.85rem', color: 'var(--muted)', fontStyle: 'italic' }}>Coming Soon</span>
                  ) : (
                    <Link
                      to={`/services/${s.slug}`}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                        fontSize: '0.85rem', fontWeight: 700,
                        textTransform: 'uppercase', letterSpacing: '0.08em',
                        color: 'var(--gold)',
                      }}
                    >
                      Learn More →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section section--dark">
        <div className="container" style={{ maxWidth: 640 }}>
          <h2 style={{ marginBottom: 12 }}>Not Sure Which Service You Need?</h2>
          <p style={{ color: 'var(--muted)', lineHeight: 1.75, marginBottom: 24 }}>
            Describe your project and we'll help you figure out what's involved. Most site-work
            projects touch multiple services — we'll scope the full package.
          </p>
          <a href="/#contact" className="btn btn--gold" onClick={e => {
            e.preventDefault();
            if (window.location.pathname === '/') {
              const el = document.getElementById('contact');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            } else {
              window.location.href = '/#contact';
            }
          }}>
            Describe Your Project
          </a>
        </div>
      </section>
    </main>
  );
}
