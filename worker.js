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
  '/guide': '/guides',
  '/about-us': '/about',
  '/contact-us': '/contact',
  '/privacy': '/privacy-policy',
  '/terms-of-service': '/terms',
};

const VALID_GUIDE_META = {
  'target-kb-exam-photos': {
    title: 'How Biometric Passport Photos & Target KB Compression Work (20KB, 50KB & 300 DPI)',
    summary: 'Learn why exam portals, passport renewals, and visa forms enforce strict 20KB/50KB limits and 300 DPI rules, and how binary-search canvas compression maintains clarity.',
    studioUrl: '/image',
    studioName: 'Image Studio',
  },
  'pdf-compression-and-aes-security': {
    title: 'Lossless PDF Compression, Cross-Reference Repair & 256-Bit AES Encryption',
    summary: 'Discover how Flate object streams shrink large PDFs without blurring vector fonts, how xref repair restores damaged files, and how OCR vs digital conversion works.',
    studioUrl: '/pdf',
    studioName: 'PDF & Office Studio',
  },
  'audio-bitrates-and-waveform-editing': {
    title: 'Audio Bitrates, Waveform Trimming & Loudness Normalization (320 kbps MP3 vs WAV vs FLAC)',
    summary: 'Compare 320 kbps MP3, uncompressed WAV PCM, FLAC, AAC, and OPUS formats, learn 44.1 kHz vs 48 kHz video audio rules, and prevent digital clipping with soft limiting.',
    studioUrl: '/audio',
    studioName: 'Audio Studio',
  },
  'mortgage-amortization-and-compound-interest': {
    title: 'Mortgage Amortization Schedules, Loan EMIs & Compound Interest Math Explained',
    summary: 'Understand the fixed-rate French amortization equation, trade-in sales tax credits on auto loans, Annuity Due compounding frequencies, and the 4% retirement rule.',
    studioUrl: '/calc',
    studioName: 'Calculator Studio',
  },
  'client-side-wasm-privacy-architecture': {
    title: 'How Zero-Upload Browser Processing Protects Confidential Documents',
    summary: 'Explore how HTML5 Canvas, WebAssembly (Wasm), and Web Audio API process PDFs, identity photos, and studio tracks locally without server storage.',
    studioUrl: '/pdf',
    studioName: 'Privacy-First Tools',
  },
  'vertical-video-9-16-shorts-guide': {
    title: 'How to Reframe Landscape Video for 9:16 Vertical Shorts & Reels Without Stretching',
    summary: 'Compare crop-to-fill panning, Gaussian-blurred duplicate backdrops, and letterbox padding alongside even-dimension H.264 compatibility.',
    studioUrl: '/video',
    studioName: 'Video Studio',
  },
};

