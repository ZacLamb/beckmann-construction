import Anthropic from '@anthropic-ai/sdk';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import { TOWNS } from '../src/data/towns.js';
import { SERVICES } from '../src/data/services.js';
import { PHOTOS, SERVICE_CATEGORY_MAP } from '../src/data/photos.js';
import * as db from './db.js';

export const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';
const STATE_NAMES = { MA: 'Massachusetts', NH: 'New Hampshire', ME: 'Maine' };

export const LIVE_SERVICES = SERVICES.filter(s => !s.pending);

// Research angles per service. Each run rotates to the next angle for that
// town/service pair, so repeat visits look at the topic from a new side.
const ANGLES = {
  excavation: [
    'new home construction, teardowns and building permit activity in town',
    'local soil, ledge and groundwater conditions that affect digging',
    'additions, basements and lot work homeowners are taking on',
    'town planning board and zoning decisions affecting new construction',
  ],
  'site-preparation': [
    'tree removal, lot clearing and protected-tree rules',
    'conservation commission, wetlands and erosion control requirements',
    'seasonal timing: frost, spring thaw and the local building season',
    'driveways, grading and site restoration on residential lots',
  ],
  foundations: [
    'new construction and additions being permitted in town',
    'building code, inspections and permit process for new foundations',
    'accessory dwelling units (ADUs) and how local rules treat them',
    'frost depth, soils and what they mean for footings',
  ],
  'underground-utilities': [
    'water main, sewer and road projects run by the town or utility',
    'connecting a home to town water and sewer, and the permits involved',
    'fire suppression and water service requirements for new homes',
    'road opening permits and utility work schedules',
  ],
  drainage: [
    'recent storms, flooding and stormwater problems in town',
    'local stormwater bylaws and what they require of property owners',
    'wet basements, runoff and drainage fixes for older homes',
    'town drainage, culvert and catch basin infrastructure projects',
  ],
  'retaining-walls': [
    'sloped lots, erosion and hillside building in town',
    'permits and engineering rules for retaining walls',
    'coastal and waterfront erosion issues (where relevant)',
    'landscape and hardscape projects homeowners are planning',
  ],
  demolition: [
    'teardowns and redevelopment activity in town',
    'demolition permits, demolition delay and historic review rules',
    'hazardous materials (asbestos, lead) rules before demolition',
    'replacing outdated garages, outbuildings and additions',
  ],
};

