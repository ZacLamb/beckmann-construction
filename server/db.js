import pg from 'pg';

const { Pool } = pg;

export const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : undefined,
      max: 5,
    })
  : null;

export const hasDb = () => Boolean(pool);

export async function migrate() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS blog_posts (
      id               SERIAL PRIMARY KEY,
      slug             TEXT UNIQUE NOT NULL,
      title            TEXT NOT NULL,
      meta_description TEXT,
      excerpt          TEXT,
      body_html        TEXT NOT NULL,
      faqs             JSONB NOT NULL DEFAULT '[]',
      sources          JSONB NOT NULL DEFAULT '[]',
      town_slug        TEXT,
      service_slug     TEXT,
      angle            TEXT,
      hero_photo_id    TEXT,
      word_count       INT,
      model            TEXT,
      status           TEXT NOT NULL DEFAULT 'published',
      published_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS blog_posts_pub_idx ON blog_posts (status, published_at DESC);
    CREATE INDEX IF NOT EXISTS blog_posts_town_idx ON blog_posts (town_slug);
    CREATE INDEX IF NOT EXISTS blog_posts_service_idx ON blog_posts (service_slug);

    CREATE TABLE IF NOT EXISTS blog_runs (
      id           SERIAL PRIMARY KEY,
      started_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
      finished_at  TIMESTAMPTZ,
      status       TEXT NOT NULL DEFAULT 'running',
      trigger      TEXT,
      town_slug    TEXT,
      service_slug TEXT,
      post_slug    TEXT,
      error        TEXT,
      usage        JSONB
    );
  `);
}

const SUMMARY_COLS = `slug, title, meta_description, excerpt, town_slug, service_slug,
  hero_photo_id, word_count, status, published_at, updated_at`;

function where({ town, service, status = 'published' }) {
  const clauses = [];
  const params = [];
  if (status !== 'any') { params.push(status); clauses.push(`status = $${params.length}`); }
  if (town) { params.push(town); clauses.push(`town_slug = $${params.length}`); }
  if (service) { params.push(service); clauses.push(`service_slug = $${params.length}`); }
  return { sql: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', params };
}

export async function listPosts({ town, service, status, limit = 12, offset = 0 } = {}) {
  if (!pool) return { posts: [], total: 0 };
  const w = where({ town, service, status });
  const total = Number((await pool.query(`SELECT count(*) FROM blog_posts ${w.sql}`, w.params)).rows[0].count);
  const rows = (await pool.query(
    `SELECT ${SUMMARY_COLS} FROM blog_posts ${w.sql}
     ORDER BY published_at DESC LIMIT $${w.params.length + 1} OFFSET $${w.params.length + 2}`,
    [...w.params, limit, offset],
  )).rows;
  return { posts: rows, total };
}

export async function getPost(slug, { includeDrafts = false } = {}) {
  if (!pool) return null;
  const r = await pool.query(
    `SELECT * FROM blog_posts WHERE slug = $1 ${includeDrafts ? '' : "AND status = 'published'"}`,
    [slug],
  );
  return r.rows[0] || null;
}

export async function relatedPosts(post, limit = 3) {
  if (!pool) return [];
  return (await pool.query(
    `SELECT ${SUMMARY_COLS} FROM blog_posts
     WHERE status = 'published' AND slug <> $1 AND (town_slug = $2 OR service_slug = $3)
     ORDER BY (town_slug = $2)::int + (service_slug = $3)::int DESC, published_at DESC
     LIMIT $4`,
    [post.slug, post.town_slug, post.service_slug, limit],
  )).rows;
}

export async function allPublishedForSitemap() {
  if (!pool) return [];
  return (await pool.query(
    `SELECT slug, town_slug, service_slug, updated_at FROM blog_posts
     WHERE status = 'published' ORDER BY published_at DESC`,
  )).rows;
}

// Post counts per town|service pair (any status except deleted) for the rotation
export async function coverage() {
  if (!pool) return [];
  return (await pool.query(
    `SELECT town_slug, service_slug, count(*)::int AS n, max(published_at) AS last
     FROM blog_posts GROUP BY town_slug, service_slug`,
  )).rows;
}

export async function recentTitles({ town, service, limit = 25 }) {
  if (!pool) return [];
  return (await pool.query(
    `SELECT title FROM blog_posts WHERE town_slug = $1 OR service_slug = $2
     ORDER BY published_at DESC LIMIT $3`,
    [town, service, limit],
  )).rows.map(r => r.title);
}

export async function usedSourceUrls(town) {
  if (!pool) return [];
  const rows = (await pool.query(
    `SELECT sources FROM blog_posts WHERE town_slug = $1 ORDER BY published_at DESC LIMIT 40`,
    [town],
  )).rows;
  return rows.flatMap(r => (r.sources || []).map(s => s.url));
}

export async function slugExists(slug) {
  return (await pool.query('SELECT 1 FROM blog_posts WHERE slug = $1', [slug])).rowCount > 0;
}

export async function insertPost(p) {
  const r = await pool.query(
    `INSERT INTO blog_posts (slug, title, meta_description, excerpt, body_html, faqs, sources,
       town_slug, service_slug, angle, hero_photo_id, word_count, model, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
    [p.slug, p.title, p.meta_description, p.excerpt, p.body_html, JSON.stringify(p.faqs || []),
      JSON.stringify(p.sources || []), p.town_slug, p.service_slug, p.angle, p.hero_photo_id,
      p.word_count, p.model, p.status || 'published'],
  );
  return r.rows[0];
}

export async function setStatus(slug, status) {
  const r = await pool.query(
    `UPDATE blog_posts SET status = $2, updated_at = now(),
       published_at = CASE WHEN $2 = 'published' AND status <> 'published' THEN now() ELSE published_at END
     WHERE slug = $1 RETURNING slug, status`,
    [slug, status],
  );
  return r.rows[0] || null;
}

export async function deletePost(slug) {
  return (await pool.query('DELETE FROM blog_posts WHERE slug = $1', [slug])).rowCount > 0;
}

export async function startRun({ trigger, town, service }) {
  return (await pool.query(
    `INSERT INTO blog_runs (trigger, town_slug, service_slug) VALUES ($1,$2,$3) RETURNING id`,
    [trigger, town, service],
  )).rows[0].id;
}

export async function finishRun(id, { status, postSlug = null, error = null, usage = null }) {
  await pool.query(
    `UPDATE blog_runs SET finished_at = now(), status = $2, post_slug = $3, error = $4, usage = $5 WHERE id = $1`,
    [id, status, postSlug, error, usage ? JSON.stringify(usage) : null],
  );
}

export async function listRuns(limit = 20) {
  if (!pool) return [];
  return (await pool.query(`SELECT * FROM blog_runs ORDER BY started_at DESC LIMIT $1`, [limit])).rows;
}

// True when a scheduled run already succeeded today (America/New_York), so a
// restart around publish time can't double-post.
export async function scheduledRunSucceededToday() {
  const r = await pool.query(
    `SELECT 1 FROM blog_runs WHERE trigger = 'schedule' AND status = 'success'
       AND (started_at AT TIME ZONE 'America/New_York')::date = (now() AT TIME ZONE 'America/New_York')::date
     LIMIT 1`,
  );
  return r.rowCount > 0;
}
