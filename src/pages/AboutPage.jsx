import { Link } from 'react-router-dom';
import { imgUrl } from '../data/photos';

// Use a site-prep or excavation photo for owner portrait placeholder
const OWNER_PID = 'beckmann/p041'; // action shot

export default function AboutPage() {
  return (
    <main className="page">
      {/* Hero */}
      <section style={{
        background: 'linear-gradient(to bottom, var(--bg2), var(--bg))',
        padding: '64px 0 48px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div className="container">
          <p style={{ color: 'var(--gold)', fontFamily: 'Bebas Neue', letterSpacing: '0.1em', marginBottom: 8 }}>
            OUR STORY
          </p>
          <h1>Built on <span className="gold">Honest Work</span></h1>
        </div>
      </section>

      {/* Owner section */}
      <section className="section">
        <div className="container">
          <div className="about-owner">
            <div className="about-owner__img">
              <img
                src={imgUrl(OWNER_PID, 'card')}
                alt="Thomas Beckmann, owner of Beckmann Construction"
              />
            </div>
            <div>
              <h2 style={{ marginBottom: 16 }}>Thomas Beckmann<br /><span style={{ fontSize: '1rem', fontFamily: 'Barlow', color: 'var(--muted)', fontWeight: 400, letterSpacing: 0 }}>Owner & Operator</span></h2>
              <p style={{ color: 'var(--muted)', lineHeight: 1.75, marginBottom: 16 }}>
                Thomas started Beckmann Construction in 2010 with a single excavator and a commitment
                to doing site work right. What began as a local excavation company has grown into a
                full-service site contractor serving builders, developers, and homeowners across
                Greater Boston, the North Shore, Southern New Hampshire, and Southern Maine.
              </p>
              <p style={{ color: 'var(--muted)', lineHeight: 1.75, marginBottom: 16 }}>
                Every project still runs through Thomas. When you call Beckmann, you talk to the
                owner — someone who can answer questions about scheduling, scope, and soil conditions
                without putting you on hold.
              </p>
              <p style={{ color: 'var(--muted)', lineHeight: 1.75 }}>
                Our crews self-perform all earthwork: excavation, underground utilities, drainage,
                grading, and site preparation. Concrete foundations and flatwork are handled by our
                long-standing concrete subcontractor — a team we've worked alongside for over a decade
                and trust completely. The result is seamless coordination from the first dig through
                final grade, without the finger-pointing that happens when too many subs are on a site.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section section--dark">
        <div className="container">
          <h2 style={{ marginBottom: 32 }}>How We Work</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: 24 }}>
            {[
              { title: 'Direct Communication', body: 'No project managers between you and the person making decisions. Thomas is reachable throughout every job.' },
              { title: 'Accurate Estimates', body: "We price jobs carefully and stick to them. If something unexpected comes up, we tell you before we act — not after." },
              { title: 'Clean Jobsites', body: 'We stage materials responsibly, protect adjacent surfaces, and leave sites clean at the end of every day.' },
              { title: 'Permit Ready', body: "We know the local permitting landscape in every town we serve and can pull the right permits before work begins." },
            ].map(v => (
              <div key={v.title} style={{ padding: 24, border: '1px solid var(--border)', borderRadius: 4 }}>
                <h3 style={{ marginBottom: 10, fontSize: '1.1rem', color: 'var(--gold)' }}>{v.title}</h3>
                <p style={{ color: 'var(--muted)', lineHeight: 1.65, fontSize: '0.95rem' }}>{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service area */}
      <section className="section">
        <div className="container" style={{ maxWidth: 720 }}>
          <h2 style={{ marginBottom: 16 }}>Where We Work</h2>
          <p style={{ color: 'var(--muted)', lineHeight: 1.75, marginBottom: 16 }}>
            Beckmann Construction serves four regions: Greater Boston and MetroWest, the North Shore
            from Salem to Newburyport, Southern New Hampshire including Nashua and Manchester, and
            Southern Maine from Kittery to Portland.
          </p>
          <p style={{ color: 'var(--muted)', lineHeight: 1.75, marginBottom: 24 }}>
            If you're not sure whether your town is in our service area, just reach out. We'll tell
            you straight.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/locations" className="btn btn--outline">View All Service Areas</Link>
            <a href="/#contact" className="btn btn--gold" onClick={e => {
              e.preventDefault();
              if (window.location.pathname === '/') {
                const el = document.getElementById('contact');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              } else {
                window.location.href = '/#contact';
              }
            }}>Get a Free Estimate</a>
          </div>
        </div>
      </section>
    </main>
  );
}
