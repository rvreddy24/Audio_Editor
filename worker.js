/**
 * Cloudflare Worker for rajvarshith.com
 * 1. Proxies /api/* requests to the Render FFmpeg/QPDF backend with graceful JSON 502/504 handling.
 * 2. Enforces single-pass canonical 301 redirects (https, apex, /index.html, lowercase, trailing slash, aliases).
 * 3. Guarantees SPA shell fallback (/index.html) for non-file routes even when crawlers omit Sec-Fetch-Mode: navigate.
 * 4. Injects full-fidelity SSR editorial HTML, canonical/OG/Twitter tags, JSON-LD structured data, and strict
 *    robots/AdSense guardrails via HTMLRewriter using synced content from worker-content.generated.js.
 */

import {
  CONTENT_META,
  HOME_SSR,
  GUIDE_ARTICLES_SSR,
  GUIDES_INDEX_SSR,
  LEGAL_PAGES_SSR,
  STUDIO_HUBS_SSR,
  FLAGSHIP_TOOLS_SSR,
  SECONDARY_TOOL_META,
} from './worker-content.generated.js';

const CANONICAL_ORIGIN = 'https://rajvarshith.com';
const CANONICAL_IMAGE = `${CANONICAL_ORIGIN}/rv-banner.png`;
const ADSENSE_ACCOUNT = 'ca-pub-9934191239980070';

const EXACT_ROUTE_ALIASES = {
  '/home': '/',
  '/pdf-tools': '/pdf',
  '/pdf/home': '/pdf',
  '/pdf/compress-image': '/image/compress-kb',
  '/pdf/resize-image': '/image/resize-dimensions',
  '/pdf/convert-image': '/image/format-convert',
  '/pdf/watermark-image': '/image/watermark-text',
  '/image-studio': '/image',
  '/image/remove-exif': '/image/metadata-cleaner',
  '/image/crop': '/image/crop-shape',
  '/audio/trim': '/audio',
  '/audio-studio': '/audio',
  '/audio-editor': '/audio',
  '/video-studio': '/video',
  '/video-editor': '/video',
  '/media-studio': '/media',
  '/calculator': '/calc',
  '/calculators': '/calc',
  '/calc/home': '/calc',
  '/calc/compound': '/calc/compound-interest',
  '/calc/tdee': '/calc/calorie',
  '/guide': '/guides',
  '/guides/browser-webassembly-privacy-architecture': '/guides/client-side-wasm-privacy-architecture',
  '/about-us': '/about',
  '/contact-us': '/contact',
  '/privacy': '/privacy-policy',
  '/terms-of-service': '/terms',
  '/disclaimers': '/disclaimer',
};

const RETIRED_GONE_PATHS = new Set(['/pdf/unlock', '/pdf-tools/unlock']);

const PREFIX_ROUTE_ALIASES = [
  ['/pdf-tools/', '/pdf/'],
  ['/image-studio/', '/image/'],
  ['/audio-studio/', '/audio/'],
  ['/audio-editor/', '/audio/'],
  ['/calculator/', '/calc/'],
  ['/calculators/', '/calc/'],
  ['/guide/', '/guides/'],
];

const VALID_PDF_TOOLS = new Set([
  'merge', 'split', 'compress', 'pdf-to-word', 'word-to-pdf', 'edit-pdf',
  'pdf-to-jpg', 'jpg-to-pdf', 'sign', 'watermark', 'rotate', 'html-to-pdf',
  'protect', 'organize', 'pdf-to-pdfa', 'repair-pdf', 'page-numbers',
  'scan-pdf', 'ocr-pdf', 'compare', 'redact', 'crop', 'pdf-to-excel',
  'pdf-to-markdown', 'excel-to-pdf', 'pdf-to-excel-xlsx', 'pptx-to-pdf',
  'pdf-to-pptx',
]);

const VALID_IMAGE_TOOLS = new Set([
  'compress-kb', 'increase-kb', 'resize-dimensions', 'passport-photo',
  'signature-resizer', 'name-date-stamp', 'photo-signature-merge', 'dpi-converter',
  'crop-shape', 'circle-crop', 'round-corners', 'image-splitter', 'rotate-flip',
  'photo-effects', 'blur-censor', 'watermark-text', 'color-picker',
  'metadata-cleaner', 'image-joiner', 'format-convert', 'remove-bg', 'png-maker',
]);

const VALID_CALC_TOOLS = new Set([
  'scientific', 'mortgage', 'loan', 'auto-loan', 'compound-interest',
  'retirement', 'salary', 'bmi', 'calorie', 'body-fat', 'bmr', 'ideal-weight',
  'pace', 'percentage', 'fraction', 'statistics', 'random', 'age', 'date',
  'hours', 'tip', 'unit-converter',
]);

const VALID_AUDIO_TABS = new Set(['convert', 'video', 'effects', 'merge', 'tags']);

