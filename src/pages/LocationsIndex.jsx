import { Link } from 'react-router-dom';
import { REGIONS, TOWNS } from '../data/towns';
import ServiceAreaMap from '../components/ServiceAreaMap';

export default function LocationsIndex() {
  return (
    <main className="page">
      <section style={{
        background: 'linear-gradient(to bottom, var(--bg2), var(--bg))',
        padding: '64px 0 48px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div className="container">
          <p style={{ color: 'var(--gold)', fontFamily: 'Bebas Neue', letterSpacing: '0.1em', marginBottom: 8 }}>
            WHERE WE WORK
          </p>
          <h1>Service Areas</h1>
          <p style={{ color: 'var(--muted)', marginTop: 12, maxWidth: 560, lineHeight: 1.65 }}>
            Beckmann Construction serves four regions across Massachusetts, New Hampshire,
            and Maine. Click any town to learn more about our work in that area.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <ServiceAreaMap />
          {REGIONS.map(region => {
            const regionTowns = TOWNS.filter(t => t.region === region.id);
            return (
              <div key={region.id} className="region-section">
                <div className="region-label">{region.label}</div>
                <div className="town-grid">
                  {regionTowns.map(town => (
                    <Link
                      key={town.slug}
                      to={`/locations/${town.slug}`}
                      className="town-card"
                    >
                      <span>
                        <strong>{town.name}</strong>
                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', marginTop: 2 }}>
                          {town.state}
                        </span>
                      </span>
                      <span style={{ color: 'var(--gold)', fontSize: '0.9rem' }}>→</span>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="section section--dark">
        <div className="container" style={{ maxWidth: 600 }}>
          <h2 style={{ marginBottom: 12 }}>Don't See Your Town?</h2>
          <p style={{ color: 'var(--muted)', lineHeight: 1.75, marginBottom: 24 }}>
            We may still be able to help. Reach out and describe your project — we'll let you
            know if we can make it work.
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
            Get in Touch
          </a>
        </div>
      </section>
    </main>
  );
}
