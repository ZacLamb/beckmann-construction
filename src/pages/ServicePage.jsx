import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { SERVICES } from '../data/services';
import { PHOTOS, imgUrl, SERVICE_CATEGORY_MAP, VIDEOS } from '../data/photos';
import VideoGrid from '../components/VideoGrid';
import LatestPosts from '../components/LatestPosts';

function ServiceBanner({ service }) {
  // Audit fix: reset active slide + stop timer on every service change
  const [active, setActive] = useState(0);
  const timerRef = useRef(null);
  const slugRef = useRef(service.slug);

  // Get banner photos for this service
  const catIds = SERVICE_CATEGORY_MAP[service.slug] || [];
  const bannerPhotos = catIds.length > 0
    ? PHOTOS.filter(p => catIds.includes(p.cat)).slice(0, 5)
    : [];

  // Always have at least one "slide" using the hero photo
  const slides = bannerPhotos.length > 0 ? bannerPhotos : [{ pid: service.heroPhotoId, alt: service.title }];

  useEffect(() => {
    // Reset on slug change — fixes banner opacity bug
    if (slugRef.current !== service.slug) {
      slugRef.current = service.slug;
      setActive(0);
    }
    clearInterval(timerRef.current);
    if (slides.length > 1) {
      timerRef.current = setInterval(() => {
        setActive(a => (a + 1) % slides.length);
      }, 5000);
    }
    return () => clearInterval(timerRef.current);
  }, [service.slug, slides.length]);

  return (
    <div className="service-banner">
      {slides.map((photo, i) => (
        <div key={photo.pid || photo.id || i} className={`service-banner__slide ${i === active ? 'active' : ''}`}>
          <img
            src={imgUrl(photo.pid, i === active ? 'hero' : 'card')}
            alt={photo.alt || service.title}
            loading={i === 0 ? 'eager' : 'lazy'}
          />
        </div>
      ))}
      <div className="service-banner__overlay" />
      <div className="service-banner__content">
        <div className="breadcrumb">
          <Link to="/services">Services</Link>
          <span>›</span>
          <span>{service.title}</span>
        </div>
        <h1>{service.title}</h1>
      </div>
    </div>
  );
}

