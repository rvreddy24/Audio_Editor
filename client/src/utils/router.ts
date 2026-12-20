import { PdfToolKey } from '../components/pdf/types';
import { CalculatorKey } from '../components/calculator/types';
import { ImageToolKey } from '../components/image/types';
import { GUIDE_ARTICLES } from '../components/editorial/guidesData';

export type ViewMode =
  | 'home'
  | 'pdf'
  | 'audio'
  | 'calc'
  | 'image'
  | 'video'
  | 'media'
  | 'guides'
  | 'legal'
  | 'not-found';

export type AudioTabKey = 'trim' | 'convert' | 'video' | 'effects' | 'merge' | 'tags';
export type LegalPageKey = 'about' | 'contact' | 'privacy-policy' | 'terms' | 'security' | 'disclaimer';

export interface RouteState {
  viewMode: ViewMode;
  pdfTool: PdfToolKey;
  calcTool: CalculatorKey;
  imageTool?: ImageToolKey;
  audioTab?: AudioTabKey;
  guideSlug?: string;
  legalPage?: LegalPageKey;
}

export const VALID_LEGAL_PAGES: LegalPageKey[] = [
  'about',
  'contact',
  'privacy-policy',
  'terms',
  'security',
  'disclaimer',
];

export const VALID_GUIDE_SLUGS: string[] = GUIDE_ARTICLES.map((article) => article.slug);

export const VALID_AUDIO_TABS: AudioTabKey[] = ['trim', 'convert', 'video', 'effects', 'merge', 'tags'];
const VALID_AUDIO_SUB_ROUTES: AudioTabKey[] = ['convert', 'video', 'effects', 'merge', 'tags'];

export const FLAGSHIP_PDF_TOOLS: PdfToolKey[] = [
  'merge',
  'split',
  'compress',
  'pdf-to-word',
  'pdf-to-jpg',
  'jpg-to-pdf',
  'protect',
  'redact',
  'sign',
];

export const FLAGSHIP_IMAGE_TOOLS: ImageToolKey[] = [
  'compress-kb',
  'resize-dimensions',
  'passport-photo',
  'format-convert',
  'metadata-cleaner',
  'crop-shape',
  'watermark-text',
];

export const FLAGSHIP_CALC_TOOLS: CalculatorKey[] = [
  'mortgage',
  'loan',
  'compound-interest',
  'bmi',
  'calorie',
  'scientific',
  'percentage',
  'unit-converter',
];

export const VALID_IMAGE_TOOLS: ImageToolKey[] = [
  'compress-kb',
  'increase-kb',
  'resize-dimensions',
  'passport-photo',
  'signature-resizer',
  'name-date-stamp',
  'photo-signature-merge',
  'dpi-converter',
  'crop-shape',
  'circle-crop',
  'round-corners',
  'image-splitter',
  'rotate-flip',
  'photo-effects',
  'blur-censor',
  'watermark-text',
  'color-picker',
  'metadata-cleaner',
  'image-joiner',
  'format-convert',
  'remove-bg',
  'png-maker',
];

export const VALID_PDF_TOOLS: PdfToolKey[] = [
  'home',
  'merge',
  'split',
  'compress',
  'pdf-to-word',
  'word-to-pdf',
  'edit-pdf',
  'pdf-to-jpg',
  'jpg-to-pdf',
  'sign',
  'watermark',
  'rotate',
  'html-to-pdf',
  'protect',
  'organize',
  'pdf-to-pdfa',
  'repair-pdf',
  'page-numbers',
  'scan-pdf',
  'ocr-pdf',
  'compare',
  'redact',
  'crop',
  'pdf-to-excel',
  'pdf-to-markdown',
  'excel-to-pdf',
  'pdf-to-excel-xlsx',
  'pptx-to-pdf',
  'pdf-to-pptx',
];

