export default function VideoGrid({ videos }) {
  return (
    <div className="video-grid">
      {videos.map(v => (
        <figure key={v.id} className="video-grid__item">
          <video
            src={v.src}
            poster={v.poster}
            controls
            muted
            playsInline
            preload="none"
            loading="lazy"
            width="720"
            height="1280"
          />
          {v.caption && <figcaption>{v.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
