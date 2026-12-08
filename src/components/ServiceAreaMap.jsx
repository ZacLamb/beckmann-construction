import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { REGIONS, TOWNS } from '../data/towns';

export const REGION_COLORS = {
  'greater-boston': '#c9942a',
  'north-shore': '#e8c26a',
  'southern-nh': '#6fa8dc',
  'southern-maine': '#81c995',
};

// Interactive service-area map (Leaflet + OpenStreetMap, no API key).
// Leaflet is loaded only when the map scrolls near the viewport.
// `focus` = a town slug to highlight (town pages); omit for the full map.
export default function ServiceAreaMap({ focus, height = 460 }) {
  const el = useRef(null);
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    let map;
    let cancelled = false;

    async function init() {
      try {
        const [{ default: L }] = await Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]);
        if (cancelled || !el.current) return;
        const touch = window.matchMedia('(pointer: coarse)').matches;
        map = L.map(node, {
          scrollWheelZoom: false,
          zoomSnap: 0.25,
          zoomDelta: 0.5,
          dragging: !touch, // one-finger drag would trap page scrolling on phones
          zoomControl: true,
          attributionControl: true,
        });
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 16,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);

        const focusTown = focus && TOWNS.find(t => t.slug === focus);
        const shown = focusTown
          ? [focusTown, ...TOWNS.filter(t => focusTown.nearby.includes(t.slug))]
          : TOWNS;

        for (const t of TOWNS) {
          const isFocus = focusTown && t.slug === focusTown.slug;
          const color = REGION_COLORS[t.region] || '#c9942a';
          const m = L.circleMarker([t.lat, t.lng], {
            radius: isFocus ? 11 : 7,
            color: isFocus ? '#fff' : '#0b0a08',
            weight: 2,
            fillColor: color,
            fillOpacity: focusTown && !isFocus && !shown.includes(t) ? 0.45 : 0.95,
          }).addTo(map);
          m.bindTooltip(`${t.name}, ${t.state}`, {
            direction: 'top', offset: [0, -8],
            permanent: Boolean(isFocus), className: 'map-tip',
          });
          m.on('click', () => navigate(`/locations/${t.slug}`));
        }

        const bounds = L.latLngBounds(shown.map(t => [t.lat, t.lng]));
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: focusTown ? 11 : 10 });
      } catch {
        if (!cancelled) setFailed(true);
      }
    }

    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); init(); }
    }, { rootMargin: '300px 0px' });
    io.observe(node);

    return () => { cancelled = true; io.disconnect(); if (map) map.remove(); };
  }, [focus, navigate]);

  const focusTown = focus && TOWNS.find(t => t.slug === focus);
  return (
    <figure className="area-map">
      <div
        ref={el}
        className="area-map__canvas"
        style={{ height }}
        role="region"
        aria-label={focusTown
          ? `Map of ${focusTown.name}, ${focusTown.state} and nearby towns Beckmann Construction serves`
          : 'Map of the towns Beckmann Construction serves'}
      >
        {failed && <p className="area-map__fallback">The map couldn't load. See the town list below.</p>}
      </div>
      {!focusTown && (
        <figcaption className="area-map__legend">
          {REGIONS.map(r => (
            <span key={r.id}><i style={{ background: REGION_COLORS[r.id] }} aria-hidden="true" />{r.label}</span>
          ))}
          <span className="area-map__hint">Click a town to see our work there.</span>
        </figcaption>
      )}
    </figure>
  );
}
