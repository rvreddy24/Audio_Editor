/**
 * Cloudflare Worker for SoundCraft Studio (rajvarshith.com)
 * 1. Enforces canonical URL rules (301 redirect www -> apex, strip trailing slashes, redirect aliases).
 * 2. Injects route-specific <link rel="canonical">, <title>, <meta description>, and H1 via HTMLRewriter.
 * 3. Serves static assets from Cloudflare's edge and proxies /api/* to the Render backend.
 */

const CANONICAL_ORIGIN = 'https://rajvarshith.com';

const ROUTE_ALIASES = {
  '/home': '/',
  '/pdf-tools': '/pdf',
  '/pdf/home': '/pdf',
  '/image-studio': '/image',
  '/audio/trim': '/audio',
  '/audio-studio': '/audio',
  '/audio-editor': '/audio',
  '/video-studio': '/video',
  '/video-editor': '/video',
  '/media-studio': '/media',
  '/calculator': '/calc',
  '/calculators': '/calc',
  '/calc/home': '/calc',
};

const VALID_PDF_TOOLS = new Set([
  'merge', 'split', 'compress', 'pdf-to-word', 'word-to-pdf', 'edit-pdf',
  'pdf-to-jpg', 'jpg-to-pdf', 'sign', 'watermark', 'rotate', 'html-to-pdf',
  'unlock', 'protect', 'organize', 'pdf-to-pdfa', 'repair-pdf', 'page-numbers',
  'scan-pdf', 'ocr-pdf', 'compare', 'redact', 'crop', 'pdf-to-excel',
  'pdf-to-markdown', 'excel-to-pdf', 'pdf-to-excel-xlsx', 'pptx-to-pdf',
  'pdf-to-pptx', 'compress-image', 'resize-image', 'convert-image', 'watermark-image',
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

function formatSlug(slug) {
  return slug
    .split('-')
    .map((w) => (w.length <= 3 && ['pdf', 'jpg', 'png', 'kb', 'dpi', 'ocr', 'bmi', 'bmr', 'gif'].includes(w)
      ? w.toUpperCase()
      : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

function resolveRouteSeo(pathname) {
  const clean = pathname === '/' ? '/' : pathname.toLowerCase();
  const segments = clean.split('/').filter(Boolean);
  const root = segments[0] || '';
  const sub = segments[1] || '';

  if (segments.length === 0) {
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}/`,
      title: 'rajvarshith.com | Online PDF, Audio & Calculator Studio',
      description: 'All-in-one web workstation for PDF manipulation, pro audio and video editing, image optimization, and comprehensive scientific, financial, and everyday calculators. Free, private, and fast.',
      h1: 'Everything You Need to Edit, Convert & Compute',
    };
  }

  if (root === 'pdf' && (!sub || (segments.length === 2 && VALID_PDF_TOOLS.has(sub)))) {
    const label = sub ? formatSlug(sub) : null;
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}${clean}`,
      title: label
        ? `${label} — Free Online PDF Tool | rajvarshith.com`
        : 'PDF & Office Studio — 33 Free Client-Side PDF Tools | rajvarshith.com',
      description: label
        ? `Use ${label} online for free directly inside your browser with complete client-side privacy and zero uploads.`
        : 'Merge, split, compress, OCR, sign, protect, and convert PDF, Word, Excel, and PowerPoint files privately inside your browser.',
      h1: label ? `${label} — Online PDF Workstation` : 'PDF & Office Workstation — 33 Free Tools',
    };
  }

  if (root === 'image' && (!sub || (segments.length === 2 && VALID_IMAGE_TOOLS.has(sub)))) {
    const label = sub ? formatSlug(sub) : null;
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}${clean}`,
      title: label
        ? `${label} — Free Online Image Tool | rajvarshith.com`
        : 'Image Studio — 22 Free Client-Side Photo & Passport Tools | rajvarshith.com',
      description: label
        ? `Free online ${label} tool executing 100% locally in your browser canvas with instant previews.`
        : 'Compress images to exact KB limits, create biometric passport photos, merge photo & signature, remove backgrounds, and crop cleanly in your browser.',
      h1: label ? `${label} — Client-Side Image Studio` : 'Image Studio & Document Preparation — 22 Tools',
    };
  }

  if (root === 'audio' && (!sub || (segments.length === 2 && VALID_AUDIO_TABS.has(sub)))) {
    const label = sub ? formatSlug(sub) : null;
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}${clean}`,
      title: label
        ? `Audio ${label} — Studio Audio Suite | rajvarshith.com`
        : 'Audio Editor — Free Waveform Trimmer & 320 kbps Converter | rajvarshith.com',
      description: 'Cut audio waveforms with millisecond accuracy, convert MP3/WAV/FLAC/AAC up to 320 kbps, apply EQ effects, merge tracks, and extract audio from video.',
      h1: label ? `Audio ${label} — Pro Audio Workstation` : 'Pro Audio Editor & 320 kbps Format Converter',
    };
  }

  if (root === 'video' && segments.length === 1) {
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}/video`,
      title: 'Video Studio — Free Online Video Trimmer & 9:16 Shorts Cropper | rajvarshith.com',
      description: 'Trim video clips, reframe widescreen footage into 9:16 vertical Shorts and Reels, convert to GIF, compress, and capture HD frames.',
      h1: 'Video Studio — Trimmer, 9:16 Shorts Reframer & GIF Converter',
    };
  }

  if (root === 'media' && segments.length === 1) {
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}/media`,
      title: 'Audio & Video Media Studio | rajvarshith.com',
      description: 'Unified browser multimedia workstation for precision waveform audio cutting, 320 kbps format conversion, video trimming, and 9:16 Shorts reframing.',
      h1: 'Audio & Video Media Production Suite',
    };
  }

  if (root === 'calc' && (!sub || (segments.length === 2 && VALID_CALC_TOOLS.has(sub)))) {
    const label = sub ? formatSlug(sub) : null;
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}${clean}`,
      title: label
        ? `${label} Calculator — Free Online Calculator | rajvarshith.com`
        : 'Calculator Studio — Financial, Health & Scientific Calculators | rajvarshith.com',
      description: label
        ? `Accurate online ${label} calculator built with validated actuarial and mathematical formulas.`
        : '22 precision calculators for mortgages, loan EMIs, compound interest, BMI, calories, fractions, statistics, unit conversions, and dual-line scientific math.',
      h1: label ? `${label} Calculator` : 'Financial, Health & Scientific Calculator Studio',
    };
  }

  // Unknown paths fall back to Home in SPA router; point canonical to "/" & mark noindex
  return {
    isKnownRoute: false,
    canonicalUrl: `${CANONICAL_ORIGIN}/`,
    title: 'rajvarshith.com | Online PDF, Audio & Calculator Studio',
    description: 'All-in-one web workstation for PDF manipulation, pro audio and video editing, image optimization, and comprehensive calculators.',
    h1: 'Everything You Need to Edit, Convert & Compute',
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Route /api/* calls to backend (Render container running FFmpeg & QPDF)
    if (url.pathname.startsWith('/api/')) {
      const backendBase = (env.BACKEND_URL || 'https://audio-editor-pufy.onrender.com').replace(/\/$/, '');
      const backendUrl = new URL(url.pathname + url.search, backendBase);

      const headers = new Headers(request.headers);
      headers.set('host', backendUrl.host);

      return fetch(backendUrl.toString(), {
        method: request.method,
        headers,
        body: request.method !== 'GET' && request.method !== 'HEAD' ? request.body : undefined,
        redirect: 'follow',
      });
    }

    // 1. Canonical protocol, host, /index.html, trailing-slash, and route-alias 301 redirects (GET/HEAD only)
    if (request.method === 'GET' || request.method === 'HEAD') {
      const isIndexHtml = url.pathname.toLowerCase() === '/index.html';
      const isStaticAsset = !isIndexHtml && (url.pathname.startsWith('/assets/') || /\.[a-zA-Z0-9]+$/.test(url.pathname));

      if (url.hostname === 'www.rajvarshith.com' || (url.hostname === 'rajvarshith.com' && url.protocol === 'http:')) {
        const redirectUrl = new URL(request.url);
        redirectUrl.hostname = 'rajvarshith.com';
        redirectUrl.protocol = 'https:';
        if (isIndexHtml) redirectUrl.pathname = '/';
        return Response.redirect(redirectUrl.toString(), 301);
      }

      if (isIndexHtml) {
        const redirectUrl = new URL(request.url);
        redirectUrl.pathname = '/';
        return Response.redirect(redirectUrl.toString(), 301);
      }

      if (!isStaticAsset) {
        let targetPath = url.pathname;
        let shouldRedirect = false;

        // Strip trailing slash on non-root page paths (e.g. /pdf/ -> /pdf)
        if (targetPath.length > 1 && targetPath.endsWith('/')) {
          targetPath = targetPath.replace(/\/+$/, '');
          shouldRedirect = true;
        }

        const lowerPath = targetPath.toLowerCase();
        if (ROUTE_ALIASES[lowerPath]) {
          targetPath = ROUTE_ALIASES[lowerPath];
          shouldRedirect = true;
        }

        if (shouldRedirect) {
          const redirectUrl = new URL(request.url);
          redirectUrl.pathname = targetPath;
          return Response.redirect(redirectUrl.toString(), 301);
        }
      }
    }

    // 2. Fetch static frontend asset / SPA fallback shell
    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get('content-type') || '';

    if (assetResponse.status !== 200 || !contentType.includes('text/html')) {
      return assetResponse;
    }

    // 3. Inject route-specific canonical URL, title, description & H1 into HTML response
    const seo = resolveRouteSeo(url.pathname);

    const rewritten = new HTMLRewriter()
      .on('title', {
        element(el) {
          el.setInnerContent(seo.title);
        },
      })
      .on('link[rel="canonical"]', {
        element(el) {
          el.setAttribute('href', seo.canonicalUrl);
        },
      })
      .on('meta[name="description"]', {
        element(el) {
          el.setAttribute('content', seo.description);
        },
      })
      .on('meta[property="og:url"]', {
        element(el) {
          el.setAttribute('content', seo.canonicalUrl);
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
      .on('h1.seo-heading', {
        element(el) {
          el.setInnerContent(seo.h1);
        },
      })
      .on('head', {
        element(el) {
          if (!seo.isKnownRoute) {
            el.append('<meta name="robots" content="noindex, follow" />', { html: true });
          }
        },
      })
      .transform(assetResponse);

    const finalHeaders = new Headers(rewritten.headers);
    finalHeaders.set('Link', `<${seo.canonicalUrl}>; rel="canonical"`);

    return new Response(rewritten.body, {
      status: rewritten.status,
      statusText: rewritten.statusText,
      headers: finalHeaders,
    });
  },
};