export const VALID_CALCULATORS: CalculatorKey[] = [
  'home',
  'scientific',
  'mortgage',
  'loan',
  'auto-loan',
  'compound-interest',
  'retirement',
  'salary',
  'bmi',
  'calorie',
  'body-fat',
  'bmr',
  'ideal-weight',
  'pace',
  'percentage',
  'fraction',
  'statistics',
  'random',
  'age',
  'date',
  'hours',
  'tip',
  'unit-converter',
];

const NOT_FOUND_ROUTE: RouteState = {
  viewMode: 'not-found',
  pdfTool: 'home',
  calcTool: 'home',
};

/**
 * Strictly parses and validates the current browser location (supports pathname and hash routing).
 * Unknown paths or invalid sub-slugs resolve to { viewMode: 'not-found' } to match edge HTTP 404s.
 */
export function parseRouteFromLocation(): RouteState {
  if (typeof window === 'undefined') {
    return { viewMode: 'home', pdfTool: 'home', calcTool: 'home' };
  }

  let raw = '';
  // Check hash first (e.g. #/video or #video), fallback to pathname.
  // Ignore in-page anchor hashes like #cookie-settings when on a real pathname.
  const hasHashRoute = window.location.hash && window.location.hash.startsWith('#/');
  if (hasHashRoute) {
    raw = window.location.hash.replace(/^#\/?/, '');
  } else if (window.location.pathname && window.location.pathname !== '/') {
    raw = window.location.pathname.replace(/^\//, '');
  }

  const clean = raw.split('?')[0].split('#')[0].replace(/\/+$/, '').toLowerCase();
  const segments = clean ? clean.split('/').filter(Boolean) : [];

  // 1. Home (exact root "/")
  if (segments.length === 0) {
    return { viewMode: 'home', pdfTool: 'home', calcTool: 'home' };
  }

  // Reject deep paths beyond /section/slug
  if (segments.length > 2) {
    return NOT_FOUND_ROUTE;
  }

  const primary = segments[0];
  const secondary = segments[1] || '';

  // 2. Video Studio
  if (primary === 'video' || primary === 'video-studio' || primary === 'video-editor') {
    if (secondary) return NOT_FOUND_ROUTE;
    return { viewMode: 'video', pdfTool: 'home', calcTool: 'home' };
  }

  // 3. Audio Studio
  if (primary === 'audio' || primary === 'audio-studio' || primary === 'audio-editor') {
    if (!secondary) {
      return { viewMode: 'audio', pdfTool: 'home', calcTool: 'home', audioTab: undefined };
    }
    if (VALID_AUDIO_SUB_ROUTES.includes(secondary as AudioTabKey)) {
      return { viewMode: 'audio', pdfTool: 'home', calcTool: 'home', audioTab: secondary as AudioTabKey };
    }
    return NOT_FOUND_ROUTE;
  }

  // 4. Media Studio Hub
  if (primary === 'media' || primary === 'media-studio') {
    if (secondary) return NOT_FOUND_ROUTE;
    return { viewMode: 'media', pdfTool: 'home', calcTool: 'home' };
  }

  // 5. Image Studio
  if (primary === 'image' || primary === 'image-studio') {
    if (!secondary) {
      return { viewMode: 'image', pdfTool: 'home', calcTool: 'home', imageTool: undefined };
    }
    if (VALID_IMAGE_TOOLS.includes(secondary as ImageToolKey)) {
      return { viewMode: 'image', pdfTool: 'home', calcTool: 'home', imageTool: secondary as ImageToolKey };
    }
    return NOT_FOUND_ROUTE;
  }

  // 6. PDF Studio
  if (primary === 'pdf' || primary === 'pdf-tools') {
    if (!secondary) {
      return { viewMode: 'pdf', pdfTool: 'home', calcTool: 'home' };
    }
    if (secondary !== 'home' && VALID_PDF_TOOLS.includes(secondary as PdfToolKey)) {
      return { viewMode: 'pdf', pdfTool: secondary as PdfToolKey, calcTool: 'home' };
    }
    return NOT_FOUND_ROUTE;
  }

  // 7. Calculator Studio
  if (primary === 'calc' || primary === 'calculator' || primary === 'calculators') {
    if (!secondary) {
      return { viewMode: 'calc', pdfTool: 'home', calcTool: 'home' };
    }
    if (secondary !== 'home' && VALID_CALCULATORS.includes(secondary as CalculatorKey)) {
      return { viewMode: 'calc', pdfTool: 'home', calcTool: secondary as CalculatorKey };
    }
    return NOT_FOUND_ROUTE;
  }

  // 8. Guides & Tutorials (dynamically validated against GUIDE_ARTICLES)
  if (primary === 'guides' || primary === 'guide') {
    if (!secondary) {
      return { viewMode: 'guides', pdfTool: 'home', calcTool: 'home', guideSlug: undefined };
    }
    if (GUIDE_ARTICLES.some((article) => article.slug === secondary)) {
      return { viewMode: 'guides', pdfTool: 'home', calcTool: 'home', guideSlug: secondary };
    }
    return NOT_FOUND_ROUTE;
  }

  // 9. Dedicated Legal & Trust Pages
  const legalAliasMap: Record<string, LegalPageKey> = {
    about: 'about',
    'about-us': 'about',
    contact: 'contact',
    'contact-us': 'contact',
    'privacy-policy': 'privacy-policy',
    privacy: 'privacy-policy',
    terms: 'terms',
    'terms-of-service': 'terms',
    security: 'security',
    disclaimer: 'disclaimer',
  };
  if (legalAliasMap[primary] && !secondary) {
    return { viewMode: 'legal', pdfTool: 'home', calcTool: 'home', legalPage: legalAliasMap[primary] };
  }

  // Unknown route -> 404 view
  return NOT_FOUND_ROUTE;
}

/**
 * Builds the canonical URL path for a given route state
 */
export function buildRouteUrl(route: Partial<RouteState>): string {
  const mode = route.viewMode || 'home';

  switch (mode) {
    case 'home':
      return '/';
    case 'video':
      return '/video';
    case 'audio':
      return route.audioTab && route.audioTab !== 'trim' ? `/audio/${route.audioTab}` : '/audio';
    case 'media':
      return '/media';
    case 'image':
      return route.imageTool ? `/image/${route.imageTool}` : '/image';
    case 'pdf':
      return route.pdfTool && route.pdfTool !== 'home' ? `/pdf/${route.pdfTool}` : '/pdf';
    case 'calc':
      return route.calcTool && route.calcTool !== 'home' ? `/calc/${route.calcTool}` : '/calc';
    case 'guides':
      return route.guideSlug ? `/guides/${route.guideSlug}` : '/guides';
    case 'legal':
      return `/${route.legalPage || 'about'}`;
    case 'not-found':
      return typeof window !== 'undefined' ? window.location.pathname : '/';
    default:
      return '/';
  }
}

/**
 * Determines whether a route should load Google AdSense (`adsbygoogle.js`).
 * Mirrors worker.js `allowAds` 1:1: strictly limited to the 16 content-first editorial pages
 * (`/` Home, `/guides` Guides Index, and the 14 `/guides/*` long-form technical articles).
 * Zero Auto Ads on tool dropzones, calculator widgets, tool-grid hubs, legal pages, or noindex/404/410 routes.
 */
export function isAdAllowedRoute(route: RouteState): boolean {
  if (!isIndexableRoute(route)) {
    return false;
  }
  switch (route.viewMode) {
    case 'home':
    case 'guides':
      return true;
    case 'pdf':
    case 'image':
    case 'audio':
    case 'video':
    case 'media':
    case 'calc':
    case 'legal':
    case 'not-found':
    default:
      return false;
  }
}

/**
 * Updates browser history (pushState or replaceState) if the URL changed.
 * When transitioning between an ad-enabled route and an ad-restricted route (or vice versa),
 * triggers a full document navigation so `adsbygoogle.js` never leaks across `allowAds: false` pages.
 */
export function syncRouteToUrl(route: Partial<RouteState>, replace: boolean = false): boolean {
  if (typeof window === 'undefined' || route.viewMode === 'not-found') return false;
  const targetUrl = buildRouteUrl(route);
  const currentHash = window.location.hash;
  // Preserve in-page fragment hashes (like #cookie-settings) if staying on same path
  const isHashRoute = currentHash.startsWith('#/');

  const currentRoute = parseRouteFromLocation();
  const nextRoute: RouteState = {
    viewMode: route.viewMode || 'home',
    pdfTool: route.pdfTool || 'home',
    calcTool: route.calcTool || 'home',
    imageTool: route.imageTool,
    audioTab: route.audioTab,
    guideSlug: route.guideSlug,
    legalPage: route.legalPage,
  };

  if (window.location.pathname !== targetUrl || isHashRoute) {
    if (isAdAllowedRoute(currentRoute) !== isAdAllowedRoute(nextRoute)) {
      window.location.assign(targetUrl);
      return true;
    }
    if (replace) {
      window.history.replaceState({ ...route }, '', targetUrl);
    } else {
      window.history.pushState({ ...route }, '', targetUrl);
    }
  }
  return false;
}

/**
 * Determines whether a route should be indexed by search engines.
 * Core hubs, all guides, all 6 trust/legal pages, and the 24 flagship tools are indexable.
 * Unknown 404 routes, /audio/* sub-routes, and secondary sub-tools are noindex, follow.
 */
export function isIndexableRoute(route: RouteState): boolean {
  switch (route.viewMode) {
    case 'home':
    case 'media':
    case 'video':
    case 'guides':
    case 'legal':
      return true;
    case 'audio':
      return !route.audioTab || route.audioTab === 'trim';
    case 'pdf':
      return route.pdfTool === 'home' || FLAGSHIP_PDF_TOOLS.includes(route.pdfTool);
    case 'image':
      return !route.imageTool || FLAGSHIP_IMAGE_TOOLS.includes(route.imageTool);
    case 'calc':
      return route.calcTool === 'home' || FLAGSHIP_CALC_TOOLS.includes(route.calcTool);
    case 'not-found':
    default:
      return false;
  }
}

const SITE_ORIGIN = 'https://rajvarshith.com';

const AUDIO_SUB_SEO: Record<AudioTabKey, { title: string; description: string }> = {
  trim: {
    title: 'Audio Studio — Trimmer & Format Converter | rajvarshith.com',
    description:
      'Trim audio waveforms, convert MP3, WAV, FLAC, AAC, and OPUS up to 320 kbps, normalize EBU R128 loudness, and merge clips over encrypted HTTPS.',
  },
  convert: {
    title: 'Audio Format Converter (MP3, WAV, FLAC) | rajvarshith.com',
    description:
      'Convert audio between MP3, WAV PCM, FLAC, AAC, M4A, OPUS, and OGG with selectable 64–320 kbps bitrate presets over encrypted HTTPS.',
  },
  video: {
    title: 'Extract Audio from Video Online | rajvarshith.com',
    description:
      'Extract clean MP3, WAV, FLAC, or AAC audio tracks from MP4, MKV, MOV, or WebM video files up to 95 MB over encrypted HTTPS.',
  },
  effects: {
    title: 'Audio Effects, EQ & EBU R128 Loudness | rajvarshith.com',
    description:
      'Adjust audio speed, pitch, bass and treble EQ, and EBU R128 loudness normalization over encrypted HTTPS with 30-minute auto-purge.',
  },
  merge: {
    title: 'Merge & Crossfade Audio Tracks | rajvarshith.com',
    description:
      'Combine multiple audio clips into one seamless MP3, WAV, or FLAC track with configurable crossfades over encrypted HTTPS.',
  },
  tags: {
    title: 'Audio ID3 Tag & Metadata Editor | rajvarshith.com',
    description:
      'Edit track title, artist, album, release year, and genre metadata tags inside audio files before publishing or archiving.',
  },
};

const LEGAL_SEO: Record<LegalPageKey, { title: string; description: string }> = {
  about: {
    title: 'About Us | rajvarshith.com',
    description:
      'Meet engineer Raj Varshith Reddy Malgireddy and learn about our hybrid browser-local architecture, editorial standards, and formula verification.',
  },
  contact: {
    title: 'Contact Engineering Support | rajvarshith.com',
    description:
      'Contact rajvarshith.com for bug reports, technical feedback, accessibility questions, or privacy and publisher inquiries.',
  },
  'privacy-policy': {
    title: 'Privacy Policy | rajvarshith.com',
    description:
      'Privacy Policy covering browser-local execution, ephemeral encrypted HTTPS processing, local storage, cookies, Google AdSense, GDPR, and CCPA.',
  },
  terms: {
    title: 'Terms of Service | rajvarshith.com',
    description:
      'Terms of Service covering acceptable use, user file ownership, authorized document handling, and educational calculator disclaimers.',
  },
  security: {
    title: 'Security & Data Protection | rajvarshith.com',
    description:
      'How browser sandbox isolation, TLS 1.3 HTTPS transport, QPDF 256-bit AES encryption, and 30-minute auto-purging protect user files.',
  },
  disclaimer: {
    title: 'Disclaimer — Health, Finance & Tools | rajvarshith.com',
    description:
      'Educational disclaimers for adult BMI and health calculators, mortgage and loan estimators, and document or media utilities.',
  },
};

const GUIDE_SEO_TITLES: Record<string, string> = {
  'target-kb-exam-photos': 'Target KB Compression for Exam Photos | rajvarshith.com',
  'pdf-compression-and-aes-security': 'PDF Compression, Repair & AES-256 | rajvarshith.com',
  'audio-bitrates-and-waveform-editing': 'Audio Bitrates: MP3 vs WAV vs FLAC | rajvarshith.com',
  'mortgage-amortization-and-compound-interest': 'Mortgage Amortization & Loan EMI Math | rajvarshith.com',
  'client-side-wasm-privacy-architecture': 'Browser-Local vs Ephemeral Privacy | rajvarshith.com',
  'vertical-video-9-16-shorts-guide': '9:16 Vertical Shorts Video Reframing | rajvarshith.com',
  'bmi-tdee-health-calculators-guide': 'Adult BMI, BMR & TDEE Energy Math | rajvarshith.com',
  'compound-interest-retirement-math-guide': 'Compound Interest, APY & SIP Math | rajvarshith.com',
  'pdf-redaction-signing-archiving-guide': 'PDF Redaction, Signing & PDF/A Guide | rajvarshith.com',
  'office-pdf-conversion-ocr-guide': 'PDF to Word, Excel & OCR Fidelity | rajvarshith.com',
  'image-dpi-print-passport-guide': 'Image DPI, Pixels & Passport Specs | rajvarshith.com',
  'video-compression-codecs-guide': 'H.264, HEVC, WebM & CRF Video Guide | rajvarshith.com',
  'audio-loudness-podcast-mastering-guide': 'Audio Loudness: EBU R128 & LUFS | rajvarshith.com',
  'math-statistics-percentage-guide': 'Percentages, Std Dev & Unit Precision | rajvarshith.com',
};

const FLAGSHIP_SEO_TITLES: Record<string, string> = {
  'pdf:merge': 'Merge PDF Files Online | rajvarshith.com',
  'pdf:split': 'Split PDF Pages Online | rajvarshith.com',
  'pdf:compress': 'Compress PDF Size Online | rajvarshith.com',
  'pdf:pdf-to-word': 'PDF to Word (DOCX) Converter | rajvarshith.com',
  'pdf:pdf-to-jpg': 'PDF to JPG Image Converter | rajvarshith.com',
  'pdf:jpg-to-pdf': 'JPG to PDF Converter Online | rajvarshith.com',
  'pdf:protect': 'Protect PDF with AES-256 | rajvarshith.com',
  'pdf:redact': 'Redact PDF Text Permanently | rajvarshith.com',
  'pdf:sign': 'Sign PDF Documents Online | rajvarshith.com',
  'image:compress-kb': 'Compress Image to Target KB | rajvarshith.com',
  'image:resize-dimensions': 'Resize Image by Pixels & DPI | rajvarshith.com',
  'image:passport-photo': 'Passport Size Photo Maker | rajvarshith.com',
  'image:format-convert': 'JPG, PNG & WebP Converter | rajvarshith.com',
  'image:metadata-cleaner': 'EXIF Metadata Viewer & Cleaner | rajvarshith.com',
  'image:crop-shape': 'Crop Image & Aspect Ratios | rajvarshith.com',
  'image:watermark-text': 'Add Text Watermark to Image | rajvarshith.com',
  'calc:mortgage': 'Mortgage Payment Calculator | rajvarshith.com',
  'calc:loan': 'Loan & EMI Calculator | rajvarshith.com',
  'calc:compound-interest': 'Compound Interest Calculator | rajvarshith.com',
  'calc:bmi': 'Adult BMI Calculator (20+) | rajvarshith.com',
  'calc:calorie': 'Calorie & TDEE Calculator | rajvarshith.com',
  'calc:scientific': 'Scientific Calculator Online | rajvarshith.com',
  'calc:percentage': 'Percentage Calculator Online | rajvarshith.com',
  'calc:unit-converter': 'Universal Unit Converter | rajvarshith.com',
};

function clampMetaDescription(text: string, maxLen: number = 155): string {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  const sliced = normalized.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = (lastSpace > 90 ? sliced.slice(0, lastSpace) : sliced).replace(/[,;:\-—\s]+$/, '');
  return `${trimmed}.`;
}

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Syncs <link rel="canonical">, <title>, <meta name="robots">, <meta name="description">,
 * OpenGraph, and Twitter tags with the active SPA route.
 * Never overwrites 404 routes with homepage metadata.
 */
export function syncDocumentSeo(route: RouteState, titleLabel?: string, descLabel?: string) {
  if (typeof document === 'undefined') return;

  // Handle 404 routes cleanly: keep noindex, remove canonical & og:url, never overwrite with homepage
  if (route.viewMode === 'not-found') {
    const title = '404 — Page Not Found | Rajvarshith Studio';
    const description =
      'The requested page could not be found on rajvarshith.com. Explore our PDF, Image, Audio, Video, Calculator tools, or technical guides.';
    document.title = title;
    upsertMetaTag('name', 'robots', 'noindex, follow');
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    document.querySelector('link[rel="canonical"]')?.remove();
    document.querySelector('meta[property="og:url"]')?.remove();
    return;
  }

  // When Audio Studio stays on /audio and switches tabs in-page, preserve canonical /audio indexability
  const isOnAudioSubPath =
    route.viewMode === 'audio' &&
    typeof window !== 'undefined' &&
    /^\/audio\/[a-z0-9-]+$/i.test(window.location.pathname.replace(/\/+$/, ''));
  const effectiveRoute: RouteState =
    route.viewMode === 'audio' && !isOnAudioSubPath
      ? { ...route, audioTab: undefined }
      : route;

  const path = buildRouteUrl(effectiveRoute);
  const canonicalUrl = `${SITE_ORIGIN}${path}`;
  const indexable = isIndexableRoute(effectiveRoute);
  const robotsValue = indexable ? 'index, follow' : 'noindex, follow';

  let title = 'rajvarshith.com | PDF, Image, Media & Calculator Studio';
  let description =
    'Browser-local PDF, image, and calculator tools paired with ephemeral HTTPS audio/video utilities and technical engineering guides.';

  switch (route.viewMode) {
    case 'pdf':
      title =
        route.pdfTool && route.pdfTool !== 'home'
          ? FLAGSHIP_SEO_TITLES[`pdf:${route.pdfTool}`] ||
            (titleLabel ? `${titleLabel} | rajvarshith.com` : 'PDF & Office Studio | rajvarshith.com')
          : 'PDF & Office Studio — 28 Online Tools | rajvarshith.com';
      description = clampMetaDescription(
        descLabel ||
          'Merge, split, compress, OCR, sign, redact, and convert PDF, Word, Excel, and PowerPoint files locally, plus HTTPS AES-256 protection.'
      );
      break;
    case 'image':
      title = route.imageTool
        ? FLAGSHIP_SEO_TITLES[`image:${route.imageTool}`] ||
          (titleLabel ? `${titleLabel} | rajvarshith.com` : 'Image Studio | rajvarshith.com')
        : 'Image Studio — Browser Photo & Exam Tools | rajvarshith.com';
      description = clampMetaDescription(
        descLabel ||
          '22 browser-local image tools: target-KB compression, 300 DPI biometric passport photos, DPI resizing, EXIF stripping, cropping, and watermarks.'
      );
      break;
    case 'audio': {
      const tabKey = isOnAudioSubPath ? effectiveRoute.audioTab || 'trim' : 'trim';
      const audioMeta = AUDIO_SUB_SEO[tabKey] || AUDIO_SUB_SEO.trim;
      title = audioMeta.title;
      description = audioMeta.description;
      break;
    }
    case 'video':
      title = 'Video Studio — Trimmer & 9:16 Shorts Crop | rajvarshith.com';
      description =
        'Trim video clips, reframe widescreen footage into 9:16 vertical Shorts, convert to MP4/WebM/GIF, and grab PNG frames over encrypted HTTPS.';
      break;
    case 'media':
      title = 'Audio & Video Media Studio | rajvarshith.com';
      description =
        'Unified browser audio and video suite for waveform trimming, 320 kbps conversion, frame-accurate video cutting, and 9:16 vertical Shorts.';
      break;
    case 'calc':
      title =
        route.calcTool && route.calcTool !== 'home'
          ? FLAGSHIP_SEO_TITLES[`calc:${route.calcTool}`] ||
            (titleLabel ? `${titleLabel} | rajvarshith.com` : 'Calculator Studio | rajvarshith.com')
          : 'Calculator Studio — Finance, Health & Math | rajvarshith.com';
      description = clampMetaDescription(
        descLabel ||
          '22 browser-local calculators for mortgages, loan EMIs, compound interest, adult BMI, TDEE calories, scientific math, percentages, and units.'
      );
      break;
    case 'guides':
      title = route.guideSlug
        ? GUIDE_SEO_TITLES[route.guideSlug] ||
          (titleLabel ? `${titleLabel} | rajvarshith.com` : 'Technical Guides | rajvarshith.com')
        : 'Technical Guides & Documentation | rajvarshith.com';
      description = clampMetaDescription(
        descLabel ||
          '14 original engineering guides covering PDF internals, biometric passport photos, audio mastering, 9:16 video, financial math, and browser privacy.'
      );
      break;
    case 'legal': {
      const key = route.legalPage || 'about';
      const meta = LEGAL_SEO[key] || LEGAL_SEO.about;
      title = meta.title;
      description = meta.description;
      break;
    }
  }

  document.title = title;
  if (indexable) {
    upsertCanonical(canonicalUrl);
  } else {
    document.querySelector('link[rel="canonical"]')?.remove();
  }
  upsertMetaTag('name', 'robots', robotsValue);
  upsertMetaTag('name', 'description', description);
  if (indexable) {
    upsertMetaTag('property', 'og:url', canonicalUrl);
  } else {
    document.querySelector('meta[property="og:url"]')?.remove();
  }
  upsertMetaTag('property', 'og:title', title);
  upsertMetaTag('property', 'og:description', description);
  upsertMetaTag('name', 'twitter:title', title);
  upsertMetaTag('name', 'twitter:description', description);
}
