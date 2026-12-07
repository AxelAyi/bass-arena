export const SITE_URL = 'https://bass-arena.vercel.app';
export const SITE_NAME = 'BassArena';
export const OG_IMAGE_PATH = '/og-image.jpg';
export const OG_IMAGE_WIDTH = '1376';
export const OG_IMAGE_HEIGHT = '768';
export const OG_IMAGE_ALT = 'BassArena – Master Every Note, Groove & Mode on Your Bass';
export const DEFAULT_OG_IMAGE = `${SITE_URL}${OG_IMAGE_PATH}`;

export function getOgImageUrl(baseUrl: string = SITE_URL): string {
  return `${baseUrl.replace(/\/+$/, '')}${OG_IMAGE_PATH}`;
}

export type SchemaKind = 'home' | 'programHub' | 'course' | 'theoryHub' | 'article' | 'about' | 'appTool';

export interface RouteSeoMeta {
  path: string;
  title: string;
  description: string;
  keywords?: string;
  schemaKind: SchemaKind;
  noindex?: boolean;
  changefreq?: 'daily' | 'weekly' | 'monthly';
  priority?: string;
  breadcrumbName?: string;
  parentPath?: string;
  parentName?: string;
  courseCode?: string;
}

export const PRERENDER_ROUTES: RouteSeoMeta[] = [
  {
    path: '/',
    title: 'BassArena – Interactive Bass Fretboard, Groove, Ear & Modes Trainer',
    description:
      'Master the bass guitar fretboard, groove & pocket timing, pentatonics, ear training, and all 7 modes with real-time pitch detection in your browser. Supports 4- and 5-string bass.',
    keywords:
      'bass guitar fretboard trainer, bass groove practice, bass pocket training, bass ear training, bass pentatonic scales, bass modes, real-time pitch detection, 5-string bass practice',
    schemaKind: 'home',
    changefreq: 'weekly',
    priority: '1.0',
    breadcrumbName: 'Home',
  },
  {
    path: '/program',
    title: 'Bass Practice Programs – Fretboard, Groove, Ear & Modes | BassArena',
    description:
      'Follow 5 structured bass guitar training programs with live pitch and timing validation: Fretboard Mastery, Groove & Pocket, Pentatonic Power, Ear Training, and Modes & Improv.',
    keywords:
      'bass guitar curriculum, 30 day bass fretboard program, bass groove program, bass practice routines, structured bass lessons',
    schemaKind: 'programHub',
    changefreq: 'weekly',
    priority: '0.9',
    breadcrumbName: 'Programs',
  },
  {
    path: '/program/fretboard',
    title: '30-Day Bass Fretboard Mastery Program – BassArena',
    description:
      'Learn every note on a 4- or 5-string bass neck in 30 progressive daily drills with real-time pitch tracking and optional Spaced Repetition (SRS).',
    keywords:
      'learn bass fretboard, memorize bass notes, 30 day bass challenge, bass spaced repetition',
    schemaKind: 'course',
    changefreq: 'weekly',
    priority: '0.9',
    breadcrumbName: 'Fretboard Mastery',
    parentPath: '/program',
    parentName: 'Programs',
    courseCode: 'BASS-101',
  },
  {
    path: '/program/pentatonic',
    title: 'Pentatonic Power – Movable Bass Scale Boxes | BassArena',
    description:
      'Master movable closed-position Major and Minor pentatonic boxes on bass guitar with live neck guidance, groove patterns, and concise theory tips.',
    keywords:
      'bass pentatonic scales, minor pentatonic bass boxes, major pentatonic bass shapes, bass grooves',
    schemaKind: 'course',
    changefreq: 'weekly',
    priority: '0.85',
    breadcrumbName: 'Pentatonic Power',
    parentPath: '/program',
    parentName: 'Programs',
    courseCode: 'BASS-201',
  },
  {
    path: '/program/eartraining',
    title: 'Bass Ear Training – Intervals & Melodies by Ear | BassArena',
    description:
      'Train relative pitch on bass guitar with 46 progressive ear training drills, randomized keys, Guided & Strict listening modes, and realistic bass playback.',
    keywords:
      'bass ear training, relative pitch bass guitar, interval recognition bass, play bass by ear',
    schemaKind: 'course',
    changefreq: 'weekly',
    priority: '0.85',
    breadcrumbName: 'Ear Training',
    parentPath: '/program',
    parentName: 'Programs',
    courseCode: 'BASS-301',
  },
  {
    path: '/program/modes',
    title: 'Bass Modes & Improvisation – All 7 Modes Guide | BassArena',
    description:
      'Step through all 7 musical modes on bass guitar in order—Ionian through Locrian—with plain-language theory briefings, backing grooves, and improv labs.',
    keywords:
      'bass modes, dorian bass groove, mixolydian bass, bass improvisation exercises, 7 modes bass guitar',
    schemaKind: 'course',
    changefreq: 'weekly',
    priority: '0.85',
    breadcrumbName: 'Modes & Improv',
    parentPath: '/program',
    parentName: 'Programs',
    courseCode: 'BASS-401',
  },
  {
    path: '/program/groove',
    title: 'Groove & Pocket – 30-Day Bass Rhythm & Timing Program | BassArena',
    description:
      'Lock in with live drum grooves across 30 progressive bass exercises: kick-drum lock, note length and rests, syncopation, ghost notes, iconic groove styles, and Gap Click silent-bar labs.',
    keywords:
      'bass groove exercises, bass pocket training, lock with kick drum bass, bass ghost notes, bass syncopation, gap click bass practice',
    schemaKind: 'course',
    changefreq: 'weekly',
    priority: '0.85',
    breadcrumbName: 'Groove & Pocket',
    parentPath: '/program',
    parentName: 'Programs',
    courseCode: 'BASS-501',
  },
  {
    path: '/theory',
    title: 'Interactive Bass Music Theory & Scale Explorer | BassArena',
    description:
      'Learn bass guitar music theory visually: fretboard half-step geometry, pentatonic shapes, all 7 modes, and an interactive scale and staff explorer.',
    keywords:
      'bass music theory, bass scale explorer, bass fretboard geometry, bass guitar intervals',
    schemaKind: 'theoryHub',
    changefreq: 'monthly',
    priority: '0.85',
    breadcrumbName: 'Theory',
  },
  {
    path: '/theory/basics',
    title: 'Bass Music Theory Basics – Notes & Intervals | BassArena',
    description:
      'Understand chromatic notes, natural half-steps, octaves, and intervals on the bass guitar neck with interactive sheet music and audio playback.',
    keywords: 'bass theory basics, bass guitar notes, chromatic scale bass, natural half steps',
    schemaKind: 'article',
    changefreq: 'monthly',
    priority: '0.75',
    breadcrumbName: 'Theory Basics',
    parentPath: '/theory',
    parentName: 'Theory',
  },
  {
    path: '/theory/geometry',
    title: 'Bass Fretboard Geometry – Rule of 5 & Octaves | BassArena',
    description:
      'Unlock the bass guitar fretboard using B–C and E–F half-step landmarks, the Rule of 5 across strings, and octave symmetry above fret 12.',
    keywords: 'bass fretboard geometry, rule of 5 bass, bass octave shapes, navigate bass neck',
    schemaKind: 'article',
    changefreq: 'monthly',
    priority: '0.75',
    breadcrumbName: 'Fretboard Geometry',
    parentPath: '/theory',
    parentName: 'Theory',
  },
  {
    path: '/theory/pentatonic',
    title: 'Bass Pentatonic Scales Guide – Major & Minor | BassArena',
    description:
      'See how 5-note Major and Minor pentatonic shapes build rock, funk, soul, and blues basslines across any key on a 4- or 5-string bass.',
    keywords: 'bass pentatonic theory, major minor pentatonic bass, bass scale shapes',
    schemaKind: 'article',
    changefreq: 'monthly',
    priority: '0.75',
    breadcrumbName: 'Pentatonic Guide',
    parentPath: '/theory',
    parentName: 'Theory',
  },
  {
    path: '/theory/modes',
    title: 'The 7 Modes on Bass Guitar Explained Simply | BassArena',
    description:
      'Master Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, and Locrian on bass with color notes, chord qualities, and groove references.',
    keywords: '7 modes bass guitar, dorian phrygian lydian mixolydian bass, modal bass theory',
    schemaKind: 'article',
    changefreq: 'monthly',
    priority: '0.8',
    breadcrumbName: 'Modes Guide',
    parentPath: '/theory',
    parentName: 'Theory',
  },
  {
    path: '/theory/groove',
    title: 'Bass Groove & Pocket Theory – Kick Lock, Rests & Ghost Notes | BassArena',
    description:
      'Learn the 4 pillars of great bass groove: locking with the kick drum, shaping note duration and rests, syncopation and ghost notes, and building internal clock with Gap Click drills.',
    keywords: 'bass groove theory, bass pocket timing, kick drum bass lock, bass ghost notes, gap click',
    schemaKind: 'article',
    changefreq: 'monthly',
    priority: '0.75',
    breadcrumbName: 'Groove & Pocket Guide',
    parentPath: '/theory',
    parentName: 'Theory',
  },
  {
    path: '/about',
    title: 'About BassArena – Built for Modern Bassists',
    description:
      'Meet the creator behind BassArena, a browser-native bass guitar practice studio combining real-time pitch tracking with structured music education.',
    keywords: 'about bassarena, bass guitar web app, interactive music education',
    schemaKind: 'about',
    changefreq: 'monthly',
    priority: '0.5',
    breadcrumbName: 'About',
  },
  {
    path: '/profile',
    title: 'Practice Profile & Neck Mastery Map – BassArena',
    description:
      'View your bass fretboard mastery heatmap, accuracy trends, program completion, and launch targeted weak-spot or custom drills.',
    schemaKind: 'appTool',
    noindex: true,
    breadcrumbName: 'Profile',
  },
  {
    path: '/settings',
    title: 'Audio & Bass Rig Settings – BassArena',
    description:
      'Configure your audio interface or microphone, 4- or 5-string bass mode, noise gate, pitch tolerance, language, and note naming convention.',
    schemaKind: 'appTool',
    noindex: true,
    breadcrumbName: 'Settings',
  },
];

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function resolveRouteSeo(pathname: string): RouteSeoMeta {
  const normalized = normalizePathname(pathname);
  const exact = PRERENDER_ROUTES.find((r) => r.path === normalized);
  if (exact) return exact;

  // Match nested dynamic program day URLs (e.g. /program/fretboard/day/5)
  const dayMatch = /^\/program\/([^/]+)\/day\/(\d+)$/.exec(normalized);
  if (dayMatch) {
    const [, programId, day] = dayMatch;
    const parent = PRERENDER_ROUTES.find((r) => r.path === `/program/${programId}`);
    if (parent) {
      return {
        ...parent,
        path: normalized,
        title: `Day ${day} – ${parent.breadcrumbName} | ${SITE_NAME}`,
      };
    }
  }

  return PRERENDER_ROUTES[0];
}

