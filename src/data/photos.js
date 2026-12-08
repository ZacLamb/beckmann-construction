// Cloudinary cloud name
const CLOUD = 'dfb57bedo';

// Build Cloudinary URL with transformations
export function imgUrl(publicId, preset = 'card') {
  // Accept photo ids (e.g. 'p014', 'n-demo1') as well as raw public ids
  const byId = typeof PHOTOS !== 'undefined' && PHOTOS.find(p => p.id === publicId);
  if (byId) publicId = byId.pid;
  // Locally hosted photos (public/photos/<id>-800.webp and -1600.webp)
  if (publicId && publicId.startsWith('local:')) {
    const name = publicId.slice(6);
    const size = preset === 'hero' || preset === 'full' ? 1600 : 800;
    return `/photos/${name}-${size}.webp`;
  }
  const presets = {
    thumb: 'w_400,h_300,c_fill,f_auto,q_auto',
    card:  'w_800,h_600,c_fill,f_auto,q_auto',
    hero:  'w_1600,h_900,c_fill,f_auto,q_auto',
    full:  'w_1920,f_auto,q_auto',
  };
  const t = presets[preset] || presets.card;
  return `https://res.cloudinary.com/${CLOUD}/image/upload/${t}/${publicId}`;
}

// Real Beckmann photo public IDs (from cloudinary-urls.json, first 82 entries)
// Mapped to categories based on audit photo key
const RAW_URLS = [
  "69ee8ad9717d5dd4e1315394_pwh2nf",   // 0 - P004 Foundation Work
  "69ee8ad9717d5dd4e1315395_y0dkhl",   // 1 - P003 Foundation Work
  "69ee8ad9b0e5e2bb7ff7e2ca_szpkiu",   // 2 - P005 Foundation Work
  "69ee89c6717d5dd4e1311d17_qnk2wl",   // 3 - P002 Foundation Work
  "69ee8b82717d5dd4e13176fe_ust05b",   // 4 - Domestic & Fire Suppression
  "69ee8b820d66f2a66567219e_xecyrl",   // 5 - Domestic & Fire Suppression
  "69ee8b820d66f2a66567219f_gdo1h6",   // 6 - Domestic & Fire Suppression
  "69ee8b820d66f2a66567219d_xnwooi",   // 7 - Domestic & Fire Suppression
  "69ee8c7605d4199001cbbd2e_xjmwai",   // 8 - Retaining Walls
  "69ee8b82717d5dd4e1317706_jatvnj",   // 9 - Domestic & Fire Suppression
  "69ee8bd0b0e5e2bb7ff81326_bpclzc",   // 10 - Underground Electrical
  "69ee8bd0717d5dd4e13185e9_dpjo09",   // 11 - Underground Electrical
  "69ee8c760d66f2a665675852_di8h9w",   // 12 - Retaining Walls
  "69ee8c76717d5dd4e131a591_dglrev",   // 13 - Retaining Walls
  "69ee8cbf9fe87a9994345d93_c8jrnc",   // 14 - Foundation & Excavation
  "69ee8c760d66f2a665675853_tgmcya",   // 15 - Retaining Walls
  "69ee8c76b0e5e2bb7ff83898_wbbtao",   // 16 - Retaining Walls
  "69ee8f9b9fe87a999434eb88_khnglm",   // 17 - Natural Rock Retaining Wall
  "69ee8cbf0d66f2a665676538_duoczi",   // 18 - Retaining Walls
  "69ee8f9ab0e5e2bb7ff8d301_uplrgb",   // 19 - Natural Rock Retaining Wall
  "69ee8c2805d4199001cbaef2_rvmclk",   // 20 - Retaining Walls
  "69ee8f9b9fe87a999434eb89_hnidi1",   // 21 - Natural Rock Retaining Wall
  "69ee8cea9fe87a9994346468_ycuf09",   // 22 - Grading
  "69ee8f9ab0e5e2bb7ff8d300_yauu2k",   // 23 - Natural Rock Retaining Wall
  "69ee8f9a0d66f2a66567ef10_dw4wgr",   // 24 - Natural Rock Retaining Wall
  "69ee8d2805d4199001cbdd1c_dfphvg",   // 25 - Domestic & Fire Suppression
  "69ee8d28717d5dd4e131c706_fzaugz",   // 26 - House Demolition
  "69ee8cea05d4199001cbd180_pxqokp",   // 27 - Grading
  "69ee8cea717d5dd4e131ba93_zanenn",   // 28 - Stump Removal
  "69ee8e6cb0e5e2bb7ff896f4_mqdoar",   // 29 - Curb Installation
  "69ee8d289fe87a9994347074_ilykov",   // 30 - House Demolition
  "69ee8d28717d5dd4e131c705_hlkugu",   // 31 - House Demolition
  "69ee8d28717d5dd4e131c704_kd4yly",   // 32 - House Demolition
  "69ee8e6cb0e5e2bb7ff896f3_x3puti",   // 33 - Curb Installation
  "69ee8eb90d66f2a66567c34f_vt0qyn",   // 34 - Handicap Ramp & Sidewalk
  "69ee8e6c717d5dd4e1320310_lwhqy5",   // 35 - Curb Installation
  "69ee8e6c9fe87a999434adc1_msyyrz",   // 36 - Curb Installation
  "69ee8e6cb0e5e2bb7ff896f5_darfkx",   // 37 - Curb Installation
  "69ee8f3405d4199001cc3ccd_cyhktm",   // 38 - Footing Prep & Pour
  "69ee8eb99fe87a999434bdcc_zluhlj",   // 39 - Handicap Ramp & Sidewalk
  "69ee8eb99fe87a999434bdb1_hquzmd",   // 40 - Handicap Ramp & Sidewalk
  "69ee8f3405d4199001cc3ccc_oh4njj",   // 41 - Footing Prep & Pour
  "69ee8f34717d5dd4e13226cb_wvbpho",   // 42 - Footing Prep & Pour
  "69ee959c9fe87a9994361f52_utyyur",   // 43 - Full Site Regrading & Driveway
  "69ee93f105d4199001cd2d29_bfbxbi",   // 44 - Foundations (Precast)
  "69ee93f10d66f2a66568c6ad_nqpyh9",   // 45 - Foundations (Precast)
  "69ee959c05d4199001cd7e82_rjxon4",   // 46 - Grading
  "69ee96f105d4199001cdc4a7_iowfhz",   // 47 - ADU Monolithic Pour
  "69ee94fd05d4199001cd5d85_tgiygl",   // 48 - Sewer Line Replacement
  "69ee96f10d66f2a665695919_seveh9",   // 49 - ADU Monolithic Pour
  "69ee959c717d5dd4e1336a8b_hx0jve",   // 50 - House Demolition
  "69ee94fd05d4199001cd5d84_zw4ryn",   // 51 - Sewer Line Replacement
  "69ee96f1b0e5e2bb7ffa456c_fvwagb",   // 52 - Underground Utilities (ADU trench)
  "69ee94fdb0e5e2bb7ff9ddc4_tgf6up",   // 53 - Sewer Line Replacement
  "69ee959c05d4199001cd7e81_pmdlgw",   // 54 - Full Site Regrading & Driveway
  "69ee959cb0e5e2bb7ff9ff03_byjlk1",   // 55 - Emergency Water Main Repair
  "69ee94fd717d5dd4e1334af9_fivccl",   // 56 - Sewer Main & Lines
  "69ee967fb0e5e2bb7ffa2d97_gqhxpd",   // 57 - Sewer Main & Lines
  "69ee967f717d5dd4e1339648_qxivd6",   // 58 - Sewer Main & Lines
  "69ee967fb0e5e2bb7ffa2d96_kkmu3g",   // 59 - Sewer Main & Lines
  "69ee959c0d66f2a6656915a1_iz2vvn",   // 60 - Emergency Water Main Repair
  "69ee959c0d66f2a6656915a0_mpwwl4",   // 61 - Emergency Water Main Repair
  "69ee967f05d4199001cdad90_muxtun",   // 62 - Sewer Main & Lines
  "69ee959c05d4199001cd7e83_aefmex",   // 63 - Emergency Water Main Repair
  "69ee96170d66f2a665693131_z1ylh6",   // 64 - Basement Lowering & Footings
  "69ee96179fe87a9994363bfb_tlms9u",   // 65 - Basement Lowering & Footings
  "69ee95439fe87a99943609c3_hzylaf",   // 66 - Basement Lowering & Footings
  "69ee96179fe87a9994363bfc_tyalve",   // 67 - Sod & Site Restoration
  "69ee967f9fe87a9994364e18_wqizvs",   // 68 - Sewer Main & Lines
  "69ee9543717d5dd4e1335755_ahifwe",   // 69 - Basement Lowering & Footings
  "69ee9543b0e5e2bb7ff9e99e_uk4aqe",   // 70 - Basement Lowering & Footings
  "69ee96170d66f2a665693130_wnnqjk",   // 71 - Basement Lowering & Footings
  "69ee95430d66f2a6656901e1_jv7a84",   // 72 - Basement Lowering & Footings
  "69ee9617717d5dd4e1338568_sy07gw",   // 73 - Basement Lowering & Footings
  "69ee95430d66f2a6656901d1_gejadi",   // 74 - Basement Lowering & Footings
  "69ee959c05d4199001cd7e80_nkjbyh",   // 75 - Full Site Regrading & Driveway
  "69ee9724b0e5e2bb7ffa4f42_hqyhs3",   // 76 - Full Site Regrading & Driveway
  "69ee9617b0e5e2bb7ffa1aee_u6c6o2",   // 77 - Basement Lowering & Footings
  "69ee95439fe87a99943609c2_vwecso",   // 78 - Basement Lowering & Footings
  "69ee9761b0e5e2bb7ffa592e_fyjj1j",   // 79 - Sewer Line Replacement
  "69ee9761717d5dd4e133c105_dbajyc",   // 80 - Sewer Line Replacement
  "69ee97610d66f2a665696bad_rvgovm",   // 81 - Sewer Line Replacement
];