function FAQ({ faqs }) {
  const [open, setOpen] = useState(null);

  if (!faqs || faqs.length === 0) return null;

  return (
    <div style={{ marginTop: 32 }}>
      <h3 style={{ marginBottom: 16 }}>Frequently Asked Questions</h3>
      <div className="faq-list">
        {faqs.map((faq, i) => (
          <div key={i} className="faq-item">
            <button
              className={`faq-q ${open === i ? 'open' : ''}`}
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
            >
              {faq.q}
              <span style={{ fontSize: '0.8em', flexShrink: 0, marginLeft: 8 }}>{open === i ? '▲' : '▼'}</span>
            </button>
            <div className={`faq-a ${open === i ? 'open' : ''}`}>
              <p>{faq.a}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ServicePage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const service = SERVICES.find(s => s.slug === slug);

  useEffect(() => {
    if (!service) {
      navigate('/services', { replace: true });
    }
  }, [service, navigate]);

  // Update page title
  useEffect(() => {
    if (service) {
      document.title = `${service.title} | Beckmann Construction`;
    }
  }, [service]);

  if (!service) return null;

  // Photos for sidebar thumbnail strip
  const catIds = SERVICE_CATEGORY_MAP[service.slug] || [];
  const thumbPhotos = PHOTOS.filter(p => catIds.includes(p.cat)).slice(0, 4);

  // Count of publishable gallery photos for this service
  const galleryCount = PHOTOS.filter(p => catIds.includes(p.cat)).length;

  function handleQuote() {
    // Navigate home and scroll to contact
    if (window.location.pathname === '/') {
      const el = document.getElementById('contact');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        const first = el.querySelector('input, select, textarea');
        if (first) first.focus();
      }
    } else {
      navigate('/?service=' + service.slug + '#contact');
    }
  }

  return (
    <main className="page">
      <ServiceBanner service={service} />

      <div className="service-layout">
        {/* Main content */}
        <div>
          {service.pending ? (
            <div style={{ padding: '32px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 4, marginBottom: 32 }}>
              <h2 style={{ marginBottom: 12, color: 'var(--gold)' }}>Coming Soon</h2>
              <p style={{ color: 'var(--muted)', lineHeight: 1.75 }}>
                {service.description}
              </p>
              <button className="btn btn--gold" style={{ marginTop: 20 }} onClick={handleQuote}>
                Join Interest List
              </button>
            </div>
          ) : (
            <>
              <div style={{ color: 'var(--muted)', lineHeight: 1.8, fontSize: '1.05rem', marginBottom: 32 }}>
                {service.description.split('\n\n').map((para, i) => (
                  <p key={i} style={{ marginBottom: 16 }}>{para}</p>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 40 }}>
                <button className="btn btn--gold" onClick={handleQuote}>
                  Request a Free Estimate
                </button>
                {galleryCount > 0 && (
                  <Link
                    to={`/gallery?service=${slug}`}
                    className="btn btn--outline"
                  >
                    View {galleryCount} Project Photo{galleryCount !== 1 ? 's' : ''} →
                  </Link>
                )}
              </div>
            </>
          )}

          {VIDEOS.some(v => v.service === service.slug) && (
            <div style={{ marginBottom: 40 }}>
              <h3 style={{ marginBottom: 16 }}>On the Job</h3>
              <VideoGrid videos={VIDEOS.filter(v => v.service === service.slug)} />
            </div>
          )}

          <FAQ faqs={service.faqs} />

          {/* Related services */}
          <div style={{ marginTop: 48, paddingTop: 32, borderTop: '1px solid var(--border)' }}>
            <h3 style={{ marginBottom: 20 }}>Related Services</h3>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {SERVICES.filter(s => s.slug !== slug && !s.pending).slice(0, 4).map(s => (
                <Link
                  key={s.slug}
                  to={`/services/${s.slug}`}
                  style={{
                    padding: '10px 16px',
                    background: 'var(--bg2)', border: '1px solid var(--border)',
                    borderRadius: 4, fontSize: '0.9rem', color: 'var(--muted)',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.target.style.borderColor = 'var(--gold)'; e.target.style.color = 'var(--gold)'; }}
                  onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--muted)'; }}
                >
                  {s.title}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="service-sidebar">
          {/* Thumbnail strip — hidden below 768px via CSS */}
          {thumbPhotos.length > 0 && (
            <div>
              <h3 style={{ marginBottom: 12, fontSize: '1rem' }}>Project Photos</h3>
              <div className="thumb-strip">
                {thumbPhotos.map(photo => (
                  <div key={photo.id} className="thumb-strip__img">
                    <img
                      src={imgUrl(photo.pid, 'thumb')}
                      alt={photo.alt}
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
              {galleryCount > 0 && (
                <Link
                  to={`/gallery?service=${slug}`}
                  style={{
                    display: 'block', textAlign: 'center', padding: '8px',
                    fontSize: '0.85rem', color: 'var(--gold)', marginBottom: 20,
                    fontWeight: 600,
                  }}
                >
                  View all {galleryCount} photos →
                </Link>
              )}
            </div>
          )}

          <h3 style={{ marginBottom: 12, fontSize: '1rem' }}>Get an Estimate</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 16 }}>
            Ready to talk through your project? We respond within one business day.
          </p>
          <button className="btn btn--gold" style={{ width: '100%' }} onClick={handleQuote}>
            Request Free Estimate
          </button>

          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--muted)', textAlign: 'center' }}>
              MA Lic. #CS-109893
            </p>
          </div>
        </aside>
      </div>
      {!service.pending && (
        <LatestPosts service={service.slug} title={`${service.title} articles`} moreHref={`/blog/service/${service.slug}`} />
      )}
    </main>
  );
}
