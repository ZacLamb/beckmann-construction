import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BlogCard from './BlogCard';
import { fetchPosts } from '../data/blog';

// "Latest articles" strip for town and service pages. Renders nothing until
// there are articles for that town or service.
export default function LatestPosts({ town, service, title, moreHref }) {
  const [posts, setPosts] = useState([]);
  useEffect(() => {
    let live = true;
    fetchPosts({ town, service, limit: 3 })
      .then(d => { if (live) setPosts(d.posts || []); })
      .catch(() => {});
    return () => { live = false; };
  }, [town, service]);

  if (!posts.length) return null;
  return (
    <section className="section section--dark">
      <div className="container">
        <div className="latest-posts__head">
          <h2>{title}</h2>
          {moreHref && <Link to={moreHref} className="btn btn--outline">All articles →</Link>}
        </div>
        <div className="blog-grid">
          {posts.map(p => <BlogCard key={p.slug} post={p} />)}
        </div>
      </div>
    </section>
  );
}
