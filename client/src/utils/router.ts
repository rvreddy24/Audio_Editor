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
  'unlock',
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
  'compress-image',
  'resize-image',
  'convert-image',
  'watermark-image',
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
 * Determines whether a route should load Google AdSense (`adsbygoogle.js` + meta).
 * Mirrors worker.js `allowAds` 1:1 so SPA navigation never leaks ads onto legal,
 * directory/navigation-hub, 404, or `noindex` routes.
 */
export function isAdAllowedRoute(route: RouteState): boolean {
  if (!isIndexableRoute(route)) {
    return false;
  }
  switch (route.viewMode) {
    case 'home':
    case 'pdf':
    case 'image':
    case 'audio':
    case 'video':
    case 'calc':
      return true;
    case 'guides':
      // Deep guide articles allow ads; /guides index is a directory page (allowAds: false)
      return Boolean(route.guideSlug);
    case 'media':
      // Pure hub/navigation page between /audio and /video
      return false;
    case 'legal':
      // Only /about allows ads; contact, privacy-policy, terms, security, disclaimer strip ads
      return route.legalPage === 'about';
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
 * Unknown 404 routes, /pdf/unlock, /audio/* sub-routes, and secondary sub-tools are noindex, follow.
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
    title: 'Audio Editor | Free Waveform Trimmer & 320 kbps Converter | rajvarshith.com',
    description:
      'Cut audio waveforms with millisecond accuracy, apply fade-in/out curves, convert MP3/WAV/FLAC/AAC up to 320 kbps, and edit audio over encrypted HTTPS.',
  },
  convert: {
    title: 'Audio Format & Bitrate Converter (MP3, WAV, FLAC) | rajvarshith.com',
    description:
      'Convert audio between MP3, WAV PCM, FLAC, AAC, M4A, OPUS, and OGG with selectable 64–320 kbps bitrate presets over encrypted HTTPS.',
  },
  video: {
    title: 'Extract Audio from Video (MP4, MKV, MOV to MP3/WAV) | rajvarshith.com',
    description:
      'Isolate and export clean MP3, WAV, FLAC, or AAC audio tracks from MP4, MKV, MOV, or WebM video files up to 95 MB.',
  },
  effects: {
    title: 'Audio Effects, Pitch, Tempo & EQ Processor | rajvarshith.com',
    description:
      'Adjust audio playback speed, pitch semitones, bass boost, loudness normalization, and spatial effects with temporary 30-minute auto-purge.',
  },
  merge: {
    title: 'Audio Track Merger & Crossfade Joiner | rajvarshith.com',
    description:
      'Combine multiple audio clips into one seamless MP3, WAV, or FLAC sequence with optional crossfades and loudness matching.',
  },
  tags: {
    title: 'Audio ID3 Tag & Metadata Editor | rajvarshith.com',
    description:
      'Update song title, artist, album, year, genre, and embedded cover art tags on MP3 and audio files over encrypted HTTPS.',
  },
};

const LEGAL_SEO: Record<LegalPageKey, { title: string; description: string }> = {
  about: {
    title: 'About Us | rajvarshith.com',
    description:
      'Learn about rajvarshith.com — an independent web workstation engineered by Raj Varshith Reddy Malgireddy combining local browser processing with ephemeral HTTPS media tools.',
  },
  contact: {
    title: 'Contact Engineering Support | rajvarshith.com',
    description:
      'Reach rajvarshith.com engineering support for bug reports, privacy requests, technical feedback, or official publisher inquiries.',
  },
  'privacy-policy': {
    title: 'Privacy Policy | rajvarshith.com',
    description:
      'Transparent Privacy Policy for rajvarshith.com covering browser-local processing, ephemeral HTTPS media and PDF encryption retention, local storage, cookies, and Google AdSense.',
  },
  terms: {
    title: 'Terms of Service | rajvarshith.com',
    description:
      'Terms of Service governing acceptable use, authorized document handling, intellectual property, and service guidelines on rajvarshith.com.',
  },
  security: {
    title: 'Security & Data Protection | rajvarshith.com',
    description:
      'Security architecture at rajvarshith.com: client-side WebAssembly and HTML5 Canvas sandboxing, TLS 1.3 encryption in transit, and automated temporary file purging.',
  },
  disclaimer: {
    title: 'Medical, Financial & Technical Disclaimer | rajvarshith.com',
    description:
      'Important educational and non-advisory disclaimers for financial calculators, adult health/BMI tools, document editors, and multimedia utilities on rajvarshith.com.',
  },
};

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

  const path = buildRouteUrl(route);
  const canonicalUrl = `${SITE_ORIGIN}${path}`;
  const indexable = isIndexableRoute(route);
  const robotsValue = indexable ? 'index, follow' : 'noindex, follow';

  let title = 'rajvarshith.com | Online PDF, Image, Audio, Video & Calculator Studio';
  let description =
    'All-in-one web workstation for PDF & Office documents, biometric image preparation, studio audio and video editing, and financial, health, and scientific calculators.';

  switch (route.viewMode) {
    case 'pdf':
      if (route.pdfTool === 'unlock') {
        title = 'Decrypt Own PDF (Known Password) | rajvarshith.com';
        description =
          'Save an unencrypted copy of a PDF you own or are authorized to manage by supplying its current password over encrypted HTTPS with immediate file deletion.';
      } else {
        title = titleLabel
          ? `${titleLabel} | Free Online PDF Tool | rajvarshith.com`
          : 'PDF & Office Studio (33 Free Online PDF Tools) | rajvarshith.com';
        description =
          descLabel ||
          'Merge, split, compress, OCR, sign, redact, encrypt, and convert PDF, Word, Excel, and PowerPoint files with transparent hybrid privacy.';
      }
      break;
    case 'image':
      title = titleLabel
        ? `${titleLabel} | Free Browser-Local Image Tool | rajvarshith.com`
        : 'Image Studio (22 Free Browser Photo & Passport Tools) | rajvarshith.com';
      description =
        descLabel ||
        'Compress images to exact KB limits, create 300 DPI biometric passport photos, merge photo & signature, strip EXIF metadata, and crop locally in your browser.';
      break;
    case 'audio': {
      const tabKey = route.audioTab || 'trim';
      const audioMeta = AUDIO_SUB_SEO[tabKey] || AUDIO_SUB_SEO.trim;
      title = audioMeta.title;
      description = audioMeta.description;
      break;
    }
    case 'video':
      title = 'Video Studio | Free Online Video Trimmer & 9:16 Shorts Cropper | rajvarshith.com';
      description =
        'Trim video clips, reframe widescreen footage into 9:16 vertical Shorts and Reels, convert to GIF, compress, and capture HD frames over encrypted HTTPS.';
      break;
    case 'media':
      title = 'Audio & Video Media Studio | rajvarshith.com';
      description =
        'Unified multimedia workstation combining local waveform previews with encrypted HTTPS FFmpeg processing for audio cutting, 320 kbps conversion, video trimming, and 9:16 Shorts.';
      break;
    case 'calc':
      if (route.calcTool === 'unit-converter') {
        title = 'Unit Converter | Online Conversion Suite | rajvarshith.com';
      } else {
        title = titleLabel
          ? `${titleLabel} | Free Online Calculator | rajvarshith.com`
          : 'Calculator Studio | Financial, Health & Scientific Calculators | rajvarshith.com';
      }
      description =
        descLabel ||
        '22 browser-local calculators for mortgages, loan EMIs, compound interest, adult BMI, calories/TDEE, fractions, statistics, unit conversions, and scientific math.';
      break;
    case 'guides':
      title = titleLabel
        ? `${titleLabel} | rajvarshith.com`
        : 'Technical Guides & Engineering Documentation | rajvarshith.com';
      description =
        descLabel ||
        'In-depth documentation and worked technical guides for biometric exam photos, PDF encryption & redaction, audio loudness mastering, health metrics, and financial formulas.';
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