export function getCanonicalUrl(path: string, baseUrl: string = SITE_URL): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const normalized = normalizePathname(path);
  return normalized === '/' ? `${cleanBase}/` : `${cleanBase}${normalized}`;
}

export function buildJsonLd(meta: RouteSeoMeta, baseUrl: string = SITE_URL): Record<string, unknown>[] {
  const canonical = getCanonicalUrl(meta.path, baseUrl);
  const schemas: Record<string, unknown>[] = [];

  if (meta.schemaKind === 'home') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: SITE_NAME,
      url: `${baseUrl.replace(/\/+$/, '')}/`,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires a modern browser with Web Audio API support',
      inLanguage: ['en', 'fr', 'es'],
      description: meta.description,
      image: getOgImageUrl(baseUrl),
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      featureList: [
        'Real-time bass guitar pitch detection via audio interface or microphone',
        '30-day Fretboard Mastery program with Spaced Repetition (SRS)',
        'Movable Major and Minor Pentatonic box trainer',
        '46-level Bass Ear Training with randomized keys and realistic playback',
        'All 7 musical modes interactive groove and improv labs',
        '30-exercise Groove & Pocket program with live synthesized drums and timing meter',
        '4-string and 5-string bass support in English and Solfège notation',
        'Built-in chromatic bass tuner and interactive neck mastery map',
      ],
    });

    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'BassArena Structured Bass Programs',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Fretboard Mastery',
          url: getCanonicalUrl('/program/fretboard', baseUrl),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Groove & Pocket',
          url: getCanonicalUrl('/program/groove', baseUrl),
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'Pentatonic Power',
          url: getCanonicalUrl('/program/pentatonic', baseUrl),
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: 'Ear Training',
          url: getCanonicalUrl('/program/eartraining', baseUrl),
        },
        {
          '@type': 'ListItem',
          position: 5,
          name: 'Modes & Improv',
          url: getCanonicalUrl('/program/modes', baseUrl),
        },
      ],
    });
  } else if (meta.schemaKind === 'course') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: meta.breadcrumbName || meta.title,
      description: meta.description,
      courseCode: meta.courseCode,
      url: canonical,
      inLanguage: ['en', 'fr', 'es'],
      isAccessibleForFree: true,
      provider: {
        '@type': 'Organization',
        name: SITE_NAME,
        sameAs: `${baseUrl.replace(/\/+$/, '')}/`,
      },
    });
  } else if (meta.schemaKind === 'article' || meta.schemaKind === 'theoryHub') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: meta.title,
      description: meta.description,
      url: canonical,
      educationalLevel: 'Beginner to Advanced',
      learningResourceType: 'Interactive Guide',
      inLanguage: ['en', 'fr', 'es'],
      isAccessibleForFree: true,
      provider: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: `${baseUrl.replace(/\/+$/, '')}/`,
      },
    });
  } else if (meta.schemaKind === 'about') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: meta.title,
      description: meta.description,
      url: canonical,
    });
  } else if (meta.schemaKind === 'programHub') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: meta.title,
      description: meta.description,
      url: canonical,
    });
  }

  // BreadcrumbList for all non-home indexable routes
  if (meta.path !== '/' && !meta.noindex) {
    const items: Record<string, unknown>[] = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: getCanonicalUrl('/', baseUrl),
      },
    ];
    if (meta.parentPath && meta.parentName) {
      items.push({
        '@type': 'ListItem',
        position: 2,
        name: meta.parentName,
        item: getCanonicalUrl(meta.parentPath, baseUrl),
      });
      items.push({
        '@type': 'ListItem',
        position: 3,
        name: meta.breadcrumbName || meta.title,
        item: canonical,
      });
    } else {
      items.push({
        '@type': 'ListItem',
        position: 2,
        name: meta.breadcrumbName || meta.title,
        item: canonical,
      });
    }

    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items,
    });
  }

  return schemas;
}
