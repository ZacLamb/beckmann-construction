import fs from 'node:fs';
import path from 'node:path';
import { TOWNS } from '../src/data/towns.js';
import { SERVICES } from '../src/data/services.js';
import { imgUrl } from '../src/data/photos.js';

const DIST = path.resolve('dist');
let template;
export function shell() {
  if (!template) {
    template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  }
  return template;
}

export const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// JSON safe to embed inside <script>
const safeJson = obj => JSON.stringify(obj).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '');

export const townBySlug = slug => TOWNS.find(t => t.slug === slug);
export const serviceBySlug = slug => SERVICES.find(s => s.slug === slug);

export function siteUrl(req) {
  return (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
}

export function absImg(base, photoId, preset = 'hero') {
  const u = imgUrl(photoId, preset);
  return u.startsWith('http') ? u : base + u;
}

export const fmtDate = d => new Date(d).toLocaleDateString('en-US', {
  year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/New_York',
});

// Fill the SPA shell with server-rendered content + SEO tags. React mounts over it.
export function renderPage({ title, description, canonical, image, jsonLd = [], body, data, noindex = false, status = 200 }) {
  let html = shell();
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  html = html.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`);
  const head = [
    `<link rel="canonical" href="${esc(canonical)}" />`,
    noindex ? '<meta name="robots" content="noindex, follow" />' : '',
    `<meta property="og:type" content="${data?.post ? 'article' : 'website'}" />`,
    `<meta property="og:site_name" content="Beckmann Construction" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    image ? `<meta property="og:image" content="${esc(image)}" />` : '',
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}" />`,
    `<link rel="alternate" type="application/rss+xml" title="Beckmann Construction Blog" href="/rss.xml" />`,
    ...jsonLd.map(j => `<script type="application/ld+json">${safeJson(j)}</script>`),
    data ? `<script>window.__BLOG__=${safeJson(data)}</script>` : '',
  ].filter(Boolean).join('\n    ');
  html = html.replace('</head>', `    ${head}\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  return { html, status };
}

// ---------- shared server markup (same classes the React pages use) ----------

function crawlFooter() {
  return `<nav class="blog-ssr-links" aria-label="Site">
    <p><a href="/">Beckmann Construction</a> · <a href="/services">Services</a> · <a href="/locations">Service Areas</a> · <a href="/gallery">Gallery</a> · <a href="/blog">Blog</a> · <a href="/about">About</a></p>
    <p>${SERVICES.filter(s => !s.pending).map(s => `<a href="/services/${s.slug}">${esc(s.title)}</a>`).join(' · ')}</p>
    <p>${TOWNS.map(t => `<a href="/locations/${t.slug}">${esc(t.name)}, ${t.state}</a>`).join(' · ')}</p>
  </nav>`;
}

export function postCard(p) {
  const t = townBySlug(p.town_slug); const s = serviceBySlug(p.service_slug);
  return `<article class="blog-card">
    <a class="blog-card__img" href="/blog/${esc(p.slug)}" tabindex="-1" aria-hidden="true">
      <img src="${esc(imgUrl(p.hero_photo_id, 'card'))}" alt="" loading="lazy" width="800" height="600" />
    </a>
    <div class="blog-card__body">
      <p class="blog-card__meta">${t ? `${esc(t.name)}, ${t.state}` : ''}${s ? ` · ${esc(s.title)}` : ''}</p>
      <h3 class="blog-card__title"><a href="/blog/${esc(p.slug)}">${esc(p.title)}</a></h3>
      <p class="blog-card__excerpt">${esc(p.excerpt)}</p>
      <p class="blog-card__date">${fmtDate(p.published_at)}</p>
    </div>
  </article>`;
}

export function listBody({ heading, intro, posts, page, pages, basePath, crumbs }) {
  const pager = pages > 1 ? `<nav class="blog-pager" aria-label="Pagination">
      ${page > 1 ? `<a class="btn btn--outline" href="${basePath}${page - 1 > 1 ? `?page=${page - 1}` : ''}">← Newer</a>` : '<span></span>'}
      <span>Page ${page} of ${pages}</span>
      ${page < pages ? `<a class="btn btn--outline" href="${basePath}?page=${page + 1}">Older →</a>` : '<span></span>'}
    </nav>` : '';
  return `<main class="page">
    <section class="blog-hero"><div class="container">
      ${crumbsHtml(crumbs)}
      <h1>${esc(heading)}</h1>
      <p class="blog-hero__intro">${esc(intro)}</p>
    </div></section>
    <section class="section"><div class="container">
      ${posts.length ? `<div class="blog-grid">${posts.map(postCard).join('')}</div>` : '<p class="blog-empty">New articles are on the way. Check back soon.</p>'}
      ${pager}
      ${crawlFooter()}
    </div></section>
  </main>`;
}

function crumbsHtml(crumbs = []) {
  if (!crumbs.length) return '';
  return `<nav class="blog-crumbs" aria-label="Breadcrumb"><ol>${crumbs.map((c, i) =>
    `<li>${i < crumbs.length - 1 ? `<a href="${esc(c.path)}">${esc(c.name)}</a>` : `<span aria-current="page">${esc(c.name)}</span>`}</li>`).join('')}</ol></nav>`;
}

export function postBody(post, related) {
  const t = townBySlug(post.town_slug); const s = serviceBySlug(post.service_slug);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' },
    ...(t ? [{ name: `${t.name}, ${t.state}`, path: `/blog/town/${t.slug}` }] : []), { name: post.title, path: `/blog/${post.slug}` }];
  return `<main class="page">
    <article class="blog-post">
      <header class="blog-post__header"><div class="container blog-post__narrow">
        ${crumbsHtml(crumbs)}
        <p class="blog-post__kicker">${t ? `<a href="/blog/town/${t.slug}">${esc(t.name)}, ${t.state}</a>` : ''}${s ? ` · <a href="/blog/service/${s.slug}">${esc(s.title)}</a>` : ''}</p>
        <h1>${esc(post.title)}</h1>
        <p class="blog-post__date">By Beckmann Construction · <time datetime="${new Date(post.published_at).toISOString()}">${fmtDate(post.published_at)}</time></p>
      </div></header>
      <div class="container blog-post__narrow">
        <figure class="blog-post__hero"><img src="${esc(imgUrl(post.hero_photo_id, 'hero'))}" alt="${esc(s ? `${s.title} work by Beckmann Construction` : 'Beckmann Construction job site')}" fetchpriority="high" width="1600" height="900" /></figure>
        <div class="blog-post__content">${post.body_html}</div>
        ${post.faqs?.length ? `<section class="blog-post__faqs"><h2>Frequently asked questions</h2>${post.faqs.map(f =>
          `<details><summary>${esc(f.question)}</summary><p>${esc(f.answer)}</p></details>`).join('')}</section>` : ''}
        ${post.sources?.length ? `<section class="blog-post__sources"><h2>Sources</h2><ol>${post.sources.map(x =>
          `<li><a href="${esc(x.url)}" rel="noopener" target="_blank">${esc(x.title)}</a></li>`).join('')}</ol></section>` : ''}
        <aside class="blog-post__cta">
          <h2>Need ${s ? esc(s.title.toLowerCase()) : 'site work'} in ${t ? esc(t.name) : 'your town'}?</h2>
          <p>Beckmann Construction handles complete site packages across Greater Boston, the North Shore, Southern NH and Southern Maine.</p>
          <a class="btn btn--gold" href="/?service=${esc(post.service_slug || '')}#contact">Request a Free Estimate</a>
          ${s ? `<a class="btn btn--outline" href="/services/${s.slug}">About our ${esc(s.title.toLowerCase())} work</a>` : ''}
        </aside>
      </div>
    </article>
    ${related.length ? `<section class="section section--dark"><div class="container">
      <h2 style="margin-bottom:24px">More from the blog</h2>
      <div class="blog-grid">${related.map(postCard).join('')}</div>
    </div></section>` : ''}
    <div class="container">${crawlFooter()}</div>
  </main>`;
}

// ---------- structured data ----------

const ORG = base => ({
  '@type': 'GeneralContractor',
  '@id': `${base}/#business`,
  name: 'Beckmann Construction',
  url: `${base}/`,
  logo: `${base}/logo.jpeg`,
  areaServed: ['Greater Boston', 'North Shore, MA', 'Southern New Hampshire', 'Southern Maine'],
});