function client() {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY is not set');
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

const town = slug => TOWNS.find(t => t.slug === slug);
const service = slug => SERVICES.find(s => s.slug === slug);

// ---- Programmatic rotation: next town x service pair with the least coverage ----
export async function pickNextTarget() {
  const cov = await db.coverage();
  const pair = new Map(cov.map(r => [`${r.town_slug}|${r.service_slug}`, r.n]));
  const townTotals = {}; const serviceTotals = {};
  for (const r of cov) {
    townTotals[r.town_slug] = (townTotals[r.town_slug] || 0) + r.n;
    serviceTotals[r.service_slug] = (serviceTotals[r.service_slug] || 0) + r.n;
  }
  let best = null;
  for (const t of TOWNS) {
    for (const s of LIVE_SERVICES) {
      const score = [pair.get(`${t.slug}|${s.slug}`) || 0, townTotals[t.slug] || 0, serviceTotals[s.slug] || 0, Math.random()];
      if (!best || compare(score, best.score) < 0) best = { town: t.slug, service: s.slug, score };
    }
  }
  return { town: best.town, service: best.service, pairCount: best.score[0] };
}
function compare(a, b) { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; }

// ---- Step 1: research local news with Claude's web search tool ----
const SEARCH_TOOLS = [
  { type: 'web_search_20260318', name: 'web_search' },                               // dynamic filtering
  { type: 'web_search_20260318', name: 'web_search', allowed_callers: ['direct'] },  // plain search
  { type: 'web_search_20250305', name: 'web_search' },                               // oldest version
];

async function research(api, t, s, angle) {
  const today = new Date().toISOString().slice(0, 10);
  const used = await db.usedSourceUrls(t.slug);
  const prompt = `Today is ${today}. You are researching for the blog of Beckmann Construction, a site-work and excavation contractor.

Town: ${t.name}, ${STATE_NAMES[t.state]}
Service the article will connect to: ${s.title} (${s.description})
Research angle: ${angle}

Search for recent local information about ${t.name}, ${t.state} that relates to this angle. Prefer the last 6 months. Good sources: the town website (DPW, planning board, conservation commission, building department), local newspapers and news sites, state agencies, the regional utility. Run several searches with different wording.

Then write a research brief:
1. "Facts": 5-10 bullet points. Each bullet states one specific fact, its date if known, and the source name. Only include facts you found in the search results.
2. "Local context": 2-4 bullets of durable facts about the town that matter for ${s.title.toLowerCase()} work (terrain, housing stock, local rules), only from sources.
3. "Article ideas": 2-3 article angles that connect the news to ${s.title.toLowerCase()} for local homeowners and builders.

If little recent news exists, say so plainly and lean on official town information. Never invent facts.${used.length ? `\n\nThese sources were already used in earlier articles for this town; find different ones if you can:\n${used.slice(0, 25).join('\n')}` : ''}`;

  let lastErr;
  for (const tool of SEARCH_TOOLS) {
    try {
      const searchTool = {
        ...tool,
        max_uses: 6,
        user_location: { type: 'approximate', city: t.name, region: STATE_NAMES[t.state], country: 'US', timezone: 'America/New_York' },
      };
      const messages = [{ role: 'user', content: prompt }];
      const blocks = [];
      const usage = { input_tokens: 0, output_tokens: 0, web_search_requests: 0 };
      for (let i = 0; i < 5; i++) {
        const resp = await api.messages.create({ model: MODEL, max_tokens: 6000, tools: [searchTool], messages });
        blocks.push(...resp.content);
        usage.input_tokens += resp.usage?.input_tokens || 0;
        usage.output_tokens += resp.usage?.output_tokens || 0;
        usage.web_search_requests += resp.usage?.server_tool_use?.web_search_requests || 0;
        if (resp.stop_reason !== 'pause_turn') break;
        messages.push({ role: 'assistant', content: resp.content }); // resume the paused turn
      }
      const brief = blocks.filter(b => b.type === 'text').map(b => b.text).join('');
      const sources = [];
      const seen = new Set();
      for (const b of blocks) {
        for (const c of b.citations || []) {
          if (c.type === 'web_search_result_location' && c.url && !seen.has(c.url)) {
            seen.add(c.url);
            sources.push({ url: c.url, title: c.title || c.url });
          }
        }
      }
      return { brief, sources, usage };
    } catch (err) {
      lastErr = err;
      // Only fall through to the next tool version on a request-shape error
      if (err?.status !== 400) break;
    }
  }
  console.warn('[blog] research failed, writing without fresh news:', lastErr?.message);
  return { brief: '', sources: [], usage: null, researchError: lastErr?.message };
}

// ---- Step 2: write the article as structured output ----
const ARTICLE_TOOL = {
  name: 'publish_article',
  description: 'Publish the finished blog article.',
  input_schema: {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'Under 65 characters. Includes the town name and the service topic.' },
      slug: { type: 'string', description: 'URL slug, lowercase words separated by hyphens, under 70 characters, includes the town.' },
      meta_description: { type: 'string', description: '140-155 characters for search results. Includes the town and a reason to click.' },
      excerpt: { type: 'string', description: 'One or two sentences summarizing the article for listing pages.' },
      body_markdown: { type: 'string', description: 'The article body in Markdown, without an H1.' },
      faqs: {
        type: 'array',
        items: {
          type: 'object',
          properties: { question: { type: 'string' }, answer: { type: 'string' } },
          required: ['question', 'answer'],
        },
      },
    },
    required: ['title', 'slug', 'meta_description', 'excerpt', 'body_markdown', 'faqs'],
  },
};

function companyFacts() {
  return `Beckmann Construction is a family-owned site-work contractor (Massachusetts license CS-109893) serving Greater Boston, the North Shore, Southern New Hampshire and Southern Maine since 2010.
Services (link path in brackets):
${LIVE_SERVICES.map(s => `- ${s.title} [/services/${s.slug}]: ${s.description}`).join('\n')}
Septic work is not offered yet.`;
}

