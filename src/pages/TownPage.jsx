import { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getTown, getNearbyTowns } from '../data/towns';
import { SERVICES } from '../data/services';
import { imgUrl } from '../data/photos';
import LatestPosts from '../components/LatestPosts';
import ServiceAreaMap from '../components/ServiceAreaMap';

export default function TownPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const town = getTown(slug);
  const nearby = getNearbyTowns(slug);

  useEffect(() => {
    if (!town) {
      navigate('/locations', { replace: true });
    }
  }, [town, navigate]);

  useEffect(() => {
    if (town) {
      document.title = `${town.name}, ${town.state} Excavation & Site Work | Beckmann Construction`;
      let descEl = document.querySelector('meta[name="description"]');
      if (!descEl) {
        descEl = document.createElement('meta');
        descEl.name = 'description';
        document.head.appendChild(descEl);
      }
      descEl.content = `Beckmann Construction provides excavation, site preparation, underground utilities, and foundations in ${town.name}, ${town.state}. ${town.intro.slice(0, 100)}…`;
    }
  }, [town]);

  if (!town) return null;

  return (
    <main className="page">
      {/* Hero with town photo */}
      <section style={{
        position: 'relative', overflow: 'hidden',
        height: 'clamp(280px, 40vh, 440px)',
        display: 'flex', alignItems: 'flex-end',
      }}>
        <img
          src={imgUrl(town.photoId, 'hero')}
          alt={`Site work in ${town.name}, ${town.state}`}
          style={{
            position: 'absolute', inset: 0,
            width: '100%', height: '100%', objectFit: 'cover',
            filter: 'brightness(0.45)',
          }}
        />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(11,10,8,0.9) 0%, transparent 60%)',
        }} />
        <div className="container" style={{ position: 'relative', zIndex: 2, paddingBottom: 40, width: '100%' }}>
          <div className="breadcrumb">
            <Link to="/locations">Locations</Link>
            <span>›</span>
            <span>{town.name}</span>
          </div>
          <h1 style={{ color: '#fff' }}>
            {town.headline || `Excavation & Site Work in ${town.name}, ${town.state}`}
          </h1>
        </div>
      </section>

      <div className="town-layout">
        {/* Main content */}
        <div>
          <p style={{ color: 'var(--muted)', lineHeight: 1.8, fontSize: '1.05rem', marginBottom: 24 }}>
            {town.intro}
          </p>

          {town.highlight && (
            <blockquote style={{
              borderLeft: '3px solid var(--gold)',
              paddingLeft: 20, marginBottom: 32,
              color: 'var(--muted)', fontStyle: 'italic', lineHeight: 1.7,
            }}>
              {town.highlight}
            </blockquote>
          )}

          {/* Services in this town */}
          <h2 style={{ marginBottom: 20 }}>Services in {town.name}</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))',
            gap: 12, marginBottom: 40,
          }}>
            {SERVICES.filter(s => !s.pending).map(s => (
              <Link
                key={s.slug}
                to={`/services/${s.slug}`}
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '14px 16px',
                  background: 'var(--bg2)', border: '1px solid var(--border)',
                  borderRadius: 4, fontSize: '0.9rem', color: 'var(--muted)',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--gold)';
                  e.currentTarget.style.color = 'var(--gold)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.color = 'var(--muted)';
                }}
              >
                {s.title}
                <span style={{ color: 'var(--gold)', fontSize: '0.85rem' }}>→</span>
              </Link>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a href="/#contact" className="btn btn--gold" onClick={e => {
              e.preventDefault();
              if (window.location.pathname === '/') {
                const el = document.getElementById('contact');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              } else {
                window.location.href = '/#contact';
              }
            }}>
              Get a Free Estimate in {town.name}
            </a>
            <Link to="/gallery" className="btn btn--outline">View Project Gallery</Link>
          </div>
        </div>

        {/* Sidebar */}
        <aside>
          {/* Nearby towns */}
          {nearby.length > 0 && (
            <div style={{
              background: 'var(--bg2)', border: '1px solid var(--border)',
              borderRadius: 4, padding: 24, marginBottom: 20,
            }}>
              <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>Nearby Service Areas</h3>
              <ul className="nearby-list">
                {nearby.map(t => (
                  <li key={t.slug}>
                    <Link to={`/locations/${t.slug}`}>
                      <span>
                        <strong>{t.name}</strong>
                        <span style={{ display: 'block', fontSize: '0.8rem' }}>{t.state}</span>
                      </span>
                      <span>→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div style={{
            background: 'var(--bg2)', border: '1px solid var(--border)',
            borderRadius: 4, padding: 24,
          }}>
            <h3 style={{ marginBottom: 10, fontSize: '1rem' }}>Ready to Start?</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 16 }}>
              We serve {town.name} and surrounding areas. Contact us for a free on-site estimate.
            </p>
            <a href="/#contact" className="btn btn--gold" style={{ width: '100%', textAlign: 'center', display: 'block' }} onClick={e => {
              e.preventDefault();
              if (window.location.pathname === '/') {
                const el = document.getElementById('contact');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              } else {
                window.location.href = '/#contact';
              }
            }}>
              Request Estimate
            </a>
          </div>
        </aside>
      </div>
      <section className="section">
        <div className="container">
          <h2 style={{ marginBottom: 20 }}>{town.name} and nearby towns we serve</h2>
          <ServiceAreaMap focus={town.slug} height={380} />
        </div>
      </section>
      <LatestPosts town={town.slug} title={`Latest from ${town.name}`} moreHref={`/blog/town/${town.slug}`} />
    </main>
  );
}
