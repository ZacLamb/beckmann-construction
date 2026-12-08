import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Nav from './components/Nav';
import Footer from './components/Footer';
import Home from './pages/Home';
import AboutPage from './pages/AboutPage';
import ServicesIndex from './pages/ServicesIndex';
import ServicePage from './pages/ServicePage';
import LocationsIndex from './pages/LocationsIndex';
import TownPage from './pages/TownPage';
import GalleryPage from './pages/GalleryPage';
import NotFound from './pages/NotFound';
import BlogIndex from './pages/BlogIndex';
import BlogPost from './pages/BlogPost';

const ROUTE_META = {
  '/': {
    title: 'Beckmann Construction | Complete Site Packages · Greater Boston',
    desc: 'Complete site packages, excavation and underground utilities for builders and homeowners across Greater Boston, North Shore, Southern NH and Southern Maine.',
  },
  '/about': {
    title: 'About | Beckmann Construction',
    desc: 'Family-owned site-work contractor serving Greater Boston since 2010. Meet owner Thomas Beckmann and learn how we serve builders and homeowners.',
  },
  '/services': {
    title: 'Services | Beckmann Construction',
    desc: 'Full-service excavation, foundations, underground utilities, drainage, retaining walls, demolition, and site preparation across Greater Boston.',
  },
  '/gallery': {
    title: 'Project Gallery | Beckmann Construction',
    desc: 'Browse photos of completed excavation, foundation, utility, and site-work projects from Beckmann Construction.',
  },
  '/locations': {
    title: 'Service Areas | Beckmann Construction',
    desc: 'Beckmann Construction serves Greater Boston, North Shore MA, Southern NH and Southern Maine with complete site packages.',
  },
};

const SERVICE_META = {
  excavation: {
    title: 'Excavation | Beckmann Construction',
    desc: 'Professional excavation services including foundation digs, basement lowering, and rough grading across Greater Boston.',
  },
  'site-preparation': {
    title: 'Site Preparation | Beckmann Construction',
    desc: 'Complete site prep: clearing, grading, erosion control, curb installs, and sod restoration for builders and homeowners.',
  },
  foundations: {
    title: 'Foundations | Beckmann Construction',
    desc: 'Foundation excavation, footing prep, slab work, and concrete coordination for new construction and additions.',
  },
  'underground-utilities': {
    title: 'Underground Utilities | Beckmann Construction',
    desc: 'Underground electrical conduit, domestic water, fire suppression, and sewer line installation and repair.',
  },
  drainage: {
    title: 'Drainage Solutions | Beckmann Construction',
    desc: 'French drains, catch basins, channel drains, and stormwater management systems for homes and commercial sites.',
  },
  'retaining-walls': {
    title: 'Retaining Walls | Beckmann Construction',
    desc: 'Structural and decorative retaining walls in boulder, block, and timber — designed to last.',
  },
  demolition: {
    title: 'Demolition | Beckmann Construction',
    desc: 'Residential demolition, structure removal, and site clearance with proper permitting and debris hauling.',
  },
  septics: {
    title: 'Septic Systems | Beckmann Construction',
    desc: 'Septic system installation and coordination for rural and suburban properties — coming soon.',
  },
};

function MetaUpdater() {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    let meta = ROUTE_META[path];

    if (!meta && path.startsWith('/services/')) {
      const slug = path.replace('/services/', '');
      meta = SERVICE_META[slug];
    }

    if (!meta && path.startsWith('/blog')) {
      // Blog pages set their own title and description
      return;
    }

    if (!meta && path.startsWith('/locations/')) {
      // Town pages set their own title via useEffect in TownPage
      return;
    }

    if (meta) {
      document.title = meta.title;
      let descEl = document.querySelector('meta[name="description"]');
      if (!descEl) {
        descEl = document.createElement('meta');
        descEl.name = 'description';
        document.head.appendChild(descEl);
      }
      descEl.content = meta.desc;
    }
  }, [location.pathname]);

  return null;
}

export default function App() {
  return (
    <>
      <MetaUpdater />
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesIndex />} />
        <Route path="/services/:slug" element={<ServicePage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/locations" element={<LocationsIndex />} />
        <Route path="/locations/:slug" element={<TownPage />} />
        <Route path="/blog" element={<BlogIndex mode="all" />} />
        <Route path="/blog/town/:slug" element={<BlogIndex mode="town" />} />
        <Route path="/blog/service/:slug" element={<BlogIndex mode="service" />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}
