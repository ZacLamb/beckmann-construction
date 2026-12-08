import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import BlogCard from '../components/BlogCard';
import { TOWNS } from '../data/towns';
import { SERVICES } from '../data/services';
import { fetchPosts, takeInitial, setMeta } from '../data/blog';
import NotFound from './NotFound';

export default function BlogIndex({ mode = 'all' }) {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);
  const town = mode === 'town' ? TOWNS.find(t => t.slug === slug) : null;
  const service = mode === 'service' ? SERVICES.find(s => s.slug === slug && !s.pending) : null;
  const basePath = town ? `/blog/town/${town.slug}` : service ? `/blog/service/${service.slug}` : '/blog';
  const key = `${basePath}?page=${page}`;

  const [data, setData] = useState(() => takeInitial('list', key));
  const [error, setError] = useState(false);

  let heading = 'Site Work News & Guides';
  let intro = 'Local news, permits and practical advice on excavation, drainage, utilities and site work across Greater Boston, the North Shore, Southern NH and Southern Maine.';
  if (town) {
    heading = `${town.name}, ${town.state} Site Work News`;
    intro = `Local news and practical guides for building, excavation and site work in ${town.name}, ${town.state}.`;
  } else if (service) {
    heading = `${service.title} Articles`;
    intro = `Local news and guides about ${service.title.toLowerCase()} across the towns Beckmann Construction serves.`;
  }

  useEffect(() => {
    setMeta(`${heading}${page > 1 ? ` (Page ${page})` : ''} | Beckmann Construction`, intro);
    if (data && data.key === key) return;
    let live = true;
    setError(false);
    fetchPosts({ town: town?.slug, service: service?.slug, page })
      .then(d => { if (live) setData({ ...d, key }); })
      .catch(() => { if (live) setError(true); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (mode !== 'all' && !town && !service) return <NotFound />;

  const posts = data?.key === key ? data.posts : null;
  return (
    <main className="page">
      <section className="blog-hero">
        <div className="container">
          <nav className="blog-crumbs" aria-label="Breadcrumb">
            <ol>
              <li><Link to="/">Home</Link></li>
              {mode === 'all' ? <li><span aria-current="page">Blog</span></li> : (
                <>
                  <li><Link to="/blog">Blog</Link></li>
                  <li><span aria-current="page">{town ? `${town.name}, ${town.state}` : service.title}</span></li>
                </>
              )}
            </ol>
          </nav>
          <h1>{heading}</h1>
          <p className="blog-hero__intro">{intro}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {mode === 'all' && (
            <div className="blog-filters">
              <span className="blog-filters__label">By service:</span>
              {SERVICES.filter(s => !s.pending).map(s => (
                <Link key={s.slug} to={`/blog/service/${s.slug}`} className="filter-btn">{s.title}</Link>
              ))}
            </div>
          )}

          {error && <p className="blog-empty">Articles couldn't load. Please refresh the page.</p>}
          {!error && !posts && <p className="blog-empty">Loading articles…</p>}
          {posts && posts.length === 0 && <p className="blog-empty">New articles are on the way. Check back soon.</p>}
          {posts && posts.length > 0 && (
            <div className="blog-grid">
              {posts.map(p => <BlogCard key={p.slug} post={p} />)}
            </div>
          )}

          {data?.pages > 1 && (
            <nav className="blog-pager" aria-label="Pagination">
              {page > 1 ? <Link className="btn btn--outline" to={page - 1 > 1 ? `${basePath}?page=${page - 1}` : basePath}>← Newer</Link> : <span />}
              <span>Page {page} of {data.pages}</span>
              {page < data.pages ? <Link className="btn btn--outline" to={`${basePath}?page=${page + 1}`}>Older →</Link> : <span />}
            </nav>
          )}

          {mode === 'all' && (
            <div className="blog-towns">
              <h2>Articles by town</h2>
              <div className="blog-towns__list">
                {TOWNS.map(t => <Link key={t.slug} to={`/blog/town/${t.slug}`}>{t.name}, {t.state}</Link>)}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
