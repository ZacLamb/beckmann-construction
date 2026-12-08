import express from 'express';
import compression from 'compression';
import path from 'node:path';
import crypto from 'node:crypto';
import cron from 'node-cron';
import { TOWNS } from '../src/data/towns.js';
import { SERVICES } from '../src/data/services.js';
import * as db from './db.js';
import { generatePost, isRunning, LIVE_SERVICES, MODEL } from './generator.js';
import {
  renderPage, siteUrl, esc, absImg, townBySlug, serviceBySlug,
  listBody, postBody, postJsonLd, listJsonLd, shell,
} from './render.js';

const app = express();
const DIST = path.resolve('dist');
const PORT = process.env.PORT || 3000;
const PER_PAGE = 12;

app.set('trust proxy', true);
app.disable('x-powered-by');
app.use(compression());
app.use(express.json({ limit: '100kb' }));

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const pageNum = req => Math.max(1, parseInt(req.query.page, 10) || 1);

// ---------------- Public JSON API (used by the React pages) ----------------

const publicPost = p => p && ({
  slug: p.slug, title: p.title, meta_description: p.meta_description, excerpt: p.excerpt,
  body_html: p.body_html, faqs: p.faqs, sources: p.sources, town_slug: p.town_slug,
  service_slug: p.service_slug, hero_photo_id: p.hero_photo_id, published_at: p.published_at,
  updated_at: p.updated_at, word_count: p.word_count,
});

