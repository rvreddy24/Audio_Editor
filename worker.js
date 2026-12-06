/**
 * Cloudflare Worker for rajvarshith.com (SoundCraft Studio)
 * 1. Enforces single-pass canonical URL 301 redirects (https, apex, /index.html, lowercase, trailing slash, aliases & prefix aliases).
 * 2. Injects route-specific canonical, OG/Twitter tags, title, description, subtitle, H1, and rich semantic HTML via HTMLRewriter.
 * 3. Returns true HTTP 404 (noindex, no canonical, no AdSense script) for unknown routes.
 * 4. Proxies /api/* to the Render FFmpeg/QPDF backend with graceful JSON 502/504 error handling.
 */

const CANONICAL_ORIGIN = 'https://rajvarshith.com';
const CANONICAL_IMAGE = `${CANONICAL_ORIGIN}/rv-banner.png`;

const EXACT_ROUTE_ALIASES = {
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

const PREFIX_ROUTE_ALIASES = [
  ['/pdf-tools/', '/pdf/'],
  ['/image-studio/', '/image/'],
  ['/audio-studio/', '/audio/'],
  ['/audio-editor/', '/audio/'],
  ['/calculator/', '/calc/'],
  ['/calculators/', '/calc/'],
  ['/guide/', '/guides/'],
];

const VALID_GUIDE_META = {
  'target-kb-exam-photos': {
    title: 'How Biometric Passport Photos & Target KB Compression Work (20KB, 50KB & 300 DPI)',
    summary: 'Learn why exam portals, passport renewals, and visa forms enforce strict 20KB/50KB limits and 300 DPI rules, and how binary-search canvas compression preserves clarity.',
    studioUrl: '/image',
    studioName: 'Image Studio',
    body: `<article class="seo-card">
      <h2>Why Exam, Passport &amp; Visa Portals Enforce Strict KB &amp; DPI Caps</h2>
      <p>Government recruitment portals (UPSC, SSC, IBPS, GATE, NEET), passport renewal offices, and Schengen visa systems validate uploaded JPEG and PNG photographs against three separate technical constraints: maximum file size in kilobytes (typically 20KB&ndash;50KB for portraits and 10KB&ndash;20KB for signatures), exact aspect ratio or pixel dimensions, and embedded print density metadata (300 DPI).</p>
      <p>Modern smartphones output 3&ndash;8 MB photos at 4000&times;3000 pixels. Naively lowering JPEG quality to 5% creates blocky compression artifacts around eyes and handwritten strokes, while cropping without binary-search size targeting frequently exceeds portal limits by a few kilobytes.</p>
      <h2>How Binary-Search Target KB Compression Preserves Clarity</h2>
      <ul style="padding-left:1.25rem;">
        <li><strong>Iterative Quality Search:</strong> Runs locally on HTML5 Canvas to locate the highest JPEG quantization factor (typically 0.45&ndash;0.95) that remains strictly below your chosen 20KB, 50KB, or 100KB ceiling.</li>
        <li><strong>Adaptive Downscaling &amp; Sharpening:</strong> When quantization alone cannot fit tight caps, the canvas scales pixel dimensions proportionally and preserves facial edges and ink legibility.</li>
        <li><strong>Lossless KB Increase:</strong> When portals enforce a minimum file size (e.g. at least 50KB), compliant JPEG COM markers or PNG tEXt metadata chunks pad the file with zero visual re-compression loss.</li>
      </ul>
      <h2>300 DPI Print Math &amp; Standard Photo Dimensions</h2>
      <p>DPI (Dots Per Inch) is stored in the JFIF APP0 header (JPEG) or pHYs chunk (PNG). An Indian or UK 35&times;45 mm passport photograph equals exactly 413&times;531 pixels at 300 DPI, while a US 2&times;2 inch passport photograph equals 600&times;600 pixels at 300 DPI. All 22 Image Studio tools run 100% inside your browser without uploading identity photos to any server.</p>
      <p><a href="/image" style="color:#f97316;font-weight:700;">Open Image Studio</a> &bull; <a href="/image/compress-kb" style="color:#f97316;">Target KB Compressor</a> &bull; <a href="/image/passport-photo" style="color:#f97316;">Passport Photo Maker</a> &bull; <a href="/guides" style="color:#f97316;">All Technical Guides</a></p>
    </article>`,
  },
  'pdf-compression-and-aes-security': {
    title: 'Lossless PDF Compression, Cross-Reference Repair & 256-Bit AES Encryption',
    summary: 'Discover how Flate object streams shrink large PDFs without blurring vector fonts, how xref repair restores damaged files, and how OCR and AES-256 encryption work.',
    studioUrl: '/pdf',
    studioName: 'PDF & Office Studio',
    body: `<article class="seo-card">
      <h2>How Lossless PDF Object-Stream Compression Works</h2>
      <p>PDF files combine vector text outlines, embedded font subsets, XML metadata, and raster images. Files exported from scanners or office suites often store uncompressed object dictionaries and redundant metadata streams. Enabling Flate object streams compresses structural dictionaries without rasterizing vector typography, keeping resumes, invoices, and contracts razor-sharp while reducing file size.</p>
      <h2>Cross-Reference (Xref) Table Repair &amp; OCR vs. Digital Extraction</h2>
      <ul style="padding-left:1.25rem;">
        <li><strong>Xref Table Recovery:</strong> Interrupted downloads frequently corrupt the byte-offset cross-reference table at the end of a PDF. Rebuilding the page tree and trailer dictionary in browser memory recovers readable pages.</li>
        <li><strong>Native Digital PDFs:</strong> Contain selectable text coordinates that convert cleanly inside your browser into Word (DOCX), Excel (CSV/XLSX), PowerPoint (PPTX), or Markdown.</li>
        <li><strong>Scanned Image PDFs:</strong> Require local Optical Character Recognition (Tesseract OCR) to convert rasterized bitmap characters into searchable text.</li>
      </ul>
      <h2>256-Bit AES Encryption &amp; Authorized Decryption</h2>
      <p>31 of our 33 PDF tools execute 100% locally in browser memory. For standards-compliant 256-bit AES password encryption (<a href="/pdf/protect" style="color:#f97316;">Protect PDF</a>) and authorized decryption with a known password (<a href="/pdf/unlock" style="color:#f97316;">Unlock PDF</a>), files transmit over encrypted HTTPS to our isolated QPDF worker and are deleted immediately upon download completion.</p>
      <p><a href="/pdf" style="color:#f97316;font-weight:700;">Open PDF &amp; Office Studio</a> &bull; <a href="/pdf/compress" style="color:#f97316;">Compress PDF</a> &bull; <a href="/pdf/protect" style="color:#f97316;">Protect PDF</a> &bull; <a href="/guides" style="color:#f97316;">All Technical Guides</a></p>
    </article>`,
  },
  'audio-bitrates-and-waveform-editing': {
    title: 'Audio Bitrates, Waveform Trimming & Loudness Normalization (320 kbps MP3 vs WAV vs FLAC)',
    summary: 'Compare 320 kbps MP3, uncompressed WAV PCM, FLAC, AAC, and OPUS formats, learn 44.1 kHz vs 48 kHz video audio rules, and prevent digital clipping with soft limiting.',
    studioUrl: '/audio',
    studioName: 'Audio Studio',
    body: `<article class="seo-card">
      <h2>Comparing 320 kbps MP3, WAV PCM, FLAC, AAC &amp; OPUS</h2>
      <p>Choosing an audio codec balances playback compatibility, acoustic fidelity, and file size:</p>
      <ul style="padding-left:1.25rem;">
        <li><strong>MP3 (320 kbps CBR via LAME):</strong> Universal playback compatibility across phones, car stereos, and podcast directories while preserving high-frequency detail.</li>
        <li><strong>WAV (16-bit PCM):</strong> Uncompressed raw waveform samples preferred for video timelines, DAWs, and archival editing with zero perceptual compression loss.</li>
        <li><strong>FLAC (Free Lossless Audio Codec):</strong> Bit-for-bit identical audio to WAV at roughly 45&ndash;60% of the storage footprint.</li>
        <li><strong>AAC / M4A &amp; OPUS:</strong> Modern psychoacoustic codecs delivering transparent quality at lower bitrates (128&ndash;256 kbps) for mobile and streaming workflows.</li>
      </ul>
      <h2>44.1 kHz vs. 48 kHz Sample Rates &amp; Preventing Clipping</h2>
      <p>Music distribution traditionally targets 44.1 kHz (Audio CD standard), whereas film, YouTube, and broadcast video standardize on 48 kHz to prevent frame-sync drift. When boosting quiet recordings above 100% volume, multiplying peaks past 0 dBFS causes harsh digital clipping. Pairing gain increases with a lookahead soft limiter and EBU R128 loudness normalization (-14 LUFS) increases perceived loudness cleanly without distortion.</p>
      <p>Audio waveforms preview locally via the Web Audio API; encoding and DSP filters execute over encrypted HTTPS via FFmpeg (up to 95 MB per file) with temporary files automatically purged within 30 minutes.</p>
      <p><a href="/audio" style="color:#f97316;font-weight:700;">Open Audio Studio</a> &bull; <a href="/audio/convert" style="color:#f97316;">Audio Converter</a> &bull; <a href="/audio/effects" style="color:#f97316;">Audio Effects</a> &bull; <a href="/guides" style="color:#f97316;">All Technical Guides</a></p>
    </article>`,
  },
  'mortgage-amortization-and-compound-interest': {
    title: 'Mortgage Amortization Schedules, Loan EMIs & Compound Interest Math Explained',
    summary: 'Understand the fixed-rate French amortization equation, trade-in sales tax credits on auto loans, Annuity Due compounding frequencies, and the 4% retirement rule.',
    studioUrl: '/calc',
    studioName: 'Calculator Studio',
    body: `<article class="seo-card">
      <h2>Fixed-Rate Mortgage &amp; Loan EMI Amortization Formula</h2>
      <p>Standard fixed-rate mortgages and installment loans use the French annuity formula: <strong>M = P &times; [r(1 + r)^n] / [(1 + r)^n &minus; 1]</strong>, where <em>P</em> is loan principal after down payment, <em>r</em> is the periodic monthly interest rate (annual rate &divide; 12 &divide; 100), and <em>n</em> is the total number of monthly payments. When the interest rate is 0%, monthly payments equal <em>P / n</em>.</p>
      <p>Because monthly interest accrues strictly on the remaining unpaid balance, early payments allocate a higher share toward interest and gradually shift toward principal equity over the amortization schedule.</p>
      <h2>Auto Loan Trade-In Tax Credits &amp; Compound Growth</h2>
      <ul style="padding-left:1.25rem;">
        <li><strong>Auto Trade-In Credit:</strong> In jurisdictions offering trade-in tax credits, sales tax applies to <em>Vehicle Price &minus; Trade-In Value</em>, reducing total financed principal and interest over 60- or 72-month terms.</li>
        <li><strong>Compounding Frequency:</strong> Monthly or daily compounding produces a higher effective annual yield (APY) than annual compounding at the same nominal APR because earned interest itself earns yield sooner.</li>
        <li><strong>Retirement Safe Withdrawal:</strong> Long-term portfolio projections pair recurring contributions with sustainable withdrawal benchmarks such as the 4% rule to estimate retirement longevity.</li>
      </ul>
      <p style="font-size:0.875rem;border-left:3px solid #f97316;padding-left:0.75rem;"><strong>Important Financial Disclaimer:</strong> All financial calculations on rajvarshith.com are educational estimates based on standard mathematical formulas. Actual lender APRs, escrow taxes, insurance, prepayment penalties, and regional regulations vary. Always consult a licensed financial advisor or mortgage professional before making borrowing or investment decisions.</p>
      <p><a href="/calc" style="color:#f97316;font-weight:700;">Open Calculator Studio</a> &bull; <a href="/calc/mortgage" style="color:#f97316;">Mortgage Calculator</a> &bull; <a href="/calc/compound-interest" style="color:#f97316;">Compound Interest</a> &bull; <a href="/guides" style="color:#f97316;">All Technical Guides</a></p>
    </article>`,
  },
  'client-side-wasm-privacy-architecture': {
    title: 'How Browser-First Processing & Ephemeral HTTPS Pipelines Protect Confidential Files',
    summary: 'Explore how HTML5 Canvas, JavaScript, and WebAssembly keep 75+ PDF, Image, and Calculator tools local, and how encrypted HTTPS server processing handles FFmpeg and QPDF.',
    studioUrl: '/pdf',
    studioName: 'Privacy-First Tools',
    body: `<article class="seo-card">
      <h2>Browser-Local Execution vs. Encrypted Ephemeral Server Processing</h2>
      <p>Transparency matters when handling sensitive files. Rather than making blanket claims, rajvarshith.com clearly separates tools that run 100% inside your browser from specialized multimedia and cryptographic utilities that require server-side native binaries:</p>
      <ul style="padding-left:1.25rem;">
        <li><strong>100% Browser-Local (Zero Upload):</strong> 31 of 33 PDF &amp; Office tools (Merge, Split, Compress, Repair, OCR, Sign, Redact, Word/Excel/PPT conversions), all 22 Image Studio tools (Passport Photo, Target KB, Background Remover, EXIF Stripper), and all 22 Calculators execute strictly inside volatile browser tab memory via HTML5 Canvas, JavaScript, and WebAssembly.</li>
        <li><strong>Encrypted HTTPS Server Processing (Immediate Purge):</strong> <a href="/pdf/protect" style="color:#f97316;">PDF Protect (AES-256)</a> and <a href="/pdf/unlock" style="color:#f97316;">PDF Authorized Unlock</a> transmit over TLS 1.3 HTTPS to isolated temporary storage for QPDF execution and are deleted immediately upon download completion.</li>
        <li><strong>Encrypted HTTPS Server Processing (30-Minute Auto-Purge):</strong> <a href="/audio" style="color:#f97316;">Audio Studio</a> and <a href="/video" style="color:#f97316;">Video Studio</a> (up to 95 MB per file) use native FFmpeg encoding on isolated temporary server storage so you can preview and export results, with automated sweeps purging all temporary uploads and outputs within 30 minutes.</li>
      </ul>
      <p><a href="/security" style="color:#f97316;font-weight:700;">Read Security Architecture</a> &bull; <a href="/privacy-policy" style="color:#f97316;">Privacy Policy</a> &bull; <a href="/guides" style="color:#f97316;">All Technical Guides</a></p>
    </article>`,
  },
  'vertical-video-9-16-shorts-guide': {
    title: 'How to Reframe Landscape Video for 9:16 Vertical Shorts & Reels Without Stretching',
    summary: 'Compare crop-to-fill panning, Gaussian-blurred duplicate backdrops, and letterbox padding alongside even-dimension H.264 compatibility.',
    studioUrl: '/video',
    studioName: 'Video Studio',
    body: `<article class="seo-card">
      <h2>Three Distortion-Free Ways to Reframe 16:9 Video Into 9:16 Vertical</h2>
      <p>Stretching a 1920&times;1080 landscape video directly into a 1080&times;1920 mobile frame distorts faces and geometry. Video Studio supports three clean framing strategies for YouTube Shorts, Instagram Reels, and TikTok:</p>
      <ul style="padding-left:1.25rem;">
        <li><strong>Crop to Fill with Pan X/Y:</strong> Extracts a full-height 9:16 vertical window across the horizontal footage and lets you pan left or right to keep your subject centered fullscreen.</li>
        <li><strong>Blurred Backdrop Fit:</strong> Keeps 100% of the wide horizontal frame visible in the center while filling top and bottom margins with a smoothly blurred duplicate of the active video.</li>
        <li><strong>Classic Letterbox Padding:</strong> Displays the full widescreen composition framed cleanly against solid black bars without cropping any detail.</li>
      </ul>
      <h2>Why Even-Pixel Alignment Prevents H.264 Playback Errors</h2>
      <p>Standard H.264 (yuv420p) encoders subsample chroma color channels in 2&times;2 pixel blocks. Odd widths or heights cause green borders or rejected uploads on iOS and Android players. Our FFmpeg pipeline enforces even-pixel dimensions and clean AAC/Opus audio encoding (uploads up to 95 MB over encrypted HTTPS; temporary files auto-purged within 30 minutes).</p>
      <p><a href="/video" style="color:#f97316;font-weight:700;">Open Video Studio</a> &bull; <a href="/media" style="color:#f97316;">Audio &amp; Video Hub</a> &bull; <a href="/guides" style="color:#f97316;">All Technical Guides</a></p>
    </article>`,
  },
};

const LEGAL_PAGE_META = {
  about: {
    title: 'About Us | rajvarshith.com',
    h1: 'About rajvarshith.com: Independent Privacy-First Web Engineering',
    description: 'Learn about independent software engineer Raj Varshith Reddy Malgireddy and the transparent, privacy-focused architecture powering rajvarshith.com.',
    body: `<article class="seo-card">
      <h2>Independent, Free &amp; Transparent Productivity Platform</h2>
      <p><strong>rajvarshith.com</strong> is designed, engineered, and maintained by independent software engineer <strong>Raj Varshith Reddy Malgireddy</strong>. Our mission is to deliver 75+ reliable utilities across PDF &amp; Office workflows, biometric image preparation, studio audio/video editing, and financial, health, and scientific calculations with zero paywalls and no mandatory accounts.</p>
      <h2>Honest Architecture: Browser-Local First, Ephemeral HTTPS When Required</h2>
      <ul style="padding-left:1.25rem;">
        <li><strong>100% Browser-Local (Zero Upload):</strong> 31 of 33 PDF tools, all 22 Image Studio tools, and all 22 Calculators run completely inside your device browser using HTML5 Canvas, JavaScript, and WebAssembly.</li>
        <li><strong>Encrypted HTTPS Server Processing:</strong> Audio Studio, Video Studio, PDF AES-256 Protect, and PDF Authorized Unlock execute over TLS 1.3 HTTPS on our isolated Render backend (FFmpeg &amp; QPDF, up to 95 MB). PDF Protect/Unlock files delete immediately after download; Audio/Video temporary files automatically purge within 30 minutes.</li>
      </ul>
      <p>Last updated: December 6, 2026. Questions, bug reports, or business inquiries are always welcome at <a href="mailto:rajvarshithreddy@gmail.com" style="color:#f97316;">rajvarshithreddy@gmail.com</a> or via our <a href="/contact" style="color:#f97316;">Contact page</a>.</p>
    </article>`,
  },
  contact: {
    title: 'Contact Engineering Support | rajvarshith.com',
    h1: 'Contact Us & Engineering Support',
    description: 'Reach Raj Varshith Reddy Malgireddy for bug reports, feature requests, privacy inquiries, or accessibility feedback at rajvarshithreddy@gmail.com.',
    body: `<article class="seo-card">
      <h2>Direct Engineering &amp; Support Contact</h2>
      <p>rajvarshith.com is actively maintained by independent engineer <strong>Raj Varshith Reddy Malgireddy</strong>. We welcome bug reports, accessibility feedback, privacy or data inquiries, and requests for new utilities.</p>
      <ul style="padding-left:1.25rem;">
        <li><strong>Official Email:</strong> <a href="mailto:rajvarshithreddy@gmail.com" style="color:#f97316;font-weight:700;">rajvarshithreddy@gmail.com</a></li>
        <li><strong>Typical Response Time:</strong> Within 24 to 48 business hours.</li>
        <li><strong>Helpful Details to Include:</strong> The specific studio/tool URL, browser version, and a short description of the issue (please never email confidential documents or passwords).</li>
      </ul>
      <p>Last updated: December 6, 2026. Review our <a href="/privacy-policy" style="color:#f97316;">Privacy Policy</a>, <a href="/terms" style="color:#f97316;">Terms of Service</a>, and <a href="/security" style="color:#f97316;">Security Architecture</a>.</p>
    </article>`,
  },
  'privacy-policy': {
    title: 'Privacy Policy | rajvarshith.com',
    h1: 'Privacy Policy | rajvarshith.com',
    description: 'Official Privacy Policy covering browser-local execution, temporary HTTPS server processing, Google AdSense cookies, GDPR/EEA/UK/CH and CCPA privacy rights.',
    body: `<article class="seo-card">
      <p><strong>Effective &amp; Last Updated:</strong> December 6, 2026</p>
      <h2>1. Browser-Local Tools vs. Ephemeral HTTPS Server Processing</h2>
      <p><strong>100% Browser-Local Tools (Zero Upload):</strong> 31 of our 33 PDF &amp; Office tools (all except Protect PDF and Unlock PDF), all 22 Image Studio tools, and all 22 Calculators execute strictly inside your local browser memory using HTML5 Canvas, JavaScript, and WebAssembly. Your files and calculation inputs are never transmitted to our servers.</p>
      <p><strong>Encrypted HTTPS Server-Processed Tools:</strong> Audio Studio, Video Studio, PDF AES-256 Protect (<code>/api/pdf/protect</code>), and PDF Authorized Unlock (<code>/api/pdf/unlock</code>) transmit files (up to 95 MB) over encrypted TLS 1.3 HTTPS to our isolated Render backend running FFmpeg and QPDF in temporary server storage:</p>
      <ul style="padding-left:1.25rem;">
        <li><strong>PDF Protect &amp; Unlock:</strong> Temporary input and output files are deleted immediately after your download response finishes.</li>
        <li><strong>Audio &amp; Video Studio:</strong> Temporary uploads and exported tracks/clips are held briefly so you can preview, re-edit, and download, and are automatically purged within 30 minutes. We never inspect, retain, sell, or train AI models on user files.</li>
      </ul>
      <h2>2. Google AdSense, Third-Party Vendors &amp; Advertising Cookies</h2>
      <p>We use Google AdSense to help keep rajvarshith.com free. Third-party vendors, including Google, use cookies, web beacons, or similar technologies to serve ads based on a user&rsquo;s prior visits to this website or other websites on the internet. Google&rsquo;s use of advertising cookies enables it and its partners to serve ads to users based on their visit to our site and/or other sites on the internet.</p>
      <ul style="padding-left:1.25rem;">
        <li>Learn <a href="https://policies.google.com/technologies/partner-sites" style="color:#f97316;">how Google uses information from sites or apps that use our services</a>.</li>
        <li>Opt out of personalized advertising via <a href="https://adssettings.google.com" style="color:#f97316;">Google Ads Settings</a> or <a href="https://myadcenter.google.com/" style="color:#f97316;">Google My Ad Center</a>.</li>
        <li>Opt out of third-party vendor personalized ads via <a href="https://www.aboutads.info/choices/" style="color:#f97316;">aboutads.info</a> (US) or <a href="https://www.youronlinechoices.eu/" style="color:#f97316;">youronlinechoices.eu</a> (EEA/UK).</li>
      </ul>
      <h2>3. Infrastructure, Local Storage &amp; Regional Privacy Rights (GDPR / CCPA)</h2>
      <p>We store only your light/dark theme preference in browser <code>localStorage</code>. Standard network requests are served via Cloudflare Workers/Edge, Render (backend API), Google Fonts, and client-side library CDNs (PDF.js cMaps / Tesseract OCR models). Visitors in the EEA, UK, and Switzerland may manage ad consent via Google&rsquo;s Consent Management Platform or browser settings. California residents (CCPA/CPRA) have the right to opt out of cross-context behavioral advertising and request information regarding data practices. For any privacy inquiry, contact <a href="mailto:rajvarshithreddy@gmail.com" style="color:#f97316;">rajvarshithreddy@gmail.com</a>.</p>
    </article>`,
  },
  terms: {
    title: 'Terms of Service | rajvarshith.com',
    h1: 'Terms of Service | rajvarshith.com',
    description: 'Terms of Service governing permitted usage, user file ownership, authorized PDF decryption, and financial/health calculator disclaimers on rajvarshith.com.',
    body: `<article class="seo-card">
      <p><strong>Effective &amp; Last Updated:</strong> December 6, 2026</p>
      <h2>1. Permitted Use &amp; Ownership of Your Files</h2>
      <p>All tools on rajvarshith.com are provided free for lawful personal, educational, and commercial workflows. You retain 100% copyright and ownership over every document, photograph, audio track, and video clip you process.</p>
      <h2>2. Authorized Document &amp; Media Processing Only</h2>
      <p>You agree to process only files you own or have explicit legal authorization to modify. Our PDF Unlock tool requires the valid current document password and is strictly intended for authorized decryption of your own documents; it does not crack or bypass unknown passwords.</p>
      <h2>3. Financial, Health &amp; Technical Disclaimers</h2>
      <p>All tools and outputs are provided &ldquo;as is&rdquo; without warranties of any kind. Financial calculators (mortgage, loan, auto loan, compound interest, retirement, salary) and health calculators (BMI, BMR, calorie, body fat, ideal weight) provide educational mathematical estimates only and do not constitute licensed financial, tax, legal, or medical advice. Always verify critical figures with qualified professionals. Contact: <a href="mailto:rajvarshithreddy@gmail.com" style="color:#f97316;">rajvarshithreddy@gmail.com</a>.</p>
    </article>`,
  },
  security: {
    title: 'Security & Data Protection | rajvarshith.com',
    h1: 'Security & Data Protection Architecture',
    description: 'Learn how browser sandboxing, TLS 1.3 HTTPS transport, QPDF 256-bit AES encryption, and automated 30-minute temp file purging protect your data on rajvarshith.com.',
    body: `<article class="seo-card">
      <p><strong>Last Updated:</strong> December 6, 2026</p>
      <h2>Defense-in-Depth Processing Architecture</h2>
      <ul style="padding-left:1.25rem;">
        <li><strong>Client-Side Browser Isolation:</strong> 31 PDF tools, all 22 Image Studio tools, and all 22 Calculators run solely inside volatile browser tab RAM via HTML5 Canvas, JavaScript, and WebAssembly—files never leave your device.</li>
        <li><strong>TLS 1.3 Encrypted Transport &amp; Hardened Backend:</strong> Server-backed tools (Audio Studio, Video Studio, PDF AES-256 Protect, and PDF Authorized Unlock) transmit strictly over HTTPS through Cloudflare Edge to a containerized backend enforcing strict format allowlists, parameter sanitization, 95 MB upload caps, and rate limiting.</li>
        <li><strong>Automated Ephemeral Purge:</strong> PDF Protect/Unlock temporary files are unlinked immediately upon download completion; Audio/Video temporary workspace files are automatically swept and purged within 30 minutes.</li>
      </ul>
      <p>To responsibly disclose a security vulnerability, email <a href="mailto:rajvarshithreddy@gmail.com" style="color:#f97316;">rajvarshithreddy@gmail.com</a>.</p>
    </article>`,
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

function buildCalcDisclaimer(sub) {
  if (sub && FINANCIAL_CALCS.has(sub)) {
    return `<p style="font-size:0.875rem;border-left:3px solid #f97316;padding-left:0.75rem;"><strong>Financial Disclaimer:</strong> Results are educational mathematical estimates based on standard amortization and compounding formulas. Actual lender rates, fees, escrow taxes, and regulations vary. Consult a licensed financial advisor before making borrowing or investment decisions.</p>`;
  }
  if (sub && HEALTH_CALCS.has(sub)) {
    return `<p style="font-size:0.875rem;border-left:3px solid #10b981;padding-left:0.75rem;"><strong>Health &amp; Medical Disclaimer:</strong> Health calculations (BMI, BMR, TDEE, US Navy Body Fat, Ideal Weight) are general statistical estimates that do not account for individual body composition, medical history, or clinical conditions. Consult a qualified physician or registered dietitian for personalized medical advice.</p>`;
  }
  return `<p style="font-size:0.875rem;border-left:3px solid #f97316;padding-left:0.75rem;"><strong>Educational Disclaimer:</strong> Financial and health calculators on rajvarshith.com provide mathematical estimates for informational purposes only and do not substitute for advice from licensed financial or medical professionals.</p>`;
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
      description: 'All-in-one web workstation for PDF & Office documents, biometric image preparation, studio audio and video editing, and financial, health, and scientific calculators.',
      h1: 'Everything You Need to Edit, Convert & Compute',
    };
  }

  if (root === 'pdf' && (!sub || (segments.length === 2 && VALID_PDF_TOOLS.has(sub)))) {
    const label = sub ? formatSlug(sub) : null;
    if (sub === 'unlock') {
      const desc = 'Decrypt a password-protected PDF document you own or are authorized to access using its valid current password over encrypted HTTPS with immediate file deletion.';
      return {
        isKnownRoute: true,
        canonicalUrl: `${CANONICAL_ORIGIN}/pdf/unlock`,
        title: 'Decrypt PDF (With Known Password) | Authorized PDF Tool | rajvarshith.com',
        description: desc,
        h1: 'Decrypt PDF (Authorized Use With Known Password)',
        mainHtml: `<article class="seo-card"><h2>Authorized PDF Decryption (Known Password Required)</h2><p>${desc}</p><p><strong>Authorized Use Notice:</strong> This utility removes password protection strictly from PDF documents you own or have explicit permission to decrypt by supplying the valid current password. It does not crack, brute-force, or bypass unknown passwords. Files transmit over TLS 1.3 HTTPS for isolated QPDF decryption and are deleted immediately upon download completion.</p><p>Read more: <a href="/guides/pdf-compression-and-aes-security" style="color:#f97316;">PDF Compression &amp; AES-256 Security Explained</a> &bull; <a href="/pdf" style="color:#f97316;">All 33 PDF Tools</a></p></article>`,
      };
    }
    if (sub === 'protect') {
      const desc = 'Protect confidential PDF files with standards-compliant 256-bit AES password encryption over encrypted HTTPS with immediate file deletion after download.';
      return {
        isKnownRoute: true,
        canonicalUrl: `${CANONICAL_ORIGIN}/pdf/protect`,
        title: 'Protect PDF (256-Bit AES Encryption) | Free Online PDF Tool | rajvarshith.com',
        description: desc,
        h1: 'Protect PDF With 256-Bit AES Password Encryption',
        mainHtml: `<article class="seo-card"><h2>Standards-Compliant 256-Bit AES PDF Encryption</h2><p>${desc}</p><p>Encrypt bank statements, contracts, tax records, and identity files using QPDF 256-bit AES encryption. Files transmit over TLS 1.3 HTTPS to isolated temporary storage and are unlinked immediately once your protected PDF download completes.</p><p>Read more: <a href="/guides/pdf-compression-and-aes-security" style="color:#f97316;">PDF Compression &amp; AES-256 Security Explained</a> &bull; <a href="/pdf" style="color:#f97316;">All 33 PDF Tools</a></p></article>`,
      };
    }

    const desc = label
      ? `Use ${label} online for free—executes 100% locally inside your browser with zero file uploads and instant download.`
      : '33 free online PDF & Office tools: 31 tools run 100% locally in your browser (merge, split, compress, OCR, sign, Word/Excel/PPT), plus encrypted HTTPS AES-256 Protect & Authorized Unlock.';
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}${clean}`,
      title: label
        ? `${label} | Free Online PDF Tool | rajvarshith.com`
        : 'PDF & Office Studio (33 Free Online PDF Tools) | rajvarshith.com',
      description: desc,
      h1: label ? `${label}: Browser-Local PDF Tool` : 'PDF & Office Workstation (33 Free Tools)',
      mainHtml: `<article class="seo-card"><h2>${label || 'Complete Privacy-Focused PDF &amp; Office Suite'}</h2><p>${desc}</p><p>${label ? `${label} processes documents strictly inside your browser tab memory without uploading files to external servers.` : '31 of 33 PDF &amp; Office tools—including Merge, Split, Compress, Repair, Sign, Redact, Tesseract OCR, and Word/Excel/PowerPoint conversions—run 100% locally in your browser. Standards-compliant 256-bit AES Protect PDF and Authorized Unlock PDF (with known password) execute over encrypted HTTPS and delete files immediately after download.'}</p><p>Explore our technical guide: <a href="/guides/pdf-compression-and-aes-security" style="color:#f97316;">Lossless PDF Compression &amp; AES-256 Encryption Explained</a> &bull; <a href="/pdf" style="color:#f97316;">Browse All 33 PDF Tools</a></p></article>`,
    };
  }

  if (root === 'image' && (!sub || (segments.length === 2 && VALID_IMAGE_TOOLS.has(sub)))) {
    const label = sub ? formatSlug(sub) : null;
    const desc = label
      ? `Free online ${label} tool executing 100% locally inside your browser HTML5 Canvas with instant previews and zero server uploads.`
      : '22 free browser-local image tools: compress images to exact 20KB/50KB limits, create 300 DPI biometric passport photos, merge photo & signature, remove backgrounds, and strip EXIF metadata.';
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}${clean}`,
      title: label
        ? `${label} | Free Online Image Tool | rajvarshith.com`
        : 'Image Studio (22 Free Browser-Local Photo & Passport Tools) | rajvarshith.com',
      description: desc,
      h1: label ? `${label}: Client-Side Image Studio` : 'Image Studio & Document Preparation (22 Tools)',
      mainHtml: `<article class="seo-card"><h2>${label || 'Biometric Passport Photos &amp; Target KB Image Studio'}</h2><p>${desc}</p><p>Powered 100% locally by HTML5 Canvas, Image Studio performs iterative binary-search compression for strict 20KB, 50KB, and 100KB recruitment portal limits, creates 300 DPI India/US/UK/EU passport photos with Name &amp; Date of Photo banners, cuts out transparent PNG backgrounds, redacts sensitive IDs, and removes embedded GPS EXIF metadata without uploading your photos.</p><p>Read our technical guide: <a href="/guides/target-kb-exam-photos" style="color:#f97316;">How Biometric Passport Photos &amp; Target KB Limits Work</a> &bull; <a href="/image" style="color:#f97316;">Browse All 22 Image Tools</a></p></article>`,
    };
  }

  if (root === 'audio' && (!sub || (segments.length === 2 && VALID_AUDIO_TABS.has(sub)))) {
    const label = sub ? formatSlug(sub) : null;
    const desc = 'Cut audio waveforms with millisecond accuracy, convert MP3/WAV/FLAC/AAC/OPUS up to 320 kbps, apply EQ & soft limiting, merge tracks, and extract audio from video (up to 95 MB; temp files purged within 30 min).';
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}${clean}`,
      title: label
        ? `Audio ${label} | Studio Audio Suite | rajvarshith.com`
        : 'Audio Editor | Free Waveform Trimmer & 320 kbps Converter | rajvarshith.com',
      description: desc,
      h1: label ? `Audio ${label}: Pro Audio Workstation` : 'Pro Audio Editor & 320 kbps Format Converter',
      mainHtml: `<article class="seo-card"><h2>${label ? `Audio ${label}` : 'Waveform Editor, 320 kbps Converter &amp; Audio Effects'}</h2><p>${desc}</p><p>Preview waveforms locally with the Web Audio API, then run studio FFmpeg encoding over encrypted HTTPS for 320 kbps MP3, uncompressed WAV PCM, FLAC, AAC, or OPUS exports, EBU R128 loudness normalization (-14 LUFS), and soft-limited volume boosting. Temporary workspace files are automatically purged within 30 minutes.</p><p>Related guide: <a href="/guides/audio-bitrates-and-waveform-editing" style="color:#f97316;">MP3 320 kbps vs WAV vs FLAC Explained</a> &bull; <a href="/audio" style="color:#f97316;">Audio Studio</a></p></article>`,
    };
  }

  if (root === 'video' && segments.length === 1) {
    const desc = 'Trim video clips, reframe widescreen footage into 9:16 vertical Shorts and Reels, convert to MP4/WebM/GIF, compress, and extract audio over encrypted HTTPS (up to 95 MB; auto-purged within 30 min).';
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}/video`,
      title: 'Video Studio | Free Online Video Trimmer & 9:16 Shorts Cropper | rajvarshith.com',
      description: desc,
      h1: 'Video Studio: Trimmer, 9:16 Shorts Reframer & GIF Converter',
      mainHtml: `<article class="seo-card"><h2>Online Video Trimmer, 9:16 Shorts Cropper &amp; Format Converter</h2><p>${desc}</p><p>Step frame-by-frame, reframe 16:9 landscape footage into 9:16 vertical video using horizontal pan, blurred Gaussian backdrops, or letterboxing with even-pixel H.264 alignment, and export crisp MP4, WebM VP9, or animated GIF clips. Temporary uploads and renders are automatically purged within 30 minutes.</p><p>Related guide: <a href="/guides/vertical-video-9-16-shorts-guide" style="color:#f97316;">Reframing Landscape Footage for 9:16 Vertical Shorts</a></p></article>`,
    };
  }

  if (root === 'media' && segments.length === 1) {
    const desc = 'Unified multimedia workstation for precision waveform audio cutting, 320 kbps format conversion, video trimming, and 9:16 vertical Shorts reframing.';
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}/media`,
      title: 'Audio & Video Media Studio | rajvarshith.com',
      description: desc,
      h1: 'Audio & Video Media Production Suite',
      mainHtml: `<article class="seo-card"><h2>Audio &amp; Video Production Suite</h2><p>${desc}</p><p>Switch seamlessly between our <a href="/video" style="color:#f97316;">Video Studio</a> and <a href="/audio" style="color:#f97316;">Audio Editor</a> to trim clips, extract soundtracks, apply EQ and loudness normalization, or export 320 kbps audio. Files up to 95 MB process over encrypted HTTPS via FFmpeg and automatically purge within 30 minutes.</p></article>`,
    };
  }

  if (root === 'calc' && (!sub || (segments.length === 2 && VALID_CALC_TOOLS.has(sub)))) {
    const label = sub ? formatSlug(sub) : null;
    const desc = label
      ? `Accurate browser-local ${label} calculator built on published mathematical, financial, and clinical formulas.`
      : '22 precision browser-local calculators for mortgages, loan EMIs, compound interest, BMI, calories, body fat, fractions, statistics, unit conversions, and scientific math.';
    return {
      isKnownRoute: true,
      canonicalUrl: `${CANONICAL_ORIGIN}${clean}`,
      title: label
        ? `${label} Calculator | Free Online Calculator | rajvarshith.com`
        : 'Calculator Studio | Financial, Health & Scientific Calculators | rajvarshith.com',
      description: desc,
      h1: label ? `${label} Calculator` : 'Financial, Health & Scientific Calculator Studio',
      mainHtml: `<article class="seo-card"><h2>${label ? `${label} Calculator` : '22 Precision Calculators Across 5 Categories'}</h2><p>${desc}</p><p>All calculations run 100% locally inside your browser using published equations: fixed French mortgage and EMI amortization, dealer trade-in auto loan math, compound growth, WHO BMI, Mifflin-St Jeor BMR, US Navy body fat percentage, Euclidean GCD fractions, sample variance, cryptographic RNG, and unit conversions.</p>${buildCalcDisclaimer(sub)}<p>Formula breakdown: <a href="/guides/mortgage-amortization-and-compound-interest" style="color:#f97316;">Mortgage Amortization &amp; Compound Interest Math Explained</a> &bull; <a href="/calc" style="color:#f97316;">All 22 Calculators</a></p></article>`,
    };
  }

  if (root === 'guides') {
    if (!sub && segments.length === 1) {
      const links = Object.entries(VALID_GUIDE_META)
        .map(([slug, m]) => `<li style="margin-bottom:0.85rem;"><a href="/guides/${slug}" style="color:#f97316;font-weight:700;">${m.title}</a><p style="margin:0.25rem 0 0;">${m.summary}</p></li>`)
        .join('');
      return {
        isKnownRoute: true,
        canonicalUrl: `${CANONICAL_ORIGIN}/guides`,
        title: 'Technical Guides & Documentation | rajvarshith.com',
        description: 'Step-by-step documentation covering biometric exam photos, lossless PDF compression, 320 kbps audio mastering, 9:16 vertical video, privacy architecture, and financial formulas.',
        h1: 'Technical Guides, Tutorials & Best Practices',
        mainHtml: `<article class="seo-card"><h2>Engineering Documentation Library (6 Guides)</h2><p>Original technical walkthroughs explaining the math, file formats, encoding settings, and privacy architecture behind our tools.</p><ul style="padding-left:1.25rem;">${links}</ul></article>`,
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
        mainHtml: g.body,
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

  // True 404 for unknown routes (no homepage canonical, noindex, AdSense script stripped)
  return {
    isKnownRoute: false,
    canonicalUrl: null,
    title: 'Page Not Found (404) | rajvarshith.com',
    description: 'The requested page could not be found on rajvarshith.com. Browse our PDF, Image, Audio, Video, and Calculator workstations or Technical Guides.',
    h1: '404 — Page Not Found',
    mainHtml: `<article class="seo-card"><h2>We Couldn&rsquo;t Find That Page</h2><p>The URL you requested does not match an active tool, guide, or documentation page on rajvarshith.com. Use one of the links below to jump directly to a studio:</p><ul style="padding-left:1.25rem;"><li><a href="/" style="color:#f97316;font-weight:700;">Home Dashboard</a></li><li><a href="/pdf" style="color:#f97316;">PDF &amp; Office Studio (33 Tools)</a></li><li><a href="/image" style="color:#f97316;">Image Studio (22 Tools)</a></li><li><a href="/audio" style="color:#f97316;">Audio Studio</a> &amp; <a href="/video" style="color:#f97316;">Video Studio</a></li><li><a href="/calc" style="color:#f97316;">Calculator Studio (22 Calculators)</a></li><li><a href="/guides" style="color:#f97316;">Technical Guides &amp; Documentation</a></li></ul></article>`,
  };
}

/**
 * Computes single-pass canonical redirect URL (or null if already canonical)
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
  const isStaticAsset = !isIndexHtml && (lowerRawPath.startsWith('/assets/') || /\.[a-z0-9]+$/i.test(url.pathname));

  if (isIndexHtml) {
    url.pathname = '/';
  } else if (!isStaticAsset) {
    let targetPath = url.pathname;

    // Strip trailing slash on non-root page paths
    if (targetPath.length > 1 && targetPath.endsWith('/')) {
      targetPath = targetPath.replace(/\/+$/, '') || '/';
    }

    // Enforce lowercase canonical paths
    targetPath = targetPath.toLowerCase();

    // Exact alias normalization
    if (EXACT_ROUTE_ALIASES[targetPath]) {
      targetPath = EXACT_ROUTE_ALIASES[targetPath];
    } else {
      // Prefix alias normalization (e.g. /pdf-tools/merge -> /pdf/merge, /calculators/mortgage -> /calc/mortgage)
      for (const [prefix, replacement] of PREFIX_ROUTE_ALIASES) {
        if (targetPath.startsWith(prefix)) {
          targetPath = replacement + targetPath.slice(prefix.length);
          break;
        }
      }
      // Handle post-prefix exact aliases (e.g. /audio-studio/trim -> /audio/trim -> /audio)
      if (EXACT_ROUTE_ALIASES[targetPath]) {
        targetPath = EXACT_ROUTE_ALIASES[targetPath];
      }
    }

    url.pathname = targetPath;
  }

  const nextHref = url.toString();
  return nextHref !== originalHref ? nextHref : null;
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

    // 2. Single-pass canonical 301 redirect (GET/HEAD only)
    if (request.method === 'GET' || request.method === 'HEAD') {
      const redirectTarget = computeCanonicalRedirect(request.url);
      if (redirectTarget) {
        return Response.redirect(redirectTarget, 301);
      }
    }

    // 3. Fetch static frontend asset / SPA fallback shell
    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get('content-type') || '';

    if (assetResponse.status !== 200 || !contentType.includes('text/html')) {
      return assetResponse;
    }

    // 4. Inject route-specific SEO tags, OG/Twitter metadata, and semantic HTML
    const seo = resolveRouteSeo(url.pathname);
    const ogUrl = seo.canonicalUrl || `${CANONICAL_ORIGIN}${url.pathname}`;

    const rewritten = new HTMLRewriter()
      .on('title', {
        element(el) {
          el.setInnerContent(seo.title);
        },
      })
      .on('link[rel="canonical"]', {
        element(el) {
          if (seo.isKnownRoute && seo.canonicalUrl) {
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
          el.setAttribute('content', ogUrl);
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
      .on('script[src*="googlesyndication.com"]', {
        element(el) {
          if (!seo.isKnownRoute) {
            el.remove();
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
      .on('head', {
        element(el) {
          if (!seo.isKnownRoute) {
            el.append('<meta name="robots" content="noindex, follow" />', { html: true });
          }
        },
      })
      .transform(assetResponse);

    const finalHeaders = new Headers(rewritten.headers);
    if (seo.isKnownRoute && seo.canonicalUrl) {
      finalHeaders.set('Link', `<${seo.canonicalUrl}>; rel="canonical"`);
    } else {
      finalHeaders.delete('Link');
    }

    return new Response(rewritten.body, {
      status: seo.isKnownRoute ? rewritten.status : 404,
      statusText: seo.isKnownRoute ? rewritten.statusText : 'Not Found',
      headers: finalHeaders,
    });
  },
};
