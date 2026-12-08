import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PHOTOS, imgUrl, SERVICE_CATEGORY_MAP, CATEGORIES, VIDEOS } from '../data/photos';
import VideoGrid from '../components/VideoGrid';
import { SERVICES } from '../data/services';

// Build service filter tabs from services + their category counts (audit fix: count from publishable photos only)
function buildFilters() {
  const all = { id: 'all', label: 'All Work', count: PHOTOS.length };
  const serviceFilters = SERVICES
    .filter(s => !s.pending)
    .map(s => {
      const catIds = SERVICE_CATEGORY_MAP[s.slug] || [];
      const count = PHOTOS.filter(p => catIds.includes(p.cat)).length;
      return { id: s.slug, label: s.title, count };
    })
    .filter(f => f.count > 0);
  return [all, ...serviceFilters];
}

const FILTERS = buildFilters();

function Lightbox({ photos, index, onClose }) {
  const [current, setCurrent] = useState(index);

  const prev = useCallback(() => setCurrent(c => (c - 1 + photos.length) % photos.length), [photos.length]);
  const next = useCallback(() => setCurrent(c => (c + 1) % photos.length), [photos.length]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [prev, next, onClose]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const photo = photos[current];

  return (
    <div className="lightbox" onClick={onClose}>
      <div onClick={e => e.stopPropagation()}>
        <img
          className="lightbox__img"
          src={imgUrl(photo.pid, 'full')}
          alt={photo.alt}
        />
        {photo.caption && (
          <div className="lightbox__caption">{photo.caption}</div>
        )}
      </div>
      <button className="lightbox__close" onClick={onClose} aria-label="Close">×</button>
      {photos.length > 1 && (
        <>
          <button className="lightbox__prev" onClick={e => { e.stopPropagation(); prev(); }} aria-label="Previous">‹</button>
          <button className="lightbox__next" onClick={e => { e.stopPropagation(); next(); }} aria-label="Next">›</button>
        </>
      )}
    </div>
  );
}

export default function GalleryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Audit fix: support ?service= param from service pages
  const serviceParam = searchParams.get('service');
  const [activeFilter, setActiveFilter] = useState(() => {
    if (serviceParam && FILTERS.some(f => f.id === serviceParam)) {
      return serviceParam;
    }
    return 'all';
  });

  useEffect(() => {
    if (serviceParam && FILTERS.some(f => f.id === serviceParam)) {
      setActiveFilter(serviceParam);
    }
  }, [serviceParam]);

  function handleFilterChange(filterId) {
    setActiveFilter(filterId);
    if (filterId === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ service: filterId });
    }
  }

  // Filter photos
  const filteredPhotos = activeFilter === 'all'
    ? PHOTOS
    : (() => {
        const catIds = SERVICE_CATEGORY_MAP[activeFilter] || [];
        return PHOTOS.filter(p => catIds.includes(p.cat));
      })();
  const filteredVideos = activeFilter === 'all' ? VIDEOS : VIDEOS.filter(v => v.service === activeFilter);

  return (
    <main className="page">
      {/* Header */}
      <section style={{
        background: 'linear-gradient(to bottom, var(--bg2), var(--bg))',
        padding: '64px 0 32px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div className="container">
          <p style={{ color: 'var(--gold)', fontFamily: 'Bebas Neue', letterSpacing: '0.1em', marginBottom: 8 }}>
            OUR WORK
          </p>
          <h1>Project Gallery</h1>
          <p style={{ color: 'var(--muted)', marginTop: 10, fontSize: '1rem' }}>
            {filteredPhotos.length} photo{filteredPhotos.length !== 1 ? 's' : ''}
            {activeFilter !== 'all' && ` · ${FILTERS.find(f => f.id === activeFilter)?.label}`}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {/* Filter tabs */}
          <div className="gallery-filters">
            {FILTERS.map(f => (
              <button
                key={f.id}
                className={`filter-btn ${activeFilter === f.id ? 'active' : ''}`}
                onClick={() => handleFilterChange(f.id)}
              >
                {f.label} ({f.count})
              </button>
            ))}
          </div>

          {/* Gallery grid */}
          {filteredPhotos.length === 0 ? (
            <p style={{ color: 'var(--muted)', padding: '40px 0' }}>No photos in this category yet.</p>
          ) : (
            <div className="gallery-grid">
              {filteredPhotos.map((photo, i) => (
                <button
                  key={photo.id}
                  className="gallery-thumb"
                  onClick={() => setLightboxIndex(i)}
                  aria-label={`View: ${photo.alt}`}
                  style={{ cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}
                >
                  <img
                    src={imgUrl(photo.pid, 'card')}
                    alt={photo.alt}
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}

          {filteredVideos.length > 0 && (
            <div style={{ marginTop: 48 }}>
              <h2 style={{ marginBottom: 16 }}>Job Site Videos</h2>
              <VideoGrid videos={filteredVideos} />
            </div>
          )}
        </div>
      </section>

      {lightboxIndex !== null && (
        <Lightbox
          photos={filteredPhotos}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </main>
  );
}