const AUDIO_TAB_META = {
  convert: {
    title: 'Audio Format Converter (MP3, WAV, FLAC) | rajvarshith.com',
    h1: 'Audio Format Converter',
    description:
      'Convert audio between MP3, WAV PCM, FLAC, AAC, M4A, OPUS, and OGG with selectable 64–320 kbps bitrate presets over encrypted HTTPS.',
  },
  video: {
    title: 'Extract Audio from Video Online | rajvarshith.com',
    h1: 'Extract Audio from Video',
    description:
      'Extract clean MP3, WAV, FLAC, or AAC audio tracks from MP4, MKV, MOV, or WebM video files up to 95 MB over encrypted HTTPS.',
  },
  effects: {
    title: 'Audio Effects, EQ & EBU R128 Loudness | rajvarshith.com',
    h1: 'Audio Effects & Loudness Normalization',
    description:
      'Adjust audio speed, pitch, bass and treble EQ, and EBU R128 loudness normalization over encrypted HTTPS with 30-minute auto-purge.',
  },
  merge: {
    title: 'Merge & Crossfade Audio Tracks | rajvarshith.com',
    h1: 'Merge & Crossfade Audio Tracks',
    description:
      'Combine multiple audio clips into one seamless MP3, WAV, or FLAC track with configurable crossfades over encrypted HTTPS.',
  },
  tags: {
    title: 'Audio ID3 Tag & Metadata Editor | rajvarshith.com',
    h1: 'Audio ID3 Tag & Metadata Editor',
    description:
      'Edit track title, artist, album, release year, and genre metadata tags inside audio files before publishing or archiving.',
  },
};

const STUDIO_LABELS = {
  pdf: 'PDF & Office Studio',
  image: 'Image Studio',
  audio: 'Audio Studio',
  video: 'Video Studio',
  media: 'Audio & Video Media Studio',
  calc: 'Calculator Studio',
};

const FINANCIAL_CALCS = new Set(['mortgage', 'loan', 'auto-loan', 'compound-interest', 'retirement', 'salary']);
const HEALTH_CALCS = new Set(['bmi', 'calorie', 'body-fat', 'bmr', 'ideal-weight', 'pace']);

const SLUG_ACRONYMS = {
  pdf: 'PDF',
  jpg: 'JPG',
  png: 'PNG',
  kb: 'KB',
  dpi: 'DPI',
  ocr: 'OCR',
  bmi: 'BMI',
  bmr: 'BMR',
  gif: 'GIF',
  html: 'HTML',
  xlsx: 'XLSX',
  pptx: 'PPTX',
  pdfa: 'PDF/A',
  bg: 'BG',
};