// Photo categories and their service associations
export const CATEGORIES = [
  { id: 'foundation-work',          label: 'Foundation Work',           service: 'foundations' },
  { id: 'foundation-excavation',    label: 'Foundation & Excavation',   service: 'excavation' },
  { id: 'test-pit',                 label: 'Test Pits',                 service: 'excavation' },
  { id: 'basement-lowering',        label: 'Basement Lowering',         service: 'excavation' },
  { id: 'slab-work',                label: 'Slab Work',                 service: 'foundations' },
  { id: 'footing-prep',             label: 'Footing Prep & Pour',       service: 'foundations' },
  { id: 'adu-pour',                 label: 'ADU Monolithic Pour',       service: 'foundations' },
  { id: 'site-prep',                label: 'Site Preparation',          service: 'site-preparation' },
  { id: 'grading',                  label: 'Grading',                   service: 'site-preparation' },
  { id: 'full-site-regrading',      label: 'Full Site Regrading',       service: 'site-preparation' },
  { id: 'stump-removal',            label: 'Stump Removal',             service: 'site-preparation' },
  { id: 'curb-installation',        label: 'Curb Installation',         service: 'site-preparation' },
  { id: 'handicap-ramp',            label: 'Handicap Ramp & Sidewalk',  service: 'site-preparation' },
  { id: 'sod-restoration',          label: 'Sod & Site Restoration',    service: 'site-preparation' },
  { id: 'retaining-walls',          label: 'Retaining Walls',           service: 'retaining-walls' },
  { id: 'rock-retaining-wall',      label: 'Natural Rock Retaining',    service: 'retaining-walls' },
  { id: 'underground-electrical',   label: 'Underground Electrical',    service: 'underground-utilities' },
  { id: 'domestic-fire',            label: 'Domestic & Fire Suppression', service: 'underground-utilities' },
  { id: 'sewer-line',               label: 'Sewer Line Replacement',    service: 'underground-utilities' },
  { id: 'sewer-main',               label: 'Sewer Main & Lines',        service: 'underground-utilities' },
  { id: 'water-repair',             label: 'Emergency Water Repair',    service: 'underground-utilities' },
  { id: 'house-demolition',         label: 'House Demolition',          service: 'demolition' },
  { id: 'drainage',                 label: 'Drainage',                  service: 'drainage' },
];

