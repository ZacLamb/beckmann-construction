import { Link } from 'react-router-dom';
import { SERVICES } from '../data/services';

export default function NotFound() {
  return (
    <main className="page">
      <div className="not-found container">
        <div style={{ color: 'var(--gold)', fontFamily: 'Bebas Neue', fontSize: '8rem', lineHeight: 1 }}>404</div>
        <h1 style={{ marginBottom: 12 }}>Page Not Found</h1>
        <p style={{ color: 'var(--muted)', maxWidth: 400, margin: '0 auto 32px', lineHeight: 1.65 }}>
          Looks like this page got buried on the job site. Let's get you back on solid ground.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 48 }}>
          <Link to="/" className="btn btn--gold">Go Home</Link>
          <Link to="/services" className="btn btn--outline">View Services</Link>
          <Link to="/gallery" className="btn btn--outline">See Our Work</Link>
        </div>
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 32 }}>
          <p style={{ color: 'var(--muted)', marginBottom: 16, fontSize: '0.9rem' }}>Looking for a specific service?</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {SERVICES.filter(s => !s.pending).map(s => (
              <Link
                key={s.slug}
                to={`/services/${s.slug}`}
                style={{
                  padding: '8px 14px',
                  background: 'var(--bg2)', border: '1px solid var(--border)',
                  borderRadius: 4, fontSize: '0.85rem', color: 'var(--muted)',
                }}
              >
                {s.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