function formatSlug(slug) {
  return slug
    .split('-')
    .map((w) => SLUG_ACRONYMS[w] || (w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function buildPersonNode() {
  return {
    '@type': 'Person',
    '@id': `${CANONICAL_ORIGIN}/#person`,
    name: 'Raj Varshith Reddy Malgireddy',
    url: `${CANONICAL_ORIGIN}/about`,
    jobTitle: 'Independent Software Engineer',
    email: 'mailto:rajvarshithreddy@gmail.com',
  };
}

function buildWebsiteNode() {
  return {
    '@type': 'WebSite',
    '@id': `${CANONICAL_ORIGIN}/#website`,
    url: `${CANONICAL_ORIGIN}/`,
    name: 'rajvarshith.com',
    description:
      'Free web workstation for PDF & Office documents, biometric image preparation, studio audio and video editing, and financial, health, and scientific calculators.',
    inLanguage: 'en',
    publisher: { '@id': `${CANONICAL_ORIGIN}/#person` },
  };
}

function buildBreadcrumbNode(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function buildSoftwareAppNode({ name, description, url, applicationCategory }) {
  return {
    '@type': 'SoftwareApplication',
    name,
    description,
    url,
    applicationCategory: applicationCategory || 'UtilitiesApplication',
    operatingSystem: 'Any (Web Browser)',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    author: {
      '@type': 'Person',
      name: 'Raj Varshith Reddy Malgireddy',
      url: `${CANONICAL_ORIGIN}/about`,
    },
  };
}

function buildArticleNode({ g, canonicalUrl }) {
  return {
    '@type': 'Article',
    headline: g.title,
    description: g.seoDescription || g.summary,
    url: canonicalUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
    datePublished: g.publishedAt || '2026-11-15',
    dateModified: g.updatedAt || CONTENT_META.lastmod || '2026-12-20',
    inLanguage: 'en',
    articleSection: g.category,
    image: CANONICAL_IMAGE,
    author: {
      '@type': 'Person',
      name: 'Raj Varshith Reddy Malgireddy',
      url: `${CANONICAL_ORIGIN}/about`,
    },
    publisher: {
      '@type': 'Person',
      name: 'Raj Varshith Reddy Malgireddy',
      url: `${CANONICAL_ORIGIN}/`,
    },
  };
}

function buildCalcDisclaimer(sub) {
  if (sub && FINANCIAL_CALCS.has(sub)) {
    return `<p style="font-size:0.875rem;border-left:3px solid #f97316;padding-left:0.75rem;"><strong>Financial Disclaimer:</strong> Results are educational mathematical estimates based on standard amortization and compounding formulas. Actual lender rates, fees, escrow taxes, and regulations vary. Consult a licensed financial advisor before making borrowing or investment decisions. See our full <a href="/disclaimer" style="color:#f97316;">Disclaimer</a>.</p>`;
  }
  if (sub && HEALTH_CALCS.has(sub)) {
    return `<p style="font-size:0.875rem;border-left:3px solid #10b981;padding-left:0.75rem;"><strong>Health &amp; Medical Disclaimer:</strong> Health calculations (adult BMI 20+, BMR, TDEE, US Navy Body Fat, Ideal Weight) are general educational estimates and do not constitute medical advice. Children and teens under 20 require age-and-sex percentile charts from a pediatrician. See our full <a href="/disclaimer" style="color:#f97316;">Disclaimer</a>.</p>`;
  }
  return `<p style="font-size:0.875rem;border-left:3px solid #f97316;padding-left:0.75rem;"><strong>Educational Disclaimer:</strong> Calculations on rajvarshith.com provide mathematical estimates for informational purposes only. Review our <a href="/disclaimer" style="color:#f97316;">Disclaimer</a>.</p>`;
}

function buildFlagshipToolRouteSeo({ studio, sub, flagship, defaultCategory }) {
  const canonicalUrl = `${CANONICAL_ORIGIN}/${studio}/${sub}`;
  return {
    isKnownRoute: true,
    isIndexable: true,
    allowAds: false,
    canonicalUrl,
    title: flagship.title,
    description: flagship.description,
    h1: flagship.h1,
    mainHtml: flagship.mainHtml,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        buildSoftwareAppNode({
          name: flagship.name,
          description: flagship.description,
          url: canonicalUrl,
          applicationCategory: flagship.appCategory || defaultCategory,
        }),
        buildBreadcrumbNode([
          { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
          { name: STUDIO_LABELS[studio], url: `${CANONICAL_ORIGIN}/${studio}` },
          { name: flagship.name, url: canonicalUrl },
        ]),
      ],
    },
  };
}

function resolveRouteSeo(pathname) {
  const clean = pathname === '/' ? '/' : pathname.toLowerCase();
  const segments = clean.split('/').filter(Boolean);
  const root = segments[0] || '';
  const sub = segments[1] || '';

  // 1. Homepage (editorial-first landing page -> allowAds: true)
  if (segments.length === 0) {
    return {
      isKnownRoute: true,
      isIndexable: true,
      allowAds: true,
      canonicalUrl: `${CANONICAL_ORIGIN}/`,
      title: 'rajvarshith.com | PDF, Image, Media & Calculator Studio',
      description:
        'Browser-local PDF, image, and calculator tools paired with ephemeral HTTPS audio/video utilities and technical engineering guides.',
      h1: 'Engineering Guides & Privacy-First Web Workstations',
      mainHtml: HOME_SSR.mainHtml,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [buildWebsiteNode(), buildPersonNode()],
      },
    };
  }

  // 2. PDF Studio Hub & Tools (tool hub & dropzones -> allowAds: false)
  if (root === 'pdf' && (!sub || (segments.length === 2 && VALID_PDF_TOOLS.has(sub)))) {
    if (!sub) {
      const hub = STUDIO_HUBS_SSR.pdf;
      const canonicalUrl = `${CANONICAL_ORIGIN}/pdf`;
      return {
        isKnownRoute: true,
        isIndexable: true,
        allowAds: false,
        canonicalUrl,
        title: hub.title,
        description: hub.description,
        h1: hub.h1,
        mainHtml: hub.mainHtml,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            buildSoftwareAppNode({
              name: STUDIO_LABELS.pdf,
              description: hub.description,
              url: canonicalUrl,
              applicationCategory: hub.appCategory,
            }),
            buildBreadcrumbNode([
              { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
              { name: STUDIO_LABELS.pdf, url: canonicalUrl },
            ]),
          ],
        },
      };
    }

    const flagship = FLAGSHIP_TOOLS_SSR.pdf[sub];
    if (flagship) {
      return buildFlagshipToolRouteSeo({
        studio: 'pdf',
        sub,
        flagship,
        defaultCategory: 'BusinessApplication',
      });
    }

    const secondary = SECONDARY_TOOL_META.pdf[sub];
    const label = secondary?.name || formatSlug(sub);
    const desc =
      secondary?.description ||
      `Use ${label} locally inside your web browser with zero server uploads and instant download.`;
    return {
      isKnownRoute: true,
      isIndexable: false,
      allowAds: false,
      canonicalUrl: `${CANONICAL_ORIGIN}/pdf/${sub}`,
      title: `${label} | rajvarshith.com`,
      description: desc,
      h1: label,
      mainHtml: `<article class="seo-card"><h2>${escapeHtml(label)}</h2><p>${escapeHtml(desc)}</p><p>This utility executes locally inside your browser tab memory so your PDF files never leave your device. Browse our flagship guides and studio hub for detailed technical walkthroughs: <a href="/pdf" style="color:#f97316;">PDF &amp; Office Studio</a> &bull; <a href="/guides/pdf-compression-and-aes-security" style="color:#f97316;">PDF Compression &amp; Security Guide</a>.</p></article>`,
      jsonLd: null,
    };
  }

  // 3. Image Studio Hub & Tools (tool hub & dropzones -> allowAds: false)
  if (root === 'image' && (!sub || (segments.length === 2 && VALID_IMAGE_TOOLS.has(sub)))) {
    if (!sub) {
      const hub = STUDIO_HUBS_SSR.image;
      const canonicalUrl = `${CANONICAL_ORIGIN}/image`;
      return {
        isKnownRoute: true,
        isIndexable: true,
        allowAds: false,
        canonicalUrl,
        title: hub.title,
        description: hub.description,
        h1: hub.h1,
        mainHtml: hub.mainHtml,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            buildSoftwareAppNode({
              name: STUDIO_LABELS.image,
              description: hub.description,
              url: canonicalUrl,
              applicationCategory: hub.appCategory,
            }),
            buildBreadcrumbNode([
              { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
              { name: STUDIO_LABELS.image, url: canonicalUrl },
            ]),
          ],
        },
      };
    }

    const flagship = FLAGSHIP_TOOLS_SSR.image[sub];
    if (flagship) {
      return buildFlagshipToolRouteSeo({
        studio: 'image',
        sub,
        flagship,
        defaultCategory: 'MultimediaApplication',
      });
    }

    const secondary = SECONDARY_TOOL_META.image[sub];
    const label = secondary?.name || formatSlug(sub);
    const desc =
      secondary?.description ||
      `Browser-local ${label} utility powered by HTML5 Canvas with instant live preview and zero uploads.`;
    return {
      isKnownRoute: true,
      isIndexable: false,
      allowAds: false,
      canonicalUrl: `${CANONICAL_ORIGIN}/image/${sub}`,
      title: `${label} | rajvarshith.com`,
      description: desc,
      h1: label,
      mainHtml: `<article class="seo-card"><h2>${escapeHtml(label)}</h2><p>${escapeHtml(desc)}</p><p>Executes 100% locally inside your browser HTML5 Canvas without uploading photographs to any server. Explore <a href="/image" style="color:#f97316;">Image Studio</a> or read <a href="/guides/target-kb-exam-photos" style="color:#f97316;">Biometric Photos &amp; Target KB Compression</a>.</p></article>`,
      jsonLd: null,
    };
  }

  // 4. Audio Studio Hub & Non-Indexable Sub-Tabs (dropzone workspace -> allowAds: false)
  if (root === 'audio' && (!sub || (segments.length === 2 && VALID_AUDIO_TABS.has(sub)))) {
    if (!sub) {
      const hub = STUDIO_HUBS_SSR.audio;
      const canonicalUrl = `${CANONICAL_ORIGIN}/audio`;
      return {
        isKnownRoute: true,
        isIndexable: true,
        allowAds: false,
        canonicalUrl,
        title: hub.title,
        description: hub.description,
        h1: hub.h1,
        mainHtml: hub.mainHtml,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            buildSoftwareAppNode({
              name: STUDIO_LABELS.audio,
              description: hub.description,
              url: canonicalUrl,
              applicationCategory: hub.appCategory,
            }),
            buildBreadcrumbNode([
              { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
              { name: STUDIO_LABELS.audio, url: canonicalUrl },
            ]),
          ],
        },
      };
    }

    const tab = AUDIO_TAB_META[sub];
    return {
      isKnownRoute: true,
      isIndexable: false,
      allowAds: false,
      canonicalUrl: `${CANONICAL_ORIGIN}/audio/${sub}`,
      title: tab.title,
      description: tab.description,
      h1: tab.h1,
      mainHtml: `<article class="seo-card"><h2>${escapeHtml(tab.h1)}</h2><p>${escapeHtml(tab.description)}</p><p>Audio Studio pairs local Web Audio waveform previews with encrypted HTTPS FFmpeg processing (up to 95 MB per file; temporary files automatically purged within 30 minutes). Visit the main <a href="/audio" style="color:#f97316;">Audio Studio</a> or read our <a href="/guides/audio-bitrates-and-waveform-editing" style="color:#f97316;">Audio Bitrates &amp; Waveform Editing Guide</a>.</p></article>`,
      jsonLd: null,
    };
  }

  // 5. Video Studio Hub (dropzone workspace -> allowAds: false)
  if (root === 'video' && segments.length === 1) {
    const hub = STUDIO_HUBS_SSR.video;
    const canonicalUrl = `${CANONICAL_ORIGIN}/video`;
    return {
      isKnownRoute: true,
      isIndexable: true,
      allowAds: false,
      canonicalUrl,
      title: hub.title,
      description: hub.description,
      h1: hub.h1,
      mainHtml: hub.mainHtml,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          buildSoftwareAppNode({
            name: STUDIO_LABELS.video,
            description: hub.description,
            url: canonicalUrl,
            applicationCategory: hub.appCategory,
          }),
          buildBreadcrumbNode([
            { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
            { name: STUDIO_LABELS.video, url: canonicalUrl },
          ]),
        ],
      },
    };
  }

  // 6. Media Hub (navigation hub between /audio and /video -> allowAds: false)
  if (root === 'media' && segments.length === 1) {
    const hub = STUDIO_HUBS_SSR.media;
    const canonicalUrl = `${CANONICAL_ORIGIN}/media`;
    return {
      isKnownRoute: true,
      isIndexable: true,
      allowAds: false,
      canonicalUrl,
      title: hub.title,
      description: hub.description,
      h1: hub.h1,
      mainHtml: hub.mainHtml,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          buildSoftwareAppNode({
            name: STUDIO_LABELS.media,
            description: hub.description,
            url: canonicalUrl,
            applicationCategory: hub.appCategory,
          }),
          buildBreadcrumbNode([
            { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
            { name: STUDIO_LABELS.media, url: canonicalUrl },
          ]),
        ],
      },
    };
  }

  // 7. Calculator Studio Hub & Tools (tool hub & calculator widgets -> allowAds: false)
  if (root === 'calc' && (!sub || (segments.length === 2 && VALID_CALC_TOOLS.has(sub)))) {
    if (!sub) {
      const hub = STUDIO_HUBS_SSR.calc;
      const canonicalUrl = `${CANONICAL_ORIGIN}/calc`;
      return {
        isKnownRoute: true,
        isIndexable: true,
        allowAds: false,
        canonicalUrl,
        title: hub.title,
        description: hub.description,
        h1: hub.h1,
        mainHtml: hub.mainHtml,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            buildSoftwareAppNode({
              name: STUDIO_LABELS.calc,
              description: hub.description,
              url: canonicalUrl,
              applicationCategory: hub.appCategory,
            }),
            buildBreadcrumbNode([
              { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
              { name: STUDIO_LABELS.calc, url: canonicalUrl },
            ]),
          ],
        },
      };
    }

    const flagship = FLAGSHIP_TOOLS_SSR.calc[sub];
    if (flagship) {
      return buildFlagshipToolRouteSeo({
        studio: 'calc',
        sub,
        flagship,
        defaultCategory: 'UtilitiesApplication',
      });
    }

    const secondary = SECONDARY_TOOL_META.calc[sub];
    const label = secondary?.name || `${formatSlug(sub)} Calculator`;
    const desc =
      secondary?.description ||
      `Browser-local ${label} built on published mathematical, financial, and clinical formulas.`;
    return {
      isKnownRoute: true,
      isIndexable: false,
      allowAds: false,
      canonicalUrl: `${CANONICAL_ORIGIN}/calc/${sub}`,
      title: `${label} | rajvarshith.com`,
      description: desc,
      h1: label,
      mainHtml: `<article class="seo-card"><h2>${escapeHtml(label)}</h2><p>${escapeHtml(desc)}</p>${buildCalcDisclaimer(sub)}<p>Browse all tools in <a href="/calc" style="color:#f97316;">Calculator Studio</a> or explore our <a href="/guides" style="color:#f97316;">Technical Guides</a>.</p></article>`,
      jsonLd: null,
    };
  }

  // 8. Guides Index & 14 Long-Form Technical Articles (15 editorial pages -> allowAds: true)
  if (root === 'guides') {
    if (!sub && segments.length === 1) {
      const canonicalUrl = `${CANONICAL_ORIGIN}/guides`;
      return {
        isKnownRoute: true,
        isIndexable: true,
        allowAds: true,
        canonicalUrl,
        title: GUIDES_INDEX_SSR.title,
        description: GUIDES_INDEX_SSR.description,
        h1: GUIDES_INDEX_SSR.h1,
        mainHtml: GUIDES_INDEX_SSR.mainHtml,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: GUIDES_INDEX_SSR.h1,
              description: GUIDES_INDEX_SSR.description,
              url: canonicalUrl,
              isPartOf: { '@id': `${CANONICAL_ORIGIN}/#website` },
            },
            buildBreadcrumbNode([
              { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
              { name: 'Technical Guides', url: canonicalUrl },
            ]),
          ],
        },
      };
    }

    if (sub && segments.length === 2 && GUIDE_ARTICLES_SSR[sub]) {
      const g = GUIDE_ARTICLES_SSR[sub];
      const canonicalUrl = `${CANONICAL_ORIGIN}/guides/${sub}`;
      return {
        isKnownRoute: true,
        isIndexable: true,
        allowAds: true,
        canonicalUrl,
        title: g.seoTitle || `${g.title} | rajvarshith.com`,
        description: g.seoDescription || g.summary,
        h1: g.title,
        mainHtml: g.mainHtml,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            buildArticleNode({ g, canonicalUrl }),
            buildBreadcrumbNode([
              { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
              { name: 'Technical Guides', url: `${CANONICAL_ORIGIN}/guides` },
              { name: g.title, url: canonicalUrl },
            ]),
          ],
        },
      };
    }
  }

  // 9. Legal & Trust Pages (6 routes: all strip AdSense scripts while keeping site ownership verification meta)
  if (segments.length === 1 && LEGAL_PAGES_SSR[root]) {
    const m = LEGAL_PAGES_SSR[root];
    const canonicalUrl = `${CANONICAL_ORIGIN}/${root}`;
    const isAbout = root === 'about';
    return {
      isKnownRoute: true,
      isIndexable: true,
      allowAds: false,
      canonicalUrl,
      title: m.title,
      description: m.description,
      h1: m.h1,
      mainHtml: m.mainHtml,
      jsonLd: isAbout
        ? {
            '@context': 'https://schema.org',
            '@graph': [
              buildWebsiteNode(),
              buildPersonNode(),
              buildBreadcrumbNode([
                { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
                { name: 'About Us', url: canonicalUrl },
              ]),
            ],
          }
        : {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'WebPage',
                name: m.h1,
                description: m.description,
                url: canonicalUrl,
              },
              buildBreadcrumbNode([
                { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
                { name: m.h1, url: canonicalUrl },
              ]),
            ],
          },
    };
  }

  // 10. True 404 (noindex, no canonical, no og:url, AdSense stripped)
  return {
    isKnownRoute: false,
    isIndexable: false,
    allowAds: false,
    canonicalUrl: null,
    title: 'Page Not Found (404) | rajvarshith.com',
    description:
      'The requested page could not be found on rajvarshith.com. Browse our PDF, Image, Audio, Video, and Calculator studios or Technical Guides.',
    h1: '404 — Page Not Found',
    mainHtml: `<article class="seo-card"><h2>We Couldn&rsquo;t Find That Page</h2><p>The URL you requested does not match an active workstation, tool, guide, or documentation page on rajvarshith.com. Use one of the links below to navigate to an active section:</p><ul style="padding-left:1.25rem;"><li><a href="/" style="color:#f97316;font-weight:700;">Home Dashboard</a></li><li><a href="/pdf" style="color:#f97316;">PDF &amp; Office Studio</a></li><li><a href="/image" style="color:#f97316;">Image Studio</a></li><li><a href="/audio" style="color:#f97316;">Audio Studio</a> &amp; <a href="/video" style="color:#f97316;">Video Studio</a></li><li><a href="/calc" style="color:#f97316;">Calculator Studio</a></li><li><a href="/guides" style="color:#f97316;">Technical Guides &amp; Documentation</a></li><li><a href="/about" style="color:#f97316;">About rajvarshith.com</a></li></ul></article>`,
    jsonLd: null,
  };
}