// All photos with metadata
export const PHOTOS = [
  // ---- Dec 2026 job photos (hosted locally in /public/photos) ----
  // House Demolition (service: demolition)
  { id: 'n-demo1', pid: 'local:bk-c1be4108', cat: 'house-demolition', alt: 'Excavator demolishing a two-story house', caption: 'Tracked excavator taking down a two-story home for a new build.' },
  { id: 'n-demo2', pid: 'local:bk-c4a66cb6', cat: 'house-demolition', alt: 'Mini excavator pulling down a wood-frame building', caption: 'Compact excavator pulling down a wood-frame structure.' },
  { id: 'n-demo3', pid: 'local:bk-18d1bc88', cat: 'house-demolition', alt: 'Demolition debris seen from the excavator cab', caption: 'Operator view mid-demolition, roof and walls coming down.' },
  { id: 'n-demo4', pid: 'local:bk-f8b51558', cat: 'house-demolition', alt: 'Garage half demolished beside an excavator bucket', caption: 'Garage teardown, sorted straight into the dumpster.' },
  { id: 'n-demo5', pid: 'local:bk-03239670', cat: 'house-demolition', alt: 'Demolished garage debris pile and roll-off container', caption: 'Debris pile staged for the roll-off on a residential lot.' },
  { id: 'n-demo6', pid: 'local:bk-043ea73c', cat: 'house-demolition', alt: 'Mini excavator and dumpster before a garage demolition', caption: 'Equipment and dumpster in place the morning of demolition.' },
  { id: 'n-demo7', pid: 'local:bk-13dff5ee', cat: 'house-demolition', alt: 'Old white barn-style garage before demolition', caption: 'Before: the old garage, ready to come down.' },
  { id: 'n-demo8', pid: 'local:bk-231e5043', cat: 'house-demolition', alt: 'Cleared lot after a garage demolition', caption: 'After: structure gone and the lot cleared.' },
  { id: 'n-demo9', pid: 'local:bk-6270ba67', cat: 'house-demolition', alt: 'Excavator working through house demolition debris', caption: 'Working through demolition debris with a grapple-equipped loader.' },
  { id: 'n-demo10', pid: 'local:bk-fc99d1d7', cat: 'house-demolition', alt: 'Demolished home debris on a wooded lot', caption: 'Full house teardown on a wooded lot, cleanup underway.' },

  // Drainage (service: drainage)
  { id: 'n-drn1', pid: 'local:bk-a3b233e4', cat: 'drainage', alt: 'Worker raking drainage stone beside precast trench drain', caption: 'Drainage stone bed beside new precast trench drain sections.' },
  { id: 'n-drn2', pid: 'local:bk-f350665b', cat: 'drainage', alt: 'Drainage excavation beside a sidewalk with crew member', caption: 'Excavating for a drainage structure along a sidewalk.' },
  { id: 'n-drn3', pid: 'local:bk-d1fcda63', cat: 'drainage', alt: 'Precast trench drain set next to a stone-filled pit', caption: 'Precast trench drain set to grade next to the stone pit.' },
  { id: 'n-drn4', pid: 'local:bk-0d9769da', cat: 'drainage', alt: 'New catch basin grate set in crushed stone', caption: 'New catch basin grate set in crushed stone.' },
  { id: 'n-drn5', pid: 'local:bk-0b31e7c1', cat: 'drainage', alt: 'Two excavators at an oceanfront building', caption: 'Oceanfront drainage project with two excavators on a tight site.' },
  { id: 'n-drn6', pid: 'local:bk-5023a4d1', cat: 'drainage', alt: 'Trench drain channel cut across a waterfront parking area', caption: 'Trench drain channel cut across a waterfront parking area.' },
  { id: 'n-drn7', pid: 'local:bk-cb536632', cat: 'drainage', alt: 'Drain line and filter fabric along a coastal property', caption: 'Drain line and filter fabric along a coastal property.' },

  // Foundation & Excavation (service: excavation)
  { id: 'n-exc1', pid: 'local:bk-71191182', cat: 'foundation-excavation', alt: 'CAT 315 excavator spreading stone in a foundation hole', caption: 'CAT 315 spreading stone base in a new foundation hole, Weston MA.' },
  { id: 'n-exc2', pid: 'local:bk-b7280988', cat: 'foundation-excavation', alt: 'Compacted stone foundation pad with painted layout lines', caption: 'Stone pad compacted and footing layout painted, ready for forms.' },
  { id: 'n-exc3', pid: 'local:bk-649d9bb0', cat: 'foundation-excavation', alt: 'Skid steer and excavator at a foundation dig', caption: 'Skid steer and excavator on a new-home foundation dig, Weston MA.' },
  { id: 'n-exc4', pid: 'local:bk-9af4c613', cat: 'foundation-excavation', alt: 'Excavator lifting a large boulder out of an excavation', caption: 'Pulling a boulder out of the cut during foundation excavation.' },
  { id: 'n-pit1', pid: 'local:bk-7338ec8e', cat: 'test-pit', alt: 'Test pit dug in a wooded lot while the crew observes', caption: 'Deep test pit with the engineer in the hole, Weston MA.' },
  { id: 'n-pit2', pid: 'local:bk-ef39aaa2', cat: 'test-pit', alt: 'Test pit excavation in a wooded lot from the cab', caption: 'Test pit dug on a wooded lot, viewed from the cab.' },

  // Footing Prep & Pour (service: foundations)
  { id: 'n-ftg1', pid: 'local:bk-93e22c62', cat: 'footing-prep', alt: 'Footing forms set on a stone base with crew', caption: 'Footing forms set on compacted stone, Weston MA.' },
  { id: 'n-ftg2', pid: 'local:bk-846674b5', cat: 'footing-prep', alt: 'Poured concrete footings with equipment behind', caption: 'Poured footings stripped and ready for walls.' },
  { id: 'n-ftg3', pid: 'local:bk-c6eb643e', cat: 'footing-prep', alt: 'Stepped concrete footing outline in an excavation', caption: 'Stepped footing layout after the pour.' },
  { id: 'n-ftg4', pid: 'local:bk-4cf4a2fe', cat: 'footing-prep', alt: 'Footing outline along a hillside excavation', caption: 'Footings poured along a hillside cut.' },
  { id: 'n-ftg5', pid: 'local:bk-ab0bb35f', cat: 'footing-prep', alt: 'Concrete footings with form boards stacked', caption: 'Footing perimeter with form boards stacked for reuse.' },
  { id: 'n-ftg6', pid: 'local:bk-cfb6d066', cat: 'footing-prep', alt: 'Footing corner against a steep excavated bank', caption: 'Footing corner set tight against a steep bank.' },

  // Site Preparation / Clearing (service: site-preparation)
  { id: 'n-site1', pid: 'local:bk-52aff91a', cat: 'site-prep', alt: 'Two excavators and a grapple loader clearing a lot', caption: 'Lot clearing with two excavators and a grapple-equipped loader.' },
  { id: 'n-site2', pid: 'local:bk-19754ef5', cat: 'site-prep', alt: 'Excavator stripping topsoil and roots on a lot', caption: 'Stripping topsoil and roots ahead of the foundation dig.' },
  { id: 'n-site3', pid: 'local:bk-71171127', cat: 'site-prep', alt: 'Full crew of machines working a cleared lot in Weston', caption: 'Full fleet working a cleared lot in Weston, MA.' },
  { id: 'n-site4', pid: 'local:bk-1a7bf682', cat: 'site-prep', alt: 'Excavator arriving on a lowboy trailer', caption: 'Excavator arriving by lowboy for a new site job.' },

  // Foundation Work (service: foundations)
  { id: 'p004', pid: RAW_URLS[0],  cat: 'foundation-work',       alt: 'Foundation wall forms and bracing',           caption: 'Steel wall forms in place, ready for concrete.' },
  { id: 'p003', pid: RAW_URLS[1],  cat: 'foundation-work',       alt: 'Concrete foundation walls beside a home',     caption: 'Concrete foundation walls and exterior coating.' },
  { id: 'p005', pid: RAW_URLS[2],  cat: 'foundation-work',       alt: 'Crane and foundation forms on a jobsite',     caption: 'Crane and wall forms in place during construction.' },
  { id: 'p002', pid: RAW_URLS[3],  cat: 'foundation-work',       alt: 'Concrete placement equipment above a foundation', caption: 'Concrete placement at a formed foundation.' },

  // Foundation & Excavation / Basement Lowering (service: excavation)
  { id: 'p014', pid: RAW_URLS[14], cat: 'foundation-excavation', alt: 'Excavation beside a residential building',   caption: 'Deep excavation along a building foundation.' },
  { id: 'p117', pid: RAW_URLS[70], cat: 'basement-lowering',     alt: 'Interior excavation with compact equipment', caption: 'Compact excavator working inside a stripped structure.' },
  { id: 'p118', pid: RAW_URLS[69], cat: 'basement-lowering',     alt: 'Interior excavation in progress',            caption: 'Interior excavation with compact excavator.' },
  { id: 'p119', pid: RAW_URLS[66], cat: 'basement-lowering',     alt: 'Open excavation along an interior wall',     caption: 'Open excavation during basement lowering project.' },
  { id: 'p120', pid: RAW_URLS[78], cat: 'basement-lowering',     alt: 'Basement interior floor excavation',         caption: 'Basement lowering with compact equipment.' },
  { id: 'p121', pid: RAW_URLS[72], cat: 'basement-lowering',     alt: 'Interior floor and concrete along a wall',   caption: 'Interior floor work during basement lowering.' },
  { id: 'p122', pid: RAW_URLS[74], cat: 'basement-lowering',     alt: 'Tight excavation beside temporary supports', caption: 'Compact excavator through a tight opening with temporary supports.' },
  { id: 'pb1',  pid: RAW_URLS[64], cat: 'basement-lowering',     alt: 'Basement lowering project in progress',      caption: 'Excavation phase of basement lowering project.' },
  { id: 'pb2',  pid: RAW_URLS[65], cat: 'basement-lowering',     alt: 'Basement lowering interior work',            caption: 'Basement floor lowering, interior stage.' },
  { id: 'pb3',  pid: RAW_URLS[71], cat: 'basement-lowering',     alt: 'Basement lowering, excavation complete',     caption: 'Excavation complete ahead of new floor pour.' },
  { id: 'pb4',  pid: RAW_URLS[73], cat: 'basement-lowering',     alt: 'Basement interior concrete and opening',     caption: 'Interior concrete work alongside a rectangular opening.' },
  { id: 'pb5',  pid: RAW_URLS[77], cat: 'basement-lowering',     alt: 'Basement lowering project, final stages',    caption: 'Final stages of basement lowering project.' },

  // Footing Prep & Pour (service: foundations)
  { id: 'p083', pid: RAW_URLS[42], cat: 'footing-prep',          alt: 'Timber footing forms beside a foundation',  caption: 'Timber footing forms beside an exposed building foundation.' },
  { id: 'p084', pid: RAW_URLS[38], cat: 'footing-prep',          alt: 'Overhead view of intersecting footing forms', caption: 'Intersecting footing forms viewed from above.' },
  { id: 'p085', pid: RAW_URLS[41], cat: 'footing-prep',          alt: 'Fresh concrete footings in excavated area',  caption: 'Fresh concrete footings beside an existing building.' },
  { id: 'p044', pid: RAW_URLS[44], cat: 'footing-prep',          alt: 'Precast concrete supports on a site',       caption: 'Level spanning rectangular concrete supports.' },
  { id: 'p045', pid: RAW_URLS[45], cat: 'footing-prep',          alt: 'Worker measuring beside concrete supports',  caption: 'Worker measuring next to precast pier system.' },

  // ADU Monolithic Pour (service: foundations)
  { id: 'p105', pid: RAW_URLS[52], cat: 'adu-pour',              alt: 'Green pipe in utility trench to a slab',    caption: 'Utility trench leading to ADU slab pour area.' },
  { id: 'p107', pid: RAW_URLS[49], cat: 'adu-pour',              alt: 'Wide view of ADU slab with excavator',      caption: 'ADU monolithic slab and surrounding jobsite.' },
  { id: 'p106', pid: RAW_URLS[47], cat: 'adu-pour',              alt: 'Concrete slab with raised perimeter',       caption: 'Concrete slab with raised perimeter and utility openings after placement.' },

  // Site Preparation / Grading (service: site-preparation)
  { id: 'p049', pid: RAW_URLS[27], cat: 'grading',               alt: 'Compact excavator moving soil at a wooded edge', caption: 'Compact excavator grading along a wooded lot edge.' },
  { id: 'p050', pid: RAW_URLS[22], cat: 'grading',               alt: 'Overhead view of excavation and rocky soil', caption: 'Rocky soil and rough grading progress from above.' },
  { id: 'p048', pid: RAW_URLS[46], cat: 'grading',               alt: 'Mini excavator clearing and grading',       caption: 'Mini excavator on grading project, roadside edge.' },

  // Full Site Regrading & Driveway (service: site-preparation)
  { id: 'p123', pid: RAW_URLS[75], cat: 'full-site-regrading',   alt: 'Excavator shaping a roadside slope',        caption: 'Excavator shaping earthwork on a residential lot.' },
  { id: 'p124', pid: RAW_URLS[76], cat: 'full-site-regrading',   alt: 'Cleared ground and excavator at driveway',  caption: 'Cleared ground beside a wooded driveway route.' },
  { id: 'p125', pid: RAW_URLS[43], cat: 'full-site-regrading',   alt: 'Full site regrading across wooded lot',     caption: 'Rough grading across a residential wooded lot.' },
  { id: 'p126', pid: RAW_URLS[54], cat: 'full-site-regrading',   alt: 'Fresh equipment tracks on cleared slope',   caption: 'Fresh equipment tracks across a cleared slope.' },

  // Stump Removal (service: site-preparation)
  { id: 'p046', pid: RAW_URLS[28], cat: 'stump-removal',         alt: 'Mini excavator lifting a large root ball',  caption: 'Mini excavator lifting a root ball beside a road.' },

  // Curb Installation (service: site-preparation)
  { id: 'p068', pid: RAW_URLS[36], cat: 'curb-installation',     alt: 'Excavator positioning a curb section',      caption: 'Excavator positioning curb section alongside building.' },
  { id: 'p069', pid: RAW_URLS[35], cat: 'curb-installation',     alt: 'Excavator beside a narrow curb trench',     caption: 'Narrow curb trench with excavator in position.' },
  { id: 'p070', pid: RAW_URLS[33], cat: 'curb-installation',     alt: 'Street-side curb work with equipment',      caption: 'Street-side curb work and equipment outside adjacent houses.' },
  { id: 'p071', pid: RAW_URLS[29], cat: 'curb-installation',     alt: 'Running a plate compactor beside the curb', caption: 'Plate compactor beside curb during preparation.' },
  { id: 'p072', pid: RAW_URLS[37], cat: 'curb-installation',     alt: 'Wide view of curb excavation along a street', caption: 'Wide curb excavation along a residential street.' },

  // Handicap Ramp & Sidewalk (service: site-preparation)
  { id: 'p079', pid: RAW_URLS[40], cat: 'handicap-ramp',         alt: 'New concrete sidewalk along a street',      caption: 'New concrete sidewalk placement along the street.' },
  { id: 'p080', pid: RAW_URLS[34], cat: 'handicap-ramp',         alt: 'Completed sidewalk with contrasting panel',  caption: 'Completed sidewalk with contrasting panel at path entrance.' },
  { id: 'p081', pid: RAW_URLS[39], cat: 'handicap-ramp',         alt: 'Concrete walkway along a dark building',    caption: 'Concrete walkway along building with edge boards in place.' },

  // Sod & Site Restoration (service: site-preparation)
  { id: 'p132', pid: RAW_URLS[67], cat: 'sod-restoration',       alt: 'Sod laid across a residential front yard',  caption: 'Sod partially laid across a front yard after grading.' },

  // Retaining Walls (service: retaining-walls)
  { id: 'p033', pid: RAW_URLS[8],  cat: 'retaining-walls',       alt: 'Masonry wall beside a raised entry',        caption: 'Masonry wall beside a raised concrete entry and timber posts.' },
  { id: 'p034', pid: RAW_URLS[15], cat: 'retaining-walls',       alt: 'Wide view of building frontage and wall',   caption: 'Building frontage with retaining wall under construction.' },
  { id: 'p035', pid: RAW_URLS[12], cat: 'retaining-walls',       alt: 'Compactor and excavator at a block wall',   caption: 'Compactor and excavator in front of a block retaining wall.' },
  { id: 'p036', pid: RAW_URLS[16], cat: 'retaining-walls',       alt: 'Wall base and loose blocks by a building',  caption: 'Wall base and block placement beside a building.' },
  { id: 'p037', pid: RAW_URLS[13], cat: 'retaining-walls',       alt: 'First course of hollow blocks in a trench', caption: 'First course of hollow blocks along a prepared trench.' },
  { id: 'p039', pid: RAW_URLS[18], cat: 'retaining-walls',       alt: 'Close view of early block course at corner', caption: 'Early block course around a corner during construction.' },
  { id: 'p040', pid: RAW_URLS[20], cat: 'retaining-walls',       alt: 'Stone base and layout lines in a side yard', caption: 'Stone base and layout lines for narrow side-yard wall.' },

  // Natural Rock Retaining Wall (service: retaining-walls)
  { id: 'p041', pid: RAW_URLS[17], cat: 'rock-retaining-wall',   alt: 'Excavator working between buildings and trees', caption: 'Excavator working between a building and trees during rock wall install.' },
  { id: 'p042', pid: RAW_URLS[24], cat: 'rock-retaining-wall',   alt: 'Compactor and grading along a foundation', caption: 'Compaction and grading alongside a building foundation.' },
  { id: 'p043', pid: RAW_URLS[21], cat: 'rock-retaining-wall',   alt: 'Boulders and grading path at a wall site',  caption: 'Boulders and graded path at rock wall jobsite.' },
  { id: 'p044b', pid: RAW_URLS[23], cat: 'rock-retaining-wall',  alt: 'Level on a round form beside a rock border', caption: 'Level on a round form beside a rock border.' },
  { id: 'p045b', pid: RAW_URLS[19], cat: 'rock-retaining-wall',  alt: 'Side yard grading beside a foundation',     caption: 'Side-yard grading with clear stone wall base.' },

  // Underground Electrical / Domestic & Fire Suppression (service: underground-utilities)
  { id: 'p031', pid: RAW_URLS[11], cat: 'underground-electrical', alt: 'Green underground box and conduit',         caption: 'Green underground electrical box and conduit beside a building.' },
  { id: 'p032', pid: RAW_URLS[10], cat: 'underground-electrical', alt: 'Small copper pipe tapping a larger main',  caption: 'Service tap on a utility pipe during underground electrical work.' },
  { id: 'p026', pid: RAW_URLS[4],  cat: 'domestic-fire',          alt: 'Crew member in street excavation',         caption: 'Crew member at a street excavation beside an excavator.' },
  { id: 'p027', pid: RAW_URLS[25], cat: 'domestic-fire',          alt: 'Crew working at an open road cut',         caption: 'Crew working at an open roadway cut during utility installation.' },
  { id: 'p028', pid: RAW_URLS[26], cat: 'domestic-fire',          alt: 'House demolition scope beside a building', caption: 'Wide work area during demolition and utility phase.' },
  { id: 'p029', pid: RAW_URLS[6],  cat: 'domestic-fire',          alt: 'Worker beside exposed pipe and fittings',  caption: 'Worker beside exposed pipe fittings in an open utility trench.' },
  { id: 'p030', pid: RAW_URLS[9],  cat: 'domestic-fire',          alt: 'Crew member working in a utility cut',     caption: 'Crew member working inside a utility cut.' },
  { id: 'p027b', pid: RAW_URLS[7], cat: 'domestic-fire',          alt: 'Crew and tools at road-side utility cut',  caption: 'Crew and tools at a road-side utility cut with stone bedding.' },
  { id: 'p027c', pid: RAW_URLS[5], cat: 'domestic-fire',          alt: 'Utility work at a street excavation',      caption: 'Fire suppression and domestic utility work at road cut.' },

  // Sewer Line Replacement (service: underground-utilities)
  { id: 'p108', pid: RAW_URLS[48], cat: 'sewer-line',             alt: 'Worker and green pipe in a trench',        caption: 'Worker and green pipe sections in an open sewer trench.' },
  { id: 'p110', pid: RAW_URLS[56], cat: 'sewer-line',             alt: 'Worker joining green pipe sections',       caption: 'Worker joining green pipe sections beside a ladder.' },
  { id: 'p111', pid: RAW_URLS[53], cat: 'sewer-line',             alt: 'Narrow excavation between fence and building', caption: 'Narrow excavation before sewer line installation.' },
  { id: 'p109', pid: RAW_URLS[51], cat: 'sewer-line',             alt: 'Trench with green pipe along a fence',     caption: 'Green pipe extending along a wood fence in a sewer trench.' },
  { id: 'p079b', pid: RAW_URLS[79], cat: 'sewer-line',            alt: 'Sewer line replacement in progress',       caption: 'Open trench during sewer line replacement project.' },
  { id: 'p080b', pid: RAW_URLS[80], cat: 'sewer-line',            alt: 'Sewer trench with pipe placement',         caption: 'Pipe placement during sewer line replacement.' },
  { id: 'p081b', pid: RAW_URLS[81], cat: 'sewer-line',            alt: 'Completed sewer line connection',          caption: 'Completed sewer connection point in an open trench.' },

  // Sewer Main & Lines (service: underground-utilities)
  { id: 'p112', pid: RAW_URLS[58], cat: 'sewer-main',             alt: 'Gravel base and excavator at access structure', caption: 'Gravel base and excavator alongside access structure.' },
  { id: 'p113', pid: RAW_URLS[57], cat: 'sewer-main',             alt: 'Round access structure with green lines',   caption: 'Round access structure and connected green lines beside a building.' },
  { id: 'p114', pid: RAW_URLS[59], cat: 'sewer-main',             alt: 'Restored drive surface between buildings',  caption: 'Restored driveway surface between buildings after sewer work.' },
  { id: 'p115', pid: RAW_URLS[62], cat: 'sewer-main',             alt: 'Crew at an access structure near a building', caption: 'Crew working near access structure with sewer lines.' },
  { id: 'p116', pid: RAW_URLS[68], cat: 'sewer-main',             alt: 'Utility line alongside a foundation wall',  caption: 'Utility line running alongside a foundation wall.' },

  // Emergency Water Main Repair (service: underground-utilities)
  { id: 'p057', pid: RAW_URLS[55], cat: 'water-repair',           alt: 'Excavator opening a cut beside a truck',   caption: 'Excavator opening a pavement cut during water main repair.' },
  { id: 'p060', pid: RAW_URLS[60], cat: 'water-repair',           alt: 'Stone base in road cut before restoration', caption: 'Stone base in a square road cut before pavement restoration.' },
  { id: 'p061', pid: RAW_URLS[61], cat: 'water-repair',           alt: 'Truck tipping stone into roadway excavation', caption: 'Truck tipping stone into roadway excavation.' },
  { id: 'p063', pid: RAW_URLS[63], cat: 'water-repair',           alt: 'Hose and exposed material in wet excavation', caption: 'Hose and exposed material as a close-up detail of water repair.' },

  // House Demolition (service: demolition)
  { id: 'p051', pid: RAW_URLS[50], cat: 'house-demolition',       alt: 'Excavator removing timbers from a building', caption: 'Compact excavator removing timbers from a partially dismantled building.' },
  { id: 'p053', pid: RAW_URLS[31], cat: 'house-demolition',       alt: 'Excavator pulling apart framing',           caption: 'Excavator pulling apart framing beside a partially demolished structure.' },
  { id: 'p056', pid: RAW_URLS[32], cat: 'house-demolition',       alt: 'Excavator lifting debris above structure',  caption: 'Excavator lifting debris above a partially demolished structure.' },
  { id: 'p052', pid: RAW_URLS[30], cat: 'house-demolition',       alt: 'Demolition and utility work in progress',   caption: 'Wide work area combining demolition and utility phases.' },
];