app.get('/api/blog/posts', wrap(async (req, res) => {
  const limit = Math.min(50, parseInt(req.query.limit, 10) || PER_PAGE);
  const page = pageNum(req);
  const { posts, total } = await db.listPosts({
    town: req.query.town || undefined, service: req.query.service || undefined, limit, offset: (page - 1) * limit,
  });
  res.set('Cache-Control', 'public, max-age=60').json({ posts, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}));

app.get('/api/blog/posts/:slug', wrap(async (req, res) => {
  const post = await db.getPost(req.params.slug);
  if (!post) return res.status(404).json({ error: 'not_found' });
  res.set('Cache-Control', 'public, max-age=60').json({ post: publicPost(post), related: await db.relatedPosts(post) });
}));

// ---------------- Server-rendered blog pages ----------------

async function sendList(req, res, { town, service }) {
  const base = siteUrl(req);
  const page = pageNum(req);
  const { posts, total } = await db.listPosts({ town: town?.slug, service: service?.slug, limit: PER_PAGE, offset: (page - 1) * PER_PAGE });
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  if (page > pages && total > 0) return res.redirect(301, req.path);

  let heading = 'Site Work News & Guides';
  let intro = 'Local news, permits and practical advice on excavation, drainage, utilities and site work across Greater Boston, the North Shore, Southern NH and Southern Maine.';
  let title = 'Blog: Local Site Work News & Guides | Beckmann Construction';
  let crumbs = [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }];
  if (town) {
    heading = `${town.name}, ${town.state} Site Work News`;
    intro = `Local news and practical guides for building, excavation and site work in ${town.name}, ${town.state}.`;
    title = `${town.name}, ${town.state} Construction & Site Work News | Beckmann Construction`;
    crumbs.push({ name: `${town.name}, ${town.state}`, path: `/blog/town/${town.slug}` });
  } else if (service) {
    heading = `${service.title} Articles`;
    intro = `Local news and guides about ${service.title.toLowerCase()} across the towns Beckmann Construction serves.`;
    title = `${service.title} Guides & Local News | Beckmann Construction`;
    crumbs.push({ name: service.title, path: `/blog/service/${service.slug}` });
  }
  const basePath = town ? `/blog/town/${town.slug}` : service ? `/blog/service/${service.slug}` : '/blog';
  if (page > 1) title = `${title.replace(' | Beckmann Construction', '')} (Page ${page}) | Beckmann Construction`;

  const { html } = renderPage({
    title,
    description: intro,
    canonical: `${base}${basePath}${page > 1 ? `?page=${page}` : ''}`,
    image: posts[0] ? absImg(base, posts[0].hero_photo_id) : `${base}/logo.jpeg`,
    jsonLd: listJsonLd(base, { name: heading, path: basePath, posts }),
    noindex: total === 0, // empty hubs stay out of the index until they have articles
    body: listBody({ heading, intro, posts, page, pages, basePath, crumbs }),
    data: { kind: 'list', key: `${basePath}?page=${page}`, posts, total, page, pages },
  });
  res.set('Cache-Control', 'public, max-age=120').type('html').send(html);
}

app.get('/blog', wrap((req, res) => sendList(req, res, {})));
app.get('/blog/town/:slug', wrap((req, res, next) => {
  const town = townBySlug(req.params.slug);
  return town ? sendList(req, res, { town }) : next();
}));
app.get('/blog/service/:slug', wrap((req, res, next) => {
  const service = serviceBySlug(req.params.slug);
  return service && !service.pending ? sendList(req, res, { service }) : next();
}));

app.get('/blog/:slug', wrap(async (req, res, next) => {
  const post = await db.getPost(req.params.slug);
  if (!post) return res.status(404).set('Cache-Control', 'no-cache').type('html').send(shell()); // React shows Not Found
  const base = siteUrl(req);
  const related = await db.relatedPosts(post);
  const { html } = renderPage({
    title: `${post.title} | Beckmann Construction`,
    description: post.meta_description || post.excerpt,
    canonical: `${base}/blog/${post.slug}`,
    image: absImg(base, post.hero_photo_id),
    jsonLd: postJsonLd(base, post),
    body: postBody(post, related),
    data: { kind: 'post', key: post.slug, post: publicPost(post), related },
  });
  res.set('Cache-Control', 'public, max-age=300').type('html').send(html);
}));

// ---------------- Sitemap, RSS, robots ----------------

app.get('/sitemap.xml', wrap(async (req, res) => {
  const base = siteUrl(req);
  const posts = await db.allPublishedForSitemap();
  const townsWithPosts = new Set(posts.map(p => p.town_slug));
  const servicesWithPosts = new Set(posts.map(p => p.service_slug));
  const latest = posts[0]?.updated_at;
  const urls = [
    ['/', '1.0'], ['/about', '0.6'], ['/services', '0.9'],
    ...SERVICES.map(s => [`/services/${s.slug}`, s.pending ? '0.5' : '0.8']),
    ['/gallery', '0.6'], ['/locations', '0.8'],
    ...TOWNS.map(t => [`/locations/${t.slug}`, '0.7']),
    ...(posts.length ? [['/blog', '0.8', latest]] : []),
    ...TOWNS.filter(t => townsWithPosts.has(t.slug)).map(t => [`/blog/town/${t.slug}`, '0.6']),
    ...LIVE_SERVICES.filter(s => servicesWithPosts.has(s.slug)).map(s => [`/blog/service/${s.slug}`, '0.6']),
    ...posts.map(p => [`/blog/${p.slug}`, '0.7', p.updated_at]),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, pr, mod]) => `  <url><loc>${esc(base + u)}</loc>${mod ? `<lastmod>${new Date(mod).toISOString()}</lastmod>` : ''}<priority>${pr}</priority></url>`).join('\n')}
</urlset>`;
  res.set('Cache-Control', 'public, max-age=600').type('application/xml').send(xml);
}));

app.get('/rss.xml', wrap(async (req, res) => {
  const base = siteUrl(req);
  const { posts } = await db.listPosts({ limit: 30 });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Beckmann Construction Blog</title>
  <link>${base}/blog</link>
  <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml" />
  <description>Local site work news and guides from Beckmann Construction.</description>
  <language>en-us</language>
${posts.map(p => `  <item>
    <title>${esc(p.title)}</title>
    <link>${base}/blog/${esc(p.slug)}</link>
    <guid isPermaLink="true">${base}/blog/${esc(p.slug)}</guid>
    <pubDate>${new Date(p.published_at).toUTCString()}</pubDate>
    <description>${esc(p.excerpt)}</description>
  </item>`).join('\n')}
</channel>
</rss>`;
  res.set('Cache-Control', 'public, max-age=600').type('application/rss+xml').send(xml);
}));

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${siteUrl(req)}/sitemap.xml\n`);
});

// ---------------- Admin (token protected) ----------------

function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_TOKEN;
  const given = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!expected || !given || given.length !== expected.length
    || !crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected))) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  next();
}

app.get('/admin/blog', (req, res) => {
  res.set('X-Robots-Tag', 'noindex, nofollow').sendFile(path.resolve('server/admin.html'));
});

app.get('/api/admin/blog/status', requireAdmin, wrap(async (req, res) => {
  const { posts } = await db.listPosts({ status: 'any', limit: 100 });
  res.json({
    plan: plan(), model: MODEL, hasKey: Boolean(process.env.ANTHROPIC_API_KEY), hasDb: db.hasDb(),
    review: process.env.BLOG_REVIEW === 'true', running: isRunning(),
    towns: TOWNS.map(t => ({ slug: t.slug, name: `${t.name}, ${t.state}` })),
    services: LIVE_SERVICES.map(s => ({ slug: s.slug, title: s.title })),
    posts, runs: await db.listRuns(15),
  });
}));

app.post('/api/admin/blog/generate', requireAdmin, (req, res) => {
  if (isRunning()) return res.status(409).json({ error: 'A generation is already running' });
  const { town, service } = req.body || {};
  generatePost({ townSlug: town || undefined, serviceSlug: service || undefined, trigger: 'manual' }).catch(() => {});
  res.status(202).json({ ok: true, message: 'Generation started. It takes 1-3 minutes.' });
});

app.post('/api/admin/blog/posts/:slug/status', requireAdmin, wrap(async (req, res) => {
  const status = req.body?.status;
  if (!['published', 'draft'].includes(status)) return res.status(400).json({ error: 'bad status' });
  const r = await db.setStatus(req.params.slug, status);
  return r ? res.json(r) : res.status(404).json({ error: 'not_found' });
}));

app.delete('/api/admin/blog/posts/:slug', requireAdmin, wrap(async (req, res) => {
  res.json({ deleted: await db.deletePost(req.params.slug) });
}));

// ---------------- Static site + SPA fallback ----------------

app.use('/assets', express.static(path.join(DIST, 'assets'), { immutable: true, maxAge: '1y' }));
app.use(express.static(DIST, { index: false, maxAge: '1h' }));
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
  res.set('Cache-Control', 'no-cache').type('html').send(shell());
});
app.use((req, res) => res.status(404).json({ error: 'not_found' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'server_error' });
});

// ---------------- Scheduler ----------------

// growth = 5 per week (Mon-Fri), starter = 3 per week (Mon/Wed/Fri), off = none
function plan() {
  const p = (process.env.BLOG_PLAN || 'off').toLowerCase();
  return ['growth', 'starter'].includes(p) ? p : 'off';
}
const SCHEDULES = { growth: '1-5', starter: '1,3,5' };

function startScheduler() {
  const p = plan();
  if (p === 'off') { console.log('[blog] scheduler off (set BLOG_PLAN=growth or starter)'); return; }
  const hour = parseInt(process.env.BLOG_HOUR || '7', 10);
  const expr = `${Math.floor(Math.random() * 20) + 5} ${hour} * * ${SCHEDULES[p]}`;
  cron.schedule(expr, async () => {
    try {
      if (!process.env.ANTHROPIC_API_KEY) return console.warn('[blog] skipped: ANTHROPIC_API_KEY not set');
      if (await db.scheduledRunSucceededToday()) return console.log('[blog] already published today');
      await generatePost({ trigger: 'schedule' });
    } catch (err) {
      console.error('[blog] scheduled run failed:', err?.message);
    }
  }, { timezone: 'America/New_York', name: 'blog' });
  console.log(`[blog] scheduler on: plan=${p}, cron "${expr}" America/New_York`);
}

// ---------------- Boot ----------------

try {
  await db.migrate();
} catch (err) {
  console.error('[blog] database migration failed:', err.message);
}
startScheduler();
app.listen(PORT, () => console.log(`Beckmann site on :${PORT} (db: ${db.hasDb() ? 'on' : 'off'})`));