async function write(api, t, s, angle, research) {
  const related = LIVE_SERVICES.filter(x => x.slug !== s.slug).map(x => `${x.title} [/services/${x.slug}]`).join(', ');
  const priorTitles = await db.recentTitles({ town: t.slug, service: s.slug });
  const sourceList = research.sources.map((x, i) => `[${i + 1}] ${x.title} — ${x.url}`).join('\n');

  const system = `You write blog articles for Beckmann Construction's website. The readers are homeowners, builders and property managers in ${t.name}, ${t.state} and nearby towns. The goal is useful local content that ranks in search for "${s.title.toLowerCase()}" in ${t.name} and brings in estimate requests.

${companyFacts()}

Rules:
- 900-1,300 words. Markdown with ## and ### headings. No H1 (the page adds the title).
- Open with the local news or local situation in ${t.name}, then explain what it means for ${s.title.toLowerCase()} work, then practical guidance.
- Use "${t.name}" naturally in the first 100 words and in at least two headings.
- Facts about ${t.name} must come from the research brief. Link each news fact to its source with a Markdown link, using only URLs from the source list. If the brief has no news, write practical local guidance without claiming specific recent events.
- Never invent statistics, prices, dates, quotes, permit numbers, named projects, customer stories or Beckmann job history. Don't state permit rules as certain unless a source says so; tell readers to confirm with the ${t.name} building department.
- Internal links (relative paths exactly as written): link to [${s.title}](/services/${s.slug}) at least once, to [${t.name}](/locations/${t.slug}) at least once, and to one related service from: ${related}.
- End with a section titled "## Planning a ${s.title.toLowerCase()} project in ${t.name}?" that invites readers to [request a free estimate](/?service=${s.slug}#contact).
- Plain, confident, helpful tone. Short paragraphs. No hype words like "game-changer", "unlock", "dive in", "navigate the complexities".
- 3-4 FAQs that a ${t.name} homeowner would actually search for, with direct 2-3 sentence answers.
- Don't repeat the topic of these existing articles:
${priorTitles.map(x => `  - ${x}`).join('\n') || '  (none yet)'}`;

  const user = `Research angle: ${angle}

Research brief:
${research.brief || '(No recent local news was found. Write practical local guidance.)'}

Source list (only link to these):
${sourceList || '(none)'}

Write the article and publish it with the publish_article tool.`;

  const resp = await api.messages.create({
    model: MODEL,
    max_tokens: 8000,
    system,
    tools: [ARTICLE_TOOL],
    tool_choice: { type: 'tool', name: 'publish_article' },
    messages: [{ role: 'user', content: user }],
  });
  const block = resp.content.find(b => b.type === 'tool_use' && b.name === 'publish_article');
  if (!block) throw new Error(`Article tool not called (stop_reason: ${resp.stop_reason})`);
  return { article: block.input, usage: resp.usage };
}

// ---- Turn the article into safe HTML with valid links ----
const VALID_INTERNAL = new Set([
  '/', '/about', '/services', '/gallery', '/locations', '/blog',
  ...SERVICES.map(s => `/services/${s.slug}`),
  ...TOWNS.map(t => `/locations/${t.slug}`),
]);

const normUrl = u => String(u).trim().replace(/#.*$/, '').replace(/\/$/, '');

export function toSafeHtml(markdown, allowedExternal) {
  const raw = marked.parse(markdown || '', { async: false });
  // Pass 1: strict allowlist. Anchors keep only href, so they are flat and well formed.
  const clean = sanitizeHtml(raw, {
    allowedTags: ['h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'blockquote',
      'table', 'thead', 'tbody', 'tr', 'th', 'td', 'hr', 'br', 'code'],
    allowedAttributes: { a: ['href'] },
    allowedSchemes: ['http', 'https'],
    allowProtocolRelative: false,
  });
  // Pass 2: keep only valid internal links and researched sources; other links become plain text.
  return clean.replace(/<a href="([^"]*)">([\s\S]*?)<\/a>/g, (whole, rawHref, inner) => {
    const href = rawHref.replace(/&amp;/g, '&');
    if (href.startsWith('/')) {
      return VALID_INTERNAL.has(href.split(/[?#]/)[0]) ? `<a href="${rawHref}">${inner}</a>` : inner;
    }
    if (/^https?:\/\//.test(href) && (!allowedExternal || allowedExternal.has(normUrl(href)))) {
      return `<a href="${rawHref}" rel="noopener" target="_blank">${inner}</a>`;
    }
    return inner;
  }).replace(/<a(?![^>]*href)[^>]*>([\s\S]*?)<\/a>/g, '$1');
}

export function slugify(str) {
  return String(str).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70).replace(/-+$/, '');
}