/**
 * Computes single-pass canonical 301 redirect URL (or null if already canonical)
 */
function computeCanonicalRedirect(requestUrl) {
  const url = new URL(requestUrl);
  const originalHref = url.toString();

  const isProdHost = url.hostname === 'www.rajvarshith.com' || url.hostname === 'rajvarshith.com';
  if (isProdHost) {
    url.hostname = 'rajvarshith.com';
    url.protocol = 'https:';
  }

  const lowerRawPath = url.pathname.toLowerCase();
  const isIndexHtml = lowerRawPath === '/index.html';
  const isStaticAsset =
    !isIndexHtml && (lowerRawPath.startsWith('/assets/') || /\.[a-z0-9]+$/i.test(url.pathname));

  if (isIndexHtml) {
    url.pathname = '/';
  } else if (!isStaticAsset) {
    let targetPath = url.pathname;

    if (targetPath.length > 1 && targetPath.endsWith('/')) {
      targetPath = targetPath.replace(/\/+$/, '') || '/';
    }

    targetPath = targetPath.toLowerCase();

    if (EXACT_ROUTE_ALIASES[targetPath]) {
      targetPath = EXACT_ROUTE_ALIASES[targetPath];
    } else {
      for (const [prefix, replacement] of PREFIX_ROUTE_ALIASES) {
        if (targetPath.startsWith(prefix)) {
          targetPath = replacement + targetPath.slice(prefix.length);
          break;
        }
      }
      if (EXACT_ROUTE_ALIASES[targetPath]) {
        targetPath = EXACT_ROUTE_ALIASES[targetPath];
      }
    }

    url.pathname = targetPath;
  }

  const nextHref = url.toString();
  return nextHref !== originalHref ? nextHref : null;
}

