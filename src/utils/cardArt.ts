// Generates crisp, topic-matched Netflix-dark SVG card artwork as data URIs
// so every section card matches its subject (no random picsum.photos images).

type CardTheme =
  | 'experience'
  | 'education'
  | 'skills'
  | 'certifications'
  | 'conferences'
  | 'research'
  | 'publications'
  | 'interests'
  | 'rankings'
  | 'about'
  | 'glance'
  | 'talks'
  | 'contact'
  | 'problems'
  | 'collaborate'
  | 'currently'
  | 'funfacts'
  | 'iitb'
  | 'iitd';

const THEME_CONFIG: Record<CardTheme, { accent: string; accent2: string; tag: string; motif: string }> = {
  experience: {
    accent: '#2196f3',
    accent2: '#0d47a1',
    tag: 'CAREER & TEACHING',
    motif: `<rect x="195" y="42" width="66" height="48" rx="6" fill="none" stroke="#2196f3" stroke-width="3"/><path d="M214 42 v-10 h28 v10" fill="none" stroke="#2196f3" stroke-width="3"/><line x1="195" y1="62" x2="261" y2="62" stroke="#2196f3" stroke-width="2.5"/>`,
  },
  education: {
    accent: '#DB202C',
    accent2: '#7f1d1d',
    tag: 'ACADEMIC DEGREES',
    motif: `<polygon points="228,36 268,54 228,72 188,54" fill="none" stroke="#DB202C" stroke-width="3"/><path d="M202 61 v20 c0 8 52 8 52 0 v-20" fill="none" stroke="#DB202C" stroke-width="3"/><line x1="268" y1="54" x2="268" y2="82" stroke="#DB202C" stroke-width="2.5"/>`,
  },
  skills: {
    accent: '#00bcd4',
    accent2: '#004d40',
    tag: 'AI &amp; ML STACK',
    motif: `<rect x="200" y="38" width="56" height="56" rx="8" fill="none" stroke="#00bcd4" stroke-width="3"/><circle cx="228" cy="66" r="12" fill="none" stroke="#00bcd4" stroke-width="3"/><line x1="212" y1="28" x2="212" y2="38" stroke="#00bcd4" stroke-width="3"/><line x1="244" y1="28" x2="244" y2="38" stroke="#00bcd4" stroke-width="3"/><line x1="212" y1="94" x2="212" y2="104" stroke="#00bcd4" stroke-width="3"/><line x1="244" y1="94" x2="244" y2="104" stroke="#00bcd4" stroke-width="3"/>`,
  },
  certifications: {
    accent: '#f59e0b',
    accent2: '#78350f',
    tag: 'CREDENTIALS',
    motif: `<circle cx="228" cy="58" r="22" fill="none" stroke="#f59e0b" stroke-width="3"/><path d="M216 77 l-8 24 l20 -10 l20 10 l-8 -24" fill="none" stroke="#f59e0b" stroke-width="3"/>`,
  },
  conferences: {
    accent: '#10b981',
    accent2: '#064e3b',
    tag: 'PEER REVIEW',
    motif: `<circle cx="212" cy="62" r="18" fill="none" stroke="#10b981" stroke-width="3"/><circle cx="244" cy="62" r="18" fill="none" stroke="#10b981" stroke-width="3"/>`,
  },
  research: {
    accent: '#DB202C',
    accent2: '#4c0519',
    tag: 'ONCOLOGY &amp; AI',
    motif: `<circle cx="228" cy="64" r="26" fill="none" stroke="#DB202C" stroke-width="2.5"/><circle cx="228" cy="64" r="10" fill="none" stroke="#DB202C" stroke-width="2.5"/><line x1="228" y1="30" x2="228" y2="98" stroke="#DB202C" stroke-width="2"/><line x1="194" y1="64" x2="262" y2="64" stroke="#DB202C" stroke-width="2"/>`,
  },
  publications: {
    accent: '#e11d48',
    accent2: '#500724',
    tag: 'PAPERS &amp; IN PRESS',
    motif: `<rect x="200" y="34" width="56" height="68" rx="4" fill="none" stroke="#e11d48" stroke-width="3"/><line x1="212" y1="50" x2="244" y2="50" stroke="#e11d48" stroke-width="2.5"/><line x1="212" y1="64" x2="244" y2="64" stroke="#e11d48" stroke-width="2.5"/><line x1="212" y1="78" x2="234" y2="78" stroke="#e11d48" stroke-width="2.5"/>`,
  },
  interests: {
    accent: '#a855f7',
    accent2: '#3b0764',
    tag: 'FOCUS AREAS',
    motif: `<circle cx="228" cy="44" r="8" fill="none" stroke="#a855f7" stroke-width="3"/><circle cx="198" cy="84" r="8" fill="none" stroke="#a855f7" stroke-width="3"/><circle cx="258" cy="84" r="8" fill="none" stroke="#a855f7" stroke-width="3"/><line x1="222" y1="50" x2="204" y2="78" stroke="#a855f7" stroke-width="2.5"/><line x1="234" y1="50" x2="252" y2="78" stroke="#a855f7" stroke-width="2.5"/><line x1="206" y1="84" x2="250" y2="84" stroke="#a855f7" stroke-width="2.5"/>`,
  },
  rankings: {
    accent: '#FFD700',
    accent2: '#713f12',
    tag: 'CORE A* &amp; A',
    motif: `<path d="M204 40 h48 v18 c0 16-24 24-24 24 s-24-8-24-24 z" fill="none" stroke="#FFD700" stroke-width="3"/><line x1="228" y1="82" x2="228" y2="96" stroke="#FFD700" stroke-width="3"/><line x1="212" y1="96" x2="244" y2="96" stroke="#FFD700" stroke-width="3"/>`,
  },
  about: {
    accent: '#DB202C',
    accent2: '#450a0a',
    tag: 'BIO &amp; PROFILE',
    motif: `<circle cx="228" cy="52" r="14" fill="none" stroke="#DB202C" stroke-width="3"/><path d="M198 96 c0-16 60-16 60 0" fill="none" stroke="#DB202C" stroke-width="3"/>`,
  },
  glance: {
    accent: '#46d369',
    accent2: '#052e16',
    tag: 'KEY METRICS',
    motif: `<rect x="196" y="72" width="14" height="24" fill="none" stroke="#46d369" stroke-width="3"/><rect x="220" y="54" width="14" height="42" fill="none" stroke="#46d369" stroke-width="3"/><rect x="244" y="38" width="14" height="58" fill="none" stroke="#46d369" stroke-width="3"/>`,
  },
  talks: {
    accent: '#f97316',
    accent2: '#431407',
    tag: 'KEYNOTES &amp; SESSIONS',
    motif: `<rect x="218" y="36" width="20" height="34" rx="10" fill="none" stroke="#f97316" stroke-width="3"/><path d="M206 58 c0 16 44 16 44 0" fill="none" stroke="#f97316" stroke-width="3"/><line x1="228" y1="74" x2="228" y2="94" stroke="#f97316" stroke-width="3"/>`,
  },
  contact: {
    accent: '#38bdf8',
    accent2: '#0c4a6e',
    tag: 'GET IN TOUCH',
    motif: `<rect x="192" y="44" width="72" height="48" rx="6" fill="none" stroke="#38bdf8" stroke-width="3"/><polyline points="194,46 228,72 262,46" fill="none" stroke="#38bdf8" stroke-width="3"/>`,
  },
  problems: {
    accent: '#DB202C',
    accent2: '#450a0a',
    tag: 'OPEN QUESTIONS',
    motif: `<circle cx="228" cy="60" r="24" fill="none" stroke="#DB202C" stroke-width="3"/><path d="M220 52 c0-8 16-8 16 0 c0 6-8 8-8 14" fill="none" stroke="#DB202C" stroke-width="3"/><circle cx="228" cy="75" r="2" fill="#DB202C"/>`,
  },
  collaborate: {
    accent: '#22c55e',
    accent2: '#052e16',
    tag: 'JOINT RESEARCH',
    motif: `<circle cx="212" cy="54" r="10" fill="none" stroke="#22c55e" stroke-width="3"/><circle cx="244" cy="54" r="10" fill="none" stroke="#22c55e" stroke-width="3"/><path d="M194 88 c4-12 32-12 34 0" fill="none" stroke="#22c55e" stroke-width="3"/><path d="M228 88 c2-12 30-12 34 0" fill="none" stroke="#22c55e" stroke-width="3"/>`,
  },
  currently: {
    accent: '#eab308',
    accent2: '#422006',
    tag: 'IN PROGRESS',
    motif: `<polygon points="232,34 206,68 226,68 220,98 250,62 230,62" fill="none" stroke="#eab308" stroke-width="3"/>`,
  },
  funfacts: {
    accent: '#ec4899',
    accent2: '#500724',
    tag: 'BEYOND CODE',
    motif: `<polygon points="228,36 236,56 258,56 240,68 247,90 228,77 209,90 216,68 198,56 220,56" fill="none" stroke="#ec4899" stroke-width="3"/>`,
  },
  iitb: {
    accent: '#DB202C',
    accent2: '#1e293b',
    tag: 'IIT BOMBAY • WINTER SCHOOL',
    motif: `<polygon points="228,36 266,54 228,72 190,54" fill="none" stroke="#DB202C" stroke-width="3"/><rect x="204" y="66" width="48" height="28" fill="none" stroke="#e5e5e5" stroke-width="2.5"/>`,
  },
  iitd: {
    accent: '#46d369',
    accent2: '#1e293b',
    tag: 'IIT DELHI • WORKSHOP',
    motif: `<circle cx="228" cy="64" r="26" fill="none" stroke="#46d369" stroke-width="3"/><polygon points="222,52 244,64 222,76" fill="none" stroke="#46d369" stroke-width="3"/>`,
  },
};