const LEGAL_PAGE_META = {
  about: {
    title: 'About Us | rajvarshith.com',
    h1: 'About rajvarshith.com: Ethical Client-Side Web Engineering',
    description: 'Learn about independent engineer Raj Varshith Reddy Malgireddy and the privacy-first mission powering rajvarshith.com.',
    body: `<article class="seo-card"><h2>Independent, Free &amp; Privacy-First Productivity Platform</h2><p><strong>rajvarshith.com</strong> is developed and maintained by independent software engineer <strong>Raj Varshith Reddy Malgireddy</strong>. Our mission is to provide 70+ studio-grade utilities across PDF manipulation, biometric image preparation, audio/video production, and financial &amp; scientific calculations without paywalls, mandatory accounts, or permanent server storage.</p><p>Core document and graphic workflows execute strictly inside your browser sandbox using WebAssembly, HTML5 Canvas, and Web Audio APIs. Contact inquiries are welcomed anytime at <a href="mailto:rajvarshithreddy@gmail.com" style="color:#f97316;">rajvarshithreddy@gmail.com</a>.</p></article>`,
  },
  contact: {
    title: 'Contact Engineering Support | rajvarshith.com',
    h1: 'Contact Us & Engineering Support',
    description: 'Reach Raj Varshith for feedback, bug reports, accessibility notes, or business inquiries at rajvarshithreddy@gmail.com.',
    body: `<article class="seo-card"><h2>Get in Touch</h2><p>We welcome community feedback, new utility requests, and bug reports. Our official engineering and business support address is <a href="mailto:rajvarshithreddy@gmail.com" style="color:#f97316;">rajvarshithreddy@gmail.com</a>. We aim to respond to all inquiries within 24 to 48 business hours.</p></article>`,
  },
  'privacy-policy': {
    title: 'Privacy Policy | rajvarshith.com',
    h1: 'Privacy Policy | rajvarshith.com',
    description: 'Official Privacy Policy covering local browser execution, ephemeral media handling, Google AdSense cookies, and user privacy rights.',
    body: `<article class="seo-card"><h2>1. Local Browser Processing &amp; Ephemeral Transfers</h2><p>Core PDF, Image, and Calculator suites execute locally inside your browser memory using HTML5 Canvas, JavaScript, and WebAssembly APIs. Ephemeral FFmpeg/QPDF tasks transmit strictly over encrypted HTTPS connections and are automatically purged after completion.</p><h2>2. Google AdSense, Third-Party Vendors &amp; Cookies</h2><p>Third-party vendors, including Google, use cookies, web beacons, or similar technologies to serve ads based on user visits to this website or other websites on the internet. Learn <a href="https://policies.google.com/technologies/partner-sites" style="color:#f97316;">how Google uses information from sites or apps that use our services</a>. Users may opt out of personalized advertising via <a href="https://myadcenter.google.com/" style="color:#f97316;">Google My Ad Center</a>, <a href="https://www.aboutads.info/choices/" style="color:#f97316;">aboutads.info</a>, or the <a href="https://optout.networkadvertising.org/" style="color:#f97316;">Network Advertising Initiative</a>.</p><h2>3. Regional Rights &amp; Contact</h2><p>Visitors in the EEA, UK, Switzerland, and California may manage consent preferences via our consent prompt or browser settings. For privacy inquiries, email <a href="mailto:rajvarshithreddy@gmail.com" style="color:#f97316;">rajvarshithreddy@gmail.com</a>.</p></article>`,
  },
  terms: {
    title: 'Terms of Service | rajvarshith.com',
    h1: 'Terms of Service | rajvarshith.com',
    description: 'Terms of Service governing permitted usage, ownership of processed files, and calculation disclaimers on rajvarshith.com.',
    body: `<article class="seo-card"><h2>Terms &amp; Usage Guidelines</h2><p>All tools on rajvarshith.com are provided free for personal, educational, and commercial workflows. Users retain 100% copyright and ownership over all processed files. Outputs and financial/health calculators are provided on an &quot;as is&quot; basis. Always verify critical figures independently with qualified professionals.</p></article>`,
  },
  security: {
    title: 'Security & Data Protection | rajvarshith.com',
    h1: 'Security & Data Protection Architecture',
    description: 'Learn how browser sandboxing, AES-256 PDF encryption, and Cloudflare TLS 1.3 transport protect data on rajvarshith.com.',
    body: `<article class="seo-card"><h2>Defense-in-Depth Browser Security</h2><p>Files opened in client-side PDF and Image tools never leave volatile browser tab RAM and are wiped upon closing the tab. PDF password protection uses 256-bit AES encryption, and all network routes enforce TLS 1.3 HTTPS. Report vulnerabilities to <a href="mailto:rajvarshithreddy@gmail.com" style="color:#f97316;">rajvarshithreddy@gmail.com</a>.</p></article>`,
  },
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
    const desc = label
      ? `Use ${label} online for free with local browser processing or ephemeral encrypted HTTPS execution and zero file retention.`
      : 'Merge, split, compress, OCR, sign, protect, and convert PDF, Word, Excel, and PowerPoint files with privacy-first execution.';
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}${clean}`,
      title: label
        ? `${label} | Free Online PDF Tool | rajvarshith.com`
        : 'PDF & Office Studio (33 Free Online PDF Tools) | rajvarshith.com',
      description: desc,
      h1: label ? `${label}: Online PDF Workstation` : 'PDF & Office Workstation (33 Free Tools)',
      mainHtml: `<article class="seo-card"><h2>${label || 'Complete Privacy-First PDF &amp; Office Suite'}</h2><p>${desc}</p><p>Core PDF utilities utilize local object-stream compression, Tesseract OCR recognition, digital signature stamping, and page editing directly in your browser. Specialized server operations (such as QPDF 256-bit AES encryption or Office rendering) transmit strictly over encrypted HTTPS and purge automatically on completion.</p><p>Explore our technical guide: <a href="/guides/pdf-compression-and-aes-security" style="color:#f97316;">Lossless PDF Compression &amp; AES-256 Encryption Explained</a>.</p></article>`,
    };
  }

  if (root === 'image' && (!sub || (segments.length === 2 && VALID_IMAGE_TOOLS.has(sub)))) {
    const label = sub ? formatSlug(sub) : null;
    const desc = label
      ? `Free online ${label} tool executing 100% locally in your browser canvas with instant previews.`
      : 'Compress images to exact KB limits, create biometric passport photos, merge photo & signature, remove backgrounds, and crop cleanly in your browser.';
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}${clean}`,
      title: label
        ? `${label} | Free Online Image Tool | rajvarshith.com`
        : 'Image Studio (22 Free Client-Side Photo & Passport Tools) | rajvarshith.com',
      description: desc,
      h1: label ? `${label}: Client-Side Image Studio` : 'Image Studio & Document Preparation (22 Tools)',
      mainHtml: `<article class="seo-card"><h2>${label || 'Biometric Passport Photos &amp; Target KB Image Studio'}</h2><p>${desc}</p><p>Powered by HTML5 Canvas acceleration, Image Studio performs iterative binary-search compression to hit strict 20KB, 50KB, and 100KB recruitment portal caps, formats 300 DPI India/US/UK/EU passport photos with Name &amp; Date of Photo banners, removes backgrounds with color de-fringing, redacts private text, and strips GPS EXIF metadata.</p><p>Read our detailed walkthrough: <a href="/guides/target-kb-exam-photos" style="color:#f97316;">How Biometric Passport Photos &amp; Target KB Limits Work</a>.</p></article>`,
    };
  }

  if (root === 'audio' && (!sub || (segments.length === 2 && VALID_AUDIO_TABS.has(sub)))) {
    const label = sub ? formatSlug(sub) : null;
    const desc = 'Cut audio waveforms with millisecond accuracy, convert MP3/WAV/FLAC/AAC up to 320 kbps, apply EQ effects, merge tracks, and extract audio from video.';
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}${clean}`,
      title: label
        ? `Audio ${label} | Studio Audio Suite | rajvarshith.com`
        : 'Audio Editor | Free Waveform Trimmer & 320 kbps Converter | rajvarshith.com',
      description: desc,
      h1: label ? `Audio ${label}: Pro Audio Workstation` : 'Pro Audio Editor & 320 kbps Format Converter',
      mainHtml: `<article class="seo-card"><h2>${label ? `Audio ${label}` : 'Waveform Editor, 320 kbps Converter &amp; Audio Effects'}</h2><p>${desc}</p><p>Visualize peaks up to 5× zoom with the Web Audio API, splice middle sections cleanly, encode studio 320 kbps MP3 or uncompressed WAV PCM at 44.1 kHz / 48 kHz / 96 kHz, normalize loudness to -14 LUFS, and apply brickwall soft limiting to prevent clipping.</p><p>Related tutorial: <a href="/guides/audio-bitrates-and-waveform-editing" style="color:#f97316;">MP3 320 kbps vs WAV vs FLAC Explained</a>.</p></article>`,
    };
  }

  if (root === 'video' && segments.length === 1) {
    const desc = 'Trim video clips, reframe widescreen footage into 9:16 vertical Shorts and Reels, convert to GIF, compress, and capture HD frames.';
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}/video`,
      title: 'Video Studio | Free Online Video Trimmer & 9:16 Shorts Cropper | rajvarshith.com',
      description: desc,
      h1: 'Video Studio: Trimmer, 9:16 Shorts Reframer & GIF Converter',
      mainHtml: `<article class="seo-card"><h2>Online Video Trimmer, 9:16 Shorts Cropper &amp; Frame Snapshots</h2><p>${desc}</p><p>Step frame-by-frame (-0.1s / +0.1s), reframe horizontal clips into 9:16 vertical video using horizontal pan, blurred Gaussian backdrops, or letterboxing with even-pixel H.264 alignment, and export crisp MP4, WebM VP9, or animated GIF clips.</p><p>Related guide: <a href="/guides/vertical-video-9-16-shorts-guide" style="color:#f97316;">Framing Landscape Footage for 9:16 Vertical Shorts</a>.</p></article>`,
    };
  }

  if (root === 'media' && segments.length === 1) {
    const desc = 'Unified browser multimedia workstation for precision waveform audio cutting, 320 kbps format conversion, video trimming, and 9:16 Shorts reframing.';
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}/media`,
      title: 'Audio & Video Media Studio | rajvarshith.com',
      description: desc,
      h1: 'Audio & Video Media Production Suite',
      mainHtml: `<article class="seo-card"><h2>Audio &amp; Video Production Suite</h2><p>${desc}</p><p>Switch effortlessly between our <a href="/video" style="color:#f97316;">Video Studio</a> and <a href="/audio" style="color:#f97316;">Audio Editor</a> to extract soundtracks, trim clips, apply studio EQ, or export 320 kbps audio.</p></article>`,
    };
  }

  if (root === 'calc' && (!sub || (segments.length === 2 && VALID_CALC_TOOLS.has(sub)))) {
    const label = sub ? formatSlug(sub) : null;
    const desc = label
      ? `Accurate online ${label} calculator built with validated actuarial and mathematical formulas.`
      : '22 precision calculators for mortgages, loan EMIs, compound interest, BMI, calories, fractions, statistics, unit conversions, and dual-line scientific math.';
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}${clean}`,
      title: label
        ? `${label} Calculator | Free Online Calculator | rajvarshith.com`
        : 'Calculator Studio | Financial, Health & Scientific Calculators | rajvarshith.com',
      description: desc,
      h1: label ? `${label} Calculator` : 'Financial, Health & Scientific Calculator Studio',
      mainHtml: `<article class="seo-card"><h2>${label ? `${label} Calculator` : '22 Precision Calculators Across 5 Categories'}</h2><p>${desc}</p><p>Built strictly from published equations: fixed French mortgage and EMI amortization, dealer trade-in auto loan financing, Annuity Due compound growth, WHO BMI, Mifflin-St Jeor BMR, US Navy body fat percentage, Euclidean GCD fractions, sample variance, cryptographic rejection-sampled RNG, and 33 unit conversions.</p><p>Formula breakdown: <a href="/guides/mortgage-amortization-and-compound-interest" style="color:#f97316;">Mortgage Amortization &amp; Compound Interest Math Explained</a>.</p></article>`,
    };
  }

  if (root === 'guides') {
    if (!sub && segments.length === 1) {
      const links = Object.entries(VALID_GUIDE_META)
        .map(([slug, m]) => `<li><a href="/guides/${slug}" style="color:#f97316;font-weight:700;">${m.title}</a><p style="margin:0.25rem 0 0.75rem;">${m.summary}</p></li>`)
        .join('');
      return {
        isKnownRoute: true,
        canonicalUrl: `${CANONICAL_ORIGIN}/guides`,
        title: 'Technical Guides & Documentation | rajvarshith.com',
        description: 'Step-by-step documentation covering biometric exam photos, lossless PDF compression, 320 kbps audio mastering, and financial formulas.',
        h1: 'Technical Guides, Tutorials & Best Practices',
        mainHtml: `<article class="seo-card"><h2>Documentation Library</h2><ul style="padding-left:1.25rem;">${links}</ul></article>`,
      };
    }
    if (sub && segments.length === 2 && VALID_GUIDE_META[sub]) {
      const g = VALID_GUIDE_META[sub];
      return {
        isKnownRoute: true,
        canonicalUrl: `${CANONICAL_ORIGIN}/guides/${sub}`,
        title: `${g.title} | rajvarshith.com`,
        description: g.summary,
        h1: g.title,
        mainHtml: `<article class="seo-card"><h2>Technical Guide</h2><p>${g.summary}</p><p><a href="${g.studioUrl}" style="color:#f97316;">Open ${g.studioName}</a> • <a href="/guides" style="color:#f97316;">Browse All Guides</a></p></article>`,
      };
    }
  }

  if (LEGAL_PAGE_META[root] && segments.length === 1) {
    const m = LEGAL_PAGE_META[root];
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}/${root}`,
      title: m.title,
      description: m.description,
      h1: m.h1,
      mainHtml: m.body,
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
      .on('main#seo-main', {
        element(el) {
          if (seo.mainHtml) {
            el.setInnerContent(seo.mainHtml, { html: true });
          }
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
