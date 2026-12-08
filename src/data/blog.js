// Server-rendered blog pages embed their data in window.__BLOG__ so the
// React page can show the same content immediately without refetching.
let initial = typeof window !== 'undefined' ? window.__BLOG__ : null;

export function takeInitial(kind, key) {
  if (initial && initial.kind === kind && initial.key === key) {
    const d = initial;
    initial = null; // only for the first render
    return d;
  }
  return null;
}

export async function fetchPosts({ town, service, page = 1, limit } = {}) {
  const q = new URLSearchParams();
  if (town) q.set('town', town);
  if (service) q.set('service', service);
  if (page > 1) q.set('page', String(page));
  if (limit) q.set('limit', String(limit));
  const r = await fetch(`/api/blog/posts?${q}`);
  if (!r.ok) throw new Error('Failed to load posts');
  return r.json();
}

export async function fetchPost(slug) {
  const r = await fetch(`/api/blog/posts/${encodeURIComponent(slug)}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('Failed to load post');
  return r.json();
}

export const fmtDate = d => new Date(d).toLocaleDateString('en-US', {
  year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/New_York',
});

export function setMeta(title, desc) {
  document.title = title;
  let el = document.querySelector('meta[name="description"]');
  if (!el) { el = document.createElement('meta'); el.name = 'description'; document.head.appendChild(el); }
  if (desc) el.content = desc;
}