// Photos grouped by service slug for filtered gallery
export const SERVICE_CATEGORY_MAP = {
  'excavation':          ['foundation-excavation', 'test-pit', 'basement-lowering'],
  'site-preparation':    ['site-prep', 'grading', 'full-site-regrading', 'stump-removal', 'curb-installation', 'handicap-ramp', 'sod-restoration'],
  'foundations':         ['foundation-work', 'slab-work', 'footing-prep', 'adu-pour'],
  'underground-utilities': ['underground-electrical', 'domestic-fire', 'sewer-line', 'sewer-main', 'water-repair'],
  'drainage':            ['drainage'],
  'retaining-walls':     ['retaining-walls', 'rock-retaining-wall'],
  'demolition':          ['house-demolition'],
  'septics':             [],
};

// Homepage hero photos (curated selection)
export const HERO_PHOTOS = [
  PHOTOS.find(p => p.id === 'n-exc3'), // Weston foundation dig
  PHOTOS.find(p => p.id === 'n-demo1'), // House demolition
  PHOTOS.find(p => p.id === 'p004'),  // Foundation wall forms
  PHOTOS.find(p => p.id === 'n-drn5'), // Oceanfront drainage
  PHOTOS.find(p => p.id === 'p113'),  // Sewer main - round access structure
  PHOTOS.find(p => p.id === 'p107'),  // ADU wide slab view
  PHOTOS.find(p => p.id === 'p041'),  // Rock retaining wall excavator
  PHOTOS.find(p => p.id === 'p053'),  // Demolition excavator
  PHOTOS.find(p => p.id === 'p085'),  // Footing prep concrete
  PHOTOS.find(p => p.id === 'p123'),  // Full site regrading
  PHOTOS.find(p => p.id === 'p033'),  // Masonry retaining wall
].filter(Boolean);

// Job site videos (public/videos), shown on service pages and the gallery
export const VIDEOS = [
  { id: 'v3479', src: '/videos/img_3479.mp4', poster: '/videos/img_3479.jpg', service: 'demolition', caption: 'Excavator starting a house teardown.' },
  { id: 'v2741', src: '/videos/img_2741.mp4', poster: '/videos/img_2741.jpg', service: 'demolition', caption: 'Demolition cleanup from the operator\'s seat.' },
  { id: 'v2748', src: '/videos/img_2748.mp4', poster: '/videos/img_2748.jpg', service: 'demolition', caption: 'Debris sorted into roll-offs after demolition.' },
  { id: 'v2751', src: '/videos/img_2751.mp4', poster: '/videos/img_2751.jpg', service: 'site-preparation', caption: 'Walkthrough of a cleared lot ready for construction.' },
];
