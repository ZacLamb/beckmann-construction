import { Link } from 'react-router-dom';
import { imgUrl } from '../data/photos';
import { TOWNS } from '../data/towns';
import { SERVICES } from '../data/services';
import { fmtDate } from '../data/blog';

export default function BlogCard({ post }) {
  const town = TOWNS.find(t => t.slug === post.town_slug);
  const service = SERVICES.find(s => s.slug === post.service_slug);
  return (
    <article className="blog-card">
      <Link className="blog-card__img" to={`/blog/${post.slug}`} tabIndex={-1} aria-hidden="true">
        <img src={imgUrl(post.hero_photo_id, 'card')} alt="" loading="lazy" width="800" height="600" />
      </Link>
      <div className="blog-card__body">
        <p className="blog-card__meta">
          {town ? `${town.name}, ${town.state}` : ''}{service ? ` · ${service.title}` : ''}
        </p>
        <h3 className="blog-card__title"><Link to={`/blog/${post.slug}`}>{post.title}</Link></h3>
        <p className="blog-card__excerpt">{post.excerpt}</p>
        <p className="blog-card__date">{fmtDate(post.published_at)}</p>
      </div>
    </article>
  );
}