const GENERATED_CARDS: Partial<Record<CardTheme, string>> = {
  experience: '/images/cards/experience.jpg',
  education: '/images/cards/education.jpg',
  research: '/images/cards/research.jpg',
  skills: '/images/cards/skills.jpg',
  certifications: '/images/cards/certifications.jpg',
  conferences: '/images/cards/conferences.jpg',
  publications: '/images/cards/publications.jpg',
  interests: '/images/cards/research.jpg',
  rankings: '/images/cards/conferences.jpg',
  about: '/images/cards/about.jpg',
  glance: '/images/cards/glance.jpg',
  talks: '/images/cards/talks.jpg',
  contact: '/images/cards/contact.jpg',
  problems: '/images/cards/skills.jpg',
  collaborate: '/images/cards/collaborate.jpg',
  currently: '/images/cards/about.jpg',
  funfacts: '/images/cards/certifications.jpg',
  iitb: '/images/cards/iitb.jpg',
  iitd: '/images/cards/conferences.jpg',
};

export function getCardArt(theme: CardTheme): string {
  if (GENERATED_CARDS[theme]) {
    return GENERATED_CARDS[theme]!;
  }
  const cfg = THEME_CONFIG[theme];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 320 200">
    <defs>
      <radialGradient id="spot" cx="72%" cy="38%" r="65%">
        <stop offset="0%" stop-color="${cfg.accent}" stop-opacity="0.32"/>
        <stop offset="55%" stop-color="${cfg.accent2}" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#0b0b0e"/>
      </radialGradient>
      <linearGradient id="vignette" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(0,0,0,0.2)"/>
        <stop offset="100%" stop-color="rgba(0,0,0,0.85)"/>
      </linearGradient>
      <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.035)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="320" height="200" fill="#0b0b0e"/>
    <rect width="320" height="200" fill="url(#spot)"/>
    <rect width="320" height="200" fill="url(#grid)"/>
    <rect width="320" height="200" fill="url(#vignette)"/>
    <rect x="0" y="0" width="4" height="200" fill="${cfg.accent}"/>
    <g transform="translate(8, 12) scale(1.06)" opacity="0.92">${cfg.motif}</g>
    <text x="18" y="30" fill="${cfg.accent}" font-family="Arial, sans-serif" font-size="10.5" font-weight="800" letter-spacing="1.6">${cfg.tag}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