function pickHeroPhoto(serviceSlug, n) {
  const cats = SERVICE_CATEGORY_MAP[serviceSlug] || [];
  const pool = PHOTOS.filter(p => cats.includes(p.cat));
  const list = pool.length ? pool : PHOTOS;
  return list[n % list.length].id;
}

// ---- Public entry point ----
let running = false;
export const isRunning = () => running;

export async function generatePost({ townSlug, serviceSlug, trigger = 'manual' } = {}) {
  if (!db.hasDb()) throw new Error('DATABASE_URL is not set');
  if (running) throw new Error('A generation is already running');
  running = true;
  let runId;
  try {
    const target = townSlug && serviceSlug
      ? { town: townSlug, service: serviceSlug, pairCount: 0 }
      : { ...(await pickNextTarget()), ...(townSlug ? { town: townSlug } : {}), ...(serviceSlug ? { service: serviceSlug } : {}) };
    const t = town(target.town);
    const s = service(target.service);
    if (!t || !s || s.pending) throw new Error(`Unknown town/service: ${target.town}/${target.service}`);

    runId = await db.startRun({ trigger, town: t.slug, service: s.slug });
    const angles = ANGLES[s.slug] || ['local construction news'];
    const angle = angles[target.pairCount % angles.length];

    const api = client();
    const res = await research(api, t, s, angle);
    const { article, usage } = await write(api, t, s, angle, res);

    // Only keep sources the article actually links to
    const allowed = new Set(res.sources.map(x => normUrl(x.url)));
    const bodyHtml = toSafeHtml(article.body_markdown, allowed);
    const linked = new Set([...bodyHtml.matchAll(/href="(https?:[^"]+)"/g)].map(m => normUrl(m[1].replace(/&amp;/g, '&'))));
    const sources = res.sources.filter(x => linked.has(normUrl(x.url)));

    let slug = slugify(article.slug || article.title) || slugify(`${s.title} ${t.name} ${t.state}`);
    if (!slug.includes(slugify(t.name))) slug = slugify(`${slug}-${t.name}-${t.state}`);
    let unique = slug; let i = 2;
    while (await db.slugExists(unique)) unique = `${slug}-${i++}`;

    const text = bodyHtml.replace(/<[^>]+>/g, ' ');
    const post = await db.insertPost({
      slug: unique,
      title: String(article.title).slice(0, 120),
      meta_description: String(article.meta_description || article.excerpt || '').slice(0, 170),
      excerpt: String(article.excerpt || '').slice(0, 400),
      body_html: bodyHtml,
      faqs: (article.faqs || []).slice(0, 6).map(f => ({ question: String(f.question), answer: String(f.answer) })),
      sources,
      town_slug: t.slug,
      service_slug: s.slug,
      angle,
      hero_photo_id: pickHeroPhoto(s.slug, target.pairCount + Math.floor(Math.random() * 7)),
      word_count: text.split(/\s+/).filter(Boolean).length,
      model: MODEL,
      status: process.env.BLOG_REVIEW === 'true' ? 'draft' : 'published',
    });

    await db.finishRun(runId, {
      status: 'success',
      postSlug: post.slug,
      error: res.researchError ? `research: ${res.researchError}` : null,
      usage: { research: res.usage, write: usage },
    });
    console.log(`[blog] published ${post.slug} (${t.slug} / ${s.slug})`);
    return post;
  } catch (err) {
    console.error('[blog] generation failed:', err);
    if (runId) await db.finishRun(runId, { status: 'error', error: String(err?.message || err) }).catch(() => {});
    throw err;
  } finally {
    running = false;
  }
}
