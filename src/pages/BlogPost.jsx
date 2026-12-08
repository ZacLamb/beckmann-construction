import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import BlogCard from '../components/BlogCard';
import { imgUrl } from '../data/photos';
import { TOWNS } from '../data/towns';
import { SERVICES } from '../data/services';
import { fetchPost, takeInitial, setMeta, fmtDate } from '../data/blog';
import NotFound from './NotFound';

export default function BlogPost() {
  const { slug } = useParams();
  const [state, setState] = useState(() => {
    const d = takeInitial('post', slug);
    return d ? { slug, post: d.post, related: d.related } : null;
  });

  useEffect(() => {
    if (state?.slug === slug) return;
    let live = true;
    setState(null);
    fetchPost(slug)
      .then(d => { if (live) setState(d ? { slug, ...d } : { slug, post: null, related: [] }); })
      .catch(() => { if (live) setState({ slug, post: null, related: [], error: true }); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const post = state?.slug === slug ? state.post : undefined;

  useEffect(() => {
    if (post) setMeta(`${post.title} | Beckmann Construction`, post.meta_description);
  }, [post]);

  if (post === undefined) return <main className="page"><div className="container section"><p className="blog-empty">Loading article…</p></div></main>;
  if (post === null) return <NotFound />;

  const town = TOWNS.find(t => t.slug === post.town_slug);
  const service = SERVICES.find(s => s.slug === post.service_slug);

  return (
    <main className="page">
      <article className="blog-post">
        <header className="blog-post__header">
          <div className="container blog-post__narrow">
            <nav className="blog-crumbs" aria-label="Breadcrumb">
              <ol>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/blog">Blog</Link></li>
                {town && <li><Link to={`/blog/town/${town.slug}`}>{town.name}, {town.state}</Link></li>}
                <li><span aria-current="page">{post.title}</span></li>
              </ol>
            </nav>
            <p className="blog-post__kicker">
              {town && <Link to={`/blog/town/${town.slug}`}>{town.name}, {town.state}</Link>}
              {service && <> · <Link to={`/blog/service/${service.slug}`}>{service.title}</Link></>}
            </p>
            <h1>{post.title}</h1>
            <p className="blog-post__date">
              By Beckmann Construction · <time dateTime={new Date(post.published_at).toISOString()}>{fmtDate(post.published_at)}</time>
            </p>
          </div>
        </header>

        <div className="container blog-post__narrow">
          <figure className="blog-post__hero">
            <img
              src={imgUrl(post.hero_photo_id, 'hero')}
              alt={service ? `${service.title} work by Beckmann Construction` : 'Beckmann Construction job site'}
              fetchpriority="high" width="1600" height="900"
            />
          </figure>
          {/* body_html is generated and sanitized on the server (allowlisted tags and links only) */}
          <div className="blog-post__content" dangerouslySetInnerHTML={{ __html: post.body_html }} />

          {post.faqs?.length > 0 && (
            <section className="blog-post__faqs">
              <h2>Frequently asked questions</h2>
              {post.faqs.map((f, i) => (
                <details key={i}><summary>{f.question}</summary><p>{f.answer}</p></details>
              ))}
            </section>
          )}

          {post.sources?.length > 0 && (
            <section className="blog-post__sources">
              <h2>Sources</h2>
              <ol>
                {post.sources.map(s => <li key={s.url}><a href={s.url} rel="noopener" target="_blank">{s.title}</a></li>)}
              </ol>
            </section>
          )}

          <aside className="blog-post__cta">
            <h2>Need {service ? service.title.toLowerCase() : 'site work'} in {town ? town.name : 'your town'}?</h2>
            <p>Beckmann Construction handles complete site packages across Greater Boston, the North Shore, Southern NH and Southern Maine.</p>
            <Link className="btn btn--gold" to={`/?service=${post.service_slug || ''}#contact`}>Request a Free Estimate</Link>
            {service && <Link className="btn btn--outline" to={`/services/${service.slug}`}>About our {service.title.toLowerCase()} work</Link>}
          </aside>
        </div>
      </article>

      {state.related?.length > 0 && (
        <section className="section section--dark">
          <div className="container">
            <h2 style={{ marginBottom: 24 }}>More from the blog</h2>
            <div className="blog-grid">{state.related.map(p => <BlogCard key={p.slug} post={p} />)}</div>
          </div>
        </section>
      )}
    </main>
  );
}
