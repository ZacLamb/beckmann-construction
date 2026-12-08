import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { SERVICES } from '../data/services';

const GHL_WEBHOOK = 'https://services.leadconnectorhq.com/hooks/Q3f4uWajLepsNBBtd19Q/webhook-trigger/43e395b6-ff79-4bf9-9823-f027f6f7f84c';

function ContactForm() {
  const firstFieldRef = useRef(null);

  return (
    <div id="contact" className="contact-section">
      <h2 style={{ marginBottom: 8 }}>Request a <span className="gold">Free Estimate</span></h2>
      <p style={{ color: 'var(--muted)', marginBottom: 24, maxWidth: 480 }}>
        Tell us about your project and we'll get back to you within one business day.
      </p>
      <form
        className="form-wrap"
        onSubmit={async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const data = Object.fromEntries(fd);
          const btn = e.target.querySelector('button[type=submit]');
          btn.disabled = true;
          btn.textContent = 'Sending…';
          try {
            await fetch(GHL_WEBHOOK, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(data),
            });
            e.target.closest('.contact-section').querySelector('.form-success').style.display = 'block';
            e.target.style.display = 'none';
          } catch {
            btn.disabled = false;
            btn.textContent = 'Send Request';
            const err = e.target.querySelector('.form-error');
            if (err) err.style.display = 'block';
          }
        }}
      >
        <div className="form-grid">
          <div className="field">
            <label htmlFor="firstName">First Name *</label>
            <input ref={firstFieldRef} id="firstName" name="firstName" type="text" required autoComplete="given-name" />
          </div>
          <div className="field">
            <label htmlFor="lastName">Last Name *</label>
            <input id="lastName" name="lastName" type="text" required autoComplete="family-name" />
          </div>
          <div className="field">
            <label htmlFor="email">Email *</label>
            <input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input id="phone" name="phone" type="tel" autoComplete="tel" />
          </div>
          <div className="field field--full">
            <label htmlFor="service">Service Needed</label>
            <select id="service" name="service">
              <option value="">– Select a service –</option>
              {SERVICES.map(s => (
                <option key={s.slug} value={s.slug}>{s.title}</option>
              ))}
              <option value="other">Other / Not Sure</option>
            </select>
          </div>
          <div className="field field--full">
            <label htmlFor="town">Town / City</label>
            <input id="town" name="town" type="text" autoComplete="address-level2" />
          </div>
          <div className="field field--full">
            <label htmlFor="message">Project Description</label>
            <textarea id="message" name="message" rows={4} placeholder="Describe your project, timeline, and any questions…" />
          </div>
        </div>
        <div className="form-error" style={{ display: 'none', marginTop: 8 }}>
          Something went wrong. Please try again or call us directly.
        </div>
        <button type="submit" className="btn btn--gold" style={{ marginTop: 20 }}>
          Send Request
        </button>
        <p className="form-note">We respond within one business day. No spam, ever.</p>
      </form>
      <div className="form-success" style={{ display: 'none', marginTop: 16 }}>
        <strong style={{ color: 'var(--gold)' }}>✓ Request received!</strong>
        <p style={{ marginTop: 8, color: 'var(--muted)' }}>
          Thanks — we'll be in touch within one business day.
        </p>
      </div>
    </div>
  );
}

export default function Footer() {
  const navigate = useNavigate();
  const location = useLocation();
  const scrollPendingRef = useRef(false);

  // Handle #contact hash navigation including repeat clicks
  useEffect(() => {
    function scrollToContact() {
      const el = document.getElementById('contact');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
          const first = el.querySelector('input, select, textarea');
          if (first) first.focus();
        }, 400);
      }
    }

    if (location.hash === '#contact') {
      if (location.pathname === '/') {
        scrollToContact();
      } else {
        scrollPendingRef.current = true;
        navigate('/');
      }
    }
  }, [location.hash, location.pathname, location.key]);

  // After navigating to home, scroll to contact
  useEffect(() => {
    if (scrollPendingRef.current && location.pathname === '/') {
      scrollPendingRef.current = false;
      setTimeout(() => {
        const el = document.getElementById('contact');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          const first = el.querySelector('input, select, textarea');
          if (first) first.focus();
        }
      }, 100);
    }
  }, [location.pathname]);

  function handleContactClick(e) {
    e.preventDefault();
    if (location.pathname === '/') {
      const el = document.getElementById('contact');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
          const first = el.querySelector('input, select, textarea');
          if (first) first.focus();
        }, 400);
      }
    } else {
      navigate('/#contact');
    }
  }

  return (
    <>
      {/* Contact section lives in Footer so it's on every page */}
      <section className="section section--darker" style={{ padding: '64px 0' }}>
        <div className="container">
          <ContactForm />
        </div>
      </section>

      <footer className="footer">
        <div className="footer__inner">
          <div className="footer__brand">
            <h3><span className="gold">Beckmann</span> Construction</h3>
            <p>
              Complete site packages — excavation, foundations, underground utilities,
              drainage, and more — serving Greater Boston, North Shore, Southern NH,
              and Southern Maine since 2010.
            </p>
            <p style={{ marginTop: 12, fontSize: '0.9rem', color: 'var(--muted)' }}>
              MA Lic. #CS-109893
            </p>
          </div>

          <div className="footer__col">
            <h4>Services</h4>
            <ul>
              {SERVICES.map(s => (
                <li key={s.slug}>
                  <Link to={`/services/${s.slug}`}>{s.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h4>Company</h4>
            <ul>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/gallery">Project Gallery</Link></li>
              <li><Link to="/locations">Service Areas</Link></li>
              <li><Link to="/blog">Blog</Link></li>
              <li><a href="/#contact" onClick={handleContactClick}>Get a Quote</a></li>
            </ul>
          </div>

          <div className="footer__col">
            <h4>Contact</h4>
            <ul>
              <li><a href="tel:+16175551234">Call Us</a></li>
              <li><a href="mailto:info@beckmannconstructionco.com">Email Us</a></li>
              <li><a href="/#contact" onClick={handleContactClick}>Request Estimate</a></li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} Beckmann Construction Co. All rights reserved.</span>
          <span>Greater Boston · North Shore · Southern NH · Southern ME</span>
        </div>
      </footer>
    </>
  );
}