export function postJsonLd(base, post) {
  const t = townBySlug(post.town_slug);
  const url = `${base}/blog/${post.slug}`;
  const ld = [{
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.meta_description,
    image: [absImg(base, post.hero_photo_id, 'hero')],
    datePublished: new Date(post.published_at).toISOString(),
    dateModified: new Date(post.updated_at || post.published_at).toISOString(),
    mainEntityOfPage: url,
    author: { '@type': 'Organization', name: 'Beckmann Construction', url: `${base}/` },
    publisher: ORG(base),
    ...(t ? { about: { '@type': 'Place', name: `${t.name}, ${t.state}` } } : {}),
  }, {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${base}/blog` },
      ...(t ? [{ '@type': 'ListItem', position: 3, name: `${t.name}, ${t.state}`, item: `${base}/blog/town/${t.slug}` }] : []),
      { '@type': 'ListItem', position: t ? 4 : 3, name: post.title, item: url },
    ],
  }];
  if (post.faqs?.length) {
    ld.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: post.faqs.map(f => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    });
  }
  return ld;
}

export function listJsonLd(base, { name, path: p, posts }) {
  return [{
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name,
    url: `${base}${p}`,
    publisher: ORG(base),
    blogPost: posts.map(x => ({ '@type': 'BlogPosting', headline: x.title, url: `${base}/blog/${x.slug}`, datePublished: new Date(x.published_at).toISOString() })),
  }];
}