function buildGone410Response(method) {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Page Permanently Removed (410) | rajvarshith.com</title>
  <meta name="robots" content="noindex, follow" />
  <meta name="description" content="This legacy page has been permanently removed from rajvarshith.com. Browse active engineering guides and browser-local document, image, and calculator tools." />
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #334155; }
    main { max-width: 720px; margin: 4rem auto; padding: 2rem; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 1rem; }
    h1 { margin-top: 0; color: #0f172a; font-size: 1.5rem; }
    a { color: #ea580c; font-weight: 600; text-decoration: none; }
    a:hover { text-decoration: underline; }
    ul { padding-left: 1.25rem; line-height: 1.8; }
  </style>
</head>
<body>
  <main>
    <h1>410 &mdash; Page Permanently Removed</h1>
    <p>This legacy URL has been permanently retired and is no longer available on rajvarshith.com.</p>
    <p>Explore our active technical documentation and utilities:</p>
    <ul>
      <li><a href="/">Home Dashboard</a></li>
      <li><a href="/guides">Technical Guides &amp; Documentation</a></li>
      <li><a href="/pdf">PDF &amp; Office Studio</a></li>
      <li><a href="/image">Image Studio</a></li>
      <li><a href="/calc">Calculator Studio</a></li>
      <li><a href="/about">About rajvarshith.com</a></li>
    </ul>
  </main>
</body>
</html>`;

  return new Response(method === 'HEAD' ? null : html, {
    status: 410,
    statusText: 'Gone',
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex, follow',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Proxy /api/* calls to backend (Render container running FFmpeg & QPDF)
    if (url.pathname.startsWith('/api/')) {
      const backendBase = (env.BACKEND_URL || 'https://audio-editor-pufy.onrender.com').replace(/\/$/, '');
      const backendUrl = new URL(url.pathname + url.search, backendBase);

      const headers = new Headers(request.headers);
      headers.delete('host');

      try {
        return await fetch(backendUrl.toString(), {
          method: request.method,
          headers,
          body: request.method !== 'GET' && request.method !== 'HEAD' ? request.body : undefined,
          redirect: 'follow',
        });
      } catch (err) {
        const isTimeout = err && (err.name === 'AbortError' || /timeout/i.test(err.message || ''));
        return new Response(
          JSON.stringify({
            error: isTimeout
              ? 'Backend processing timed out. Try a smaller file or shorter clip (under 95 MB).'
              : 'Backend processing service is temporarily unavailable or waking up. Please retry in a few seconds.',
          }),
          {
            status: isTimeout ? 504 : 502,
            headers: {
              'content-type': 'application/json; charset=utf-8',
              'cache-control': 'no-store',
            },
          }
        );
      }
    }

    // 1b. Hard-retire permanently removed legacy routes with HTTP 410 Gone (both /pdf/unlock and /pdf/unlock/)
    if (request.method === 'GET' || request.method === 'HEAD') {
      const normalizedPath = url.pathname.replace(/\/+$/, '').toLowerCase() || '/';
      if (RETIRED_GONE_PATHS.has(normalizedPath)) {
        return buildGone410Response(request.method);
      }
    }

    // 2. Single-pass canonical 301 redirect (GET/HEAD only)
    if (request.method === 'GET' || request.method === 'HEAD') {
      const redirectTarget = computeCanonicalRedirect(request.url);
      if (redirectTarget) {
        return Response.redirect(redirectTarget, 301);
      }
    }

    // 3. Fetch static frontend asset / explicit SPA shell fallback for non-file routes
    const lowerPath = url.pathname.toLowerCase();
    const isStaticAssetPath =
      lowerPath.startsWith('/assets/') ||
      (lowerPath !== '/index.html' && /\.[a-z0-9]+$/i.test(url.pathname));

    let assetResponse = await env.ASSETS.fetch(request);

    if (
      !isStaticAssetPath &&
      assetResponse.status === 404 &&
      (request.method === 'GET' || request.method === 'HEAD')
    ) {
      const shellUrl = new URL('/', request.url);
      assetResponse = await env.ASSETS.fetch(
        new Request(shellUrl.toString(), {
          method: request.method,
          headers: { accept: 'text/html,application/xhtml+xml,*/*;q=0.8' },
        })
      );
    }

    const contentType = assetResponse.headers.get('content-type') || '';
    if (assetResponse.status !== 200 || !contentType.includes('text/html')) {
      return assetResponse;
    }

    // 4. Inject route-specific SEO metadata, JSON-LD, full SSR content, and AdSense/robots guardrails
    const seo = resolveRouteSeo(url.pathname);
    // Keep <meta name="google-adsense-account"> on all indexable pages for site ownership verification,
    // while stripping adsbygoogle.js whenever allowAds is false (and stripping both on 404/noindex routes).
    const keepAdsenseAccountMeta = Boolean(seo.isKnownRoute && seo.isIndexable);
    let hasAdsenseAccountMeta = false;

    const rewritten = new HTMLRewriter()
      .on('title', {
        element(el) {
          el.setInnerContent(seo.title);
        },
      })
      .on('link[rel="canonical"]', {
        element(el) {
          if (seo.isKnownRoute && seo.isIndexable && seo.canonicalUrl) {
            el.setAttribute('href', seo.canonicalUrl);
          } else {
            el.remove();
          }
        },
      })
      .on('meta[name="description"]', {
        element(el) {
          el.setAttribute('content', seo.description);
        },
      })
      .on('meta[property="og:url"]', {
        element(el) {
          if (seo.isKnownRoute && seo.isIndexable && seo.canonicalUrl) {
            el.setAttribute('content', seo.canonicalUrl);
          } else {
            el.remove();
          }
        },
      })
      .on('meta[property="og:title"]', {
        element(el) {
          el.setAttribute('content', seo.title);
        },
      })
      .on('meta[property="og:description"]', {
        element(el) {
          el.setAttribute('content', seo.description);
        },
      })
      .on('meta[property="og:image"]', {
        element(el) {
          el.setAttribute('content', CANONICAL_IMAGE);
        },
      })
      .on('meta[name="twitter:title"]', {
        element(el) {
          el.setAttribute('content', seo.title);
        },
      })
      .on('meta[name="twitter:description"]', {
        element(el) {
          el.setAttribute('content', seo.description);
        },
      })
      .on('meta[name="twitter:image"]', {
        element(el) {
          el.setAttribute('content', CANONICAL_IMAGE);
        },
      })
      .on('meta[name="robots"]', {
        element(el) {
          el.remove();
        },
      })
      .on('script[src*="googlesyndication.com"]', {
        element(el) {
          if (!seo.allowAds) {
            el.remove();
          }
        },
      })
      .on('meta[name="google-adsense-account"]', {
        element(el) {
          if (!keepAdsenseAccountMeta) {
            el.remove();
          } else {
            hasAdsenseAccountMeta = true;
            el.setAttribute('content', ADSENSE_ACCOUNT);
          }
        },
      })
      .on('h1.seo-heading', {
        element(el) {
          el.setInnerContent(seo.h1);
        },
      })
      .on('p#seo-subtitle', {
        element(el) {
          el.setInnerContent(seo.description);
        },
      })
      .on('main#seo-main', {
        element(el) {
          if (seo.mainHtml) {
            el.setInnerContent(seo.mainHtml, { html: true });
          }
        },
      })
      .on('footer#seo-footer nav', {
        element(el) {
          el.setInnerContent(
            `<a href="/guides" style="color:#f97316;text-decoration:none;">Guides</a>` +
              `<a href="/about" style="color:#f97316;text-decoration:none;">About Us</a>` +
              `<a href="/contact" style="color:#f97316;text-decoration:none;">Contact</a>` +
              `<a href="/privacy-policy" style="color:#f97316;text-decoration:none;">Privacy Policy</a>` +
              `<a href="/terms" style="color:#f97316;text-decoration:none;">Terms of Service</a>` +
              `<a href="/security" style="color:#f97316;text-decoration:none;">Security</a>` +
              `<a href="/disclaimer" style="color:#f97316;text-decoration:none;">Disclaimer</a>` +
              `<a href="mailto:rajvarshithreddy@gmail.com" style="color:#f97316;text-decoration:none;">rajvarshithreddy@gmail.com</a>`,
            { html: true }
          );
        },
      })
      .on('head', {
        element(el) {
          el.onEndTag((endTag) => {
            let extra = '';
            if (keepAdsenseAccountMeta && !hasAdsenseAccountMeta) {
              extra += `<meta name="google-adsense-account" content="${ADSENSE_ACCOUNT}" />`;
            }
            if (!seo.isKnownRoute || !seo.isIndexable) {
              extra += '<meta name="robots" content="noindex, follow" />';
            } else {
              extra += '<meta name="robots" content="index, follow" />';
            }
            if (seo.jsonLd) {
              extra += `<script type="application/ld+json">${safeJsonLd(seo.jsonLd)}</script>`;
            }
            if (extra) {
              endTag.before(extra, { html: true });
            }
          });
        },
      })
      .transform(assetResponse);

    const finalHeaders = new Headers(rewritten.headers);
    finalHeaders.set('X-Content-Type-Options', 'nosniff');
    finalHeaders.set('Referrer-Policy', 'strict-origin-when-cross-origin');

    if (seo.isKnownRoute && seo.isIndexable && seo.canonicalUrl) {
      finalHeaders.set('Link', `<${seo.canonicalUrl}>; rel="canonical"`);
    } else {
      finalHeaders.delete('Link');
    }

    if (!seo.isKnownRoute || !seo.isIndexable) {
      finalHeaders.set('X-Robots-Tag', 'noindex, follow');
    } else {
      finalHeaders.delete('X-Robots-Tag');
    }

    return new Response(rewritten.body, {
      status: seo.isKnownRoute ? rewritten.status : 404,
      statusText: seo.isKnownRoute ? rewritten.statusText : 'Not Found',
      headers: finalHeaders,
    });
  },
};
