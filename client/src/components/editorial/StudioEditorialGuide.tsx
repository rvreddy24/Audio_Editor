import React from 'react';
import { BookOpen, ArrowRight, CheckCircle2, ShieldCheck, Lock, AlertTriangle, Lightbulb } from 'lucide-react';

export type StudioGuideKey = 'pdf' | 'image' | 'audio' | 'video' | 'media' | 'calc';

interface StudioEditorialGuideProps {
  studio: StudioGuideKey;
  onOpenGuide: (slug?: string) => void;
}

const STUDIO_GUIDES: Record<
  StudioGuideKey,
  {
    badge: string;
    heading: string;
    intro: string;
    guideSlug: string;
    guideLabel: string;
    highlights: { title: string; body: string }[];
    steps: string[];
    faqs: { q: string; a: string }[];
  }
> = {
  pdf: {
    badge: 'PDF & Office Documentation',
    heading: 'How Our 33-Tool PDF & Office Studio Works',
    intro:
      '31 of our 33 PDF & Office utilities—including Merge, Split, Compress, OCR, Redact, Sign, Repair, and Word/Excel/PowerPoint conversions—execute 100% locally inside your web browser memory so documents never leave your device. Only Protect PDF (256-bit AES encryption) and Authorized Unlock PDF use encrypted HTTPS QPDF processing (up to 95 MB) and delete temporary files immediately upon download.',
    guideSlug: 'pdf-compression-and-aes-security',
    guideLabel: 'Read Deep-Dive: PDF Compression & AES Security',
    highlights: [
      {
        title: 'Vector-Preserving Compression',
        body: 'Unlike converters that rasterize pages into blurry images, our compression tiers apply object-stream Flate packing so fonts, charts, and links remain sharp at any zoom level.',
      },
      {
        title: 'Full Microsoft Office Support',
        body: 'Convert DOCX reports, XLSX spreadsheets, CSV datasets, and PPTX slide decks directly to paginated PDFs locally, or extract tables and text back out from PDFs into Word, Excel, and Markdown.',
      },
      {
        title: 'AES-256 Security & Xref Repair',
        body: 'Protect confidential documents with 256-bit AES encryption, decrypt authorized files using their known password, draw permanent black-bar redactions, or rebuild broken PDF cross-reference tables.',
      },
    ],
    steps: [
      'Choose any of the 33 utilities above (such as Merge PDF, Split PDF, Compress, OCR, or Word to PDF).',
      'Drag and drop one or more files into the dropzone. Page thumbnails and options render immediately.',
      'Adjust compression tier, page ranges, rotation angles, or digital signatures in real time.',
      'Download your finished document cleanly with zero forced watermarks or page-count paywalls.',
    ],
    faqs: [
      {
        q: 'Can OCR extract text from scanned photos of printed pages?',
        a: 'Yes. The OCR PDF and PDF to Word tools run local Tesseract optical character recognition inside your browser to extract searchable text from image-only scans.',
      },
      {
        q: 'Which PDF tools upload files to a server?',
        a: 'Only Protect PDF (AES-256 encryption) and Authorized Unlock PDF (requiring the existing password) use our encrypted HTTPS QPDF endpoint (up to 95 MB), and temporary files are deleted immediately after response. All other 31 PDF & Office tools run 100% locally in your browser.',
      },
    ],
  },
  image: {
    badge: 'Image & Exam Prep Documentation',
    heading: 'Preparing Exam Portal Photos, Signatures & Transparent Graphics',
    intro:
      'Designed specifically for candidates, designers, and everyday workflows, all 22 Image Studio tools execute 100% locally inside your browser using HTML5 Canvas acceleration and binary-search quality tuning—your photos never leave your device.',
    guideSlug: 'target-kb-exam-photos',
    guideLabel: 'Read Deep-Dive: Biometric Photos & Exact KB Limits',
    highlights: [
      {
        title: 'Exact KB Targeting & Size Padding',
        body: 'Compress portraits strictly below 20KB, 50KB, or 100KB with unsharp convolution filtering, or pad compliant JFIF/PNG comment chunks when portals enforce a minimum KB floor.',
      },
      {
        title: 'Global Biometric Passport Presets',
        body: 'Generate compliant India (35 x 45 mm), US (2 x 2 in), UK, EU Schengen, Canada, and Australia passport photos, add candidate Name & Date of Photo (DoP) banners, and export printable 4 x 6 sheets.',
      },
      {
        title: 'Clean Alpha Cutouts & Redaction',
        body: 'Remove backgrounds via border flood-fill with edge feathering and color de-fringing, clean shadowed paper signatures, or censor Aadhaar/SSN numbers with pixelation and blur boxes.',
      },
    ],
    steps: [
      'Select the exact utility you need, such as Target KB Compressor, Passport Photo Maker, Photo+Signature Joiner, or Background Remover.',
      'Open your JPG, PNG, or WebP file directly from your computer or phone gallery (processed locally in memory).',
      'Fine-tune sliders (KB target, head zoom, tolerance, or privacy blur boxes) using live real-time previews.',
      'Download the exact-sized image ready for portal submission or print.',
    ],
    faqs: [
      {
        q: 'How do I fit both my photo and signature under 50KB together?',
        a: 'Use the Merge Photo & Signature tool, select Vertical or Side-by-Side layout, enter your 50KB target limit, and download the combined portal-ready card.',
      },
      {
        q: 'Does EXIF Metadata Stripper remove hidden GPS location tags?',
        a: 'Yes. It reads camera and GPS tags locally first and re-encodes a clean pixel canvas without APP1/EXIF blocks before download.',
      },
    ],
  },
  audio: {
    badge: 'Audio Mastering Documentation',
    heading: 'Precision Waveform Cutting, 320 kbps Encoding & Soft Limiting',
    intro:
      'Audio Studio pairs real-time Web Audio waveform visualization with encrypted HTTPS FFmpeg processing (up to 95 MB per file), giving podcasters, musicians, and creators clean millisecond edits without installing desktop DAWs. Temporary uploads and exports are automatically purged within 30 minutes.',
    guideSlug: 'audio-bitrates-and-waveform-editing',
    guideLabel: 'Read Deep-Dive: 320 kbps MP3, WAV & Loudness Explained',
    highlights: [
      {
        title: 'Zoomable Peak Waveform Canvas',
        body: 'Inspect audio transients up to 5x zoom, drag green/rose In and Out markers, preview only your trimmed selection, and use Spacebar to toggle playback smoothly.',
      },
      {
        title: 'Lossless & High-Bitrate Export',
        body: 'Convert effortlessly between MP3 (up to 320 kbps), 16-bit uncompressed WAV PCM, FLAC, AAC, M4A, OGG Vorbis, OPUS, and AIFF with 22.05 kHz to 96 kHz sample-rate options.',
      },
      {
        title: 'Safe Gain Boost & Track Merging',
        body: 'Apply EBU R128 loudness normalization (-14 LUFS), noise reduction, bass/treble EQ, pitch shifting, or crossfaded multi-track joins protected by brickwall soft limiting.',
      },
    ],
    steps: [
      'Drop any MP3, WAV, FLAC, M4A, or video soundtrack up to 95 MB into the dropzone above (or record via your microphone).',
      'Drag the visual In/Out handles to Keep your selection or Remove an unwanted middle section cleanly.',
      'Adjust optional fade-in/fade-out curves, EQ, normalization, or target format bitrate.',
      'Click Export and preview your processed audio right inside the player before saving.',
    ],
    faqs: [
      {
        q: 'What happens if I boost quiet audio to 200% or 300% volume?',
        a: 'Our FFmpeg DSP pipeline automatically engages a lookahead soft limiter (alimiter) so louder peaks stay below 0 dBFS and do not crackle or digitally clip.',
      },
      {
        q: 'How long are uploaded audio files kept on the server?',
        a: 'Audio uploads and exports are stored temporarily on isolated server disk space strictly to power waveform streaming and download, and are automatically purged within 30 minutes.',
      },
    ],
  },
  video: {
    badge: 'Video Studio Documentation',
    heading: 'Video Trimming, 9:16 Vertical Shorts & Distortion-Free Framing',
    intro:
      'Edit video clips right in your browser without heavyweight desktop software. Trim unwanted intros, reframe horizontal videos into vertical 9:16 YouTube Shorts or Instagram Reels, convert segments to lightweight GIFs, and capture HD PNG frames. Clips up to 95 MB process over encrypted HTTPS FFmpeg pipelines and are automatically purged within 30 minutes.',
    guideSlug: 'vertical-video-9-16-shorts-guide',
    guideLabel: 'Read Deep-Dive: Reframing Horizontal Clips for 9:16 Shorts',
    highlights: [
      {
        title: 'Crop, Blurred Backdrop, or Letterbox',
        body: 'Convert 16:9 horizontal video to 9:16 vertical using interactive horizontal pan, soft Gaussian-blurred duplicate background layers, or clean letterboxing.',
      },
      {
        title: 'Even-Dimension H.264 Reliability',
        body: 'All crop and scale filters enforce mod-2 even pixel dimensions automatically so exported MP4 videos play reliably across iOS, Android, WhatsApp, and social platforms.',
      },
      {
        title: 'Instant Frame Grabber & Speed Sync',
        body: 'Step frame-by-frame (-0.1s / +0.1s), preview speed & color filters live in the HTML5 player, and snap full-resolution PNG stills from any frame.',
      },
    ],
    steps: [
      'Select your MP4, MOV, MKV, or WebM clip (up to 95 MB) into Video Studio above.',
      'Set exact Trim Start and End markers, aspect ratio (Original, 9:16, 1:1, 16:9), speed, or color filters.',
      'Preview your framing live in the player or capture individual frames as PNG images.',
      'Render and download your final video or animated GIF cleanly.',
    ],
    faqs: [
      {
        q: 'Which framing mode is best for gaming or podcast clips on Shorts?',
        a: 'Blurred Backdrop preserves wide text and faces without cutting edges off, while Crop-to-Fill with horizontal Pan lets you spotlight one speaker fullscreen.',
      },
      {
        q: 'What is the difference between Fast Keyframe and Precise Re-encode trim?',
        a: 'Precise re-encoding guarantees frame-accurate start and end cuts, while fast stream copy cuts instantaneously on keyframe boundaries.',
      },
    ],
  },
  media: {
    badge: 'Multimedia Production Suite',
    heading: 'Unified Browser Audio & Video Editing Architecture',
    intro:
      'Switch seamlessly between our Video Studio timeline and Waveform Audio Workstation depending on your workflow. Both are backed by encrypted HTTPS FFmpeg processing pipelines supporting files up to 95 MB, with automatic 30-minute temporary file purging.',
    guideSlug: 'audio-bitrates-and-waveform-editing',
    guideLabel: 'Read Guide: Audio Bitrates & Mastering Formats',
    highlights: [
      {
        title: 'Millisecond Waveform & Frame Control',
        body: 'Scrub zoomed audio peaks or step video players frame-by-frame to dial in exact cut points with live auditioning.',
      },
      {
        title: 'Multi-Format Audio & Video Codecs',
        body: 'Export 320 kbps MP3, uncompressed PCM WAV, FLAC, OPUS, WebM VP9, H.264 MP4, and palette-dithered animated GIFs.',
      },
      {
        title: 'Encrypted Ephemeral Media Processing',
        body: 'Media transmits exclusively over TLS 1.3 HTTPS (up to 95 MB per file) and temporary uploads/exports are automatically purged within 30 minutes with no user accounts required.',
      },
    ],
    steps: [
      'Choose Video Editor for trimming, 9:16 Shorts cropping, filters, compression, or GIF creation.',
      'Choose Audio Editor for waveform trimming, 320k conversion, multi-track crossfades, and EQ mastering.',
      'Use the header toggle anytime to switch quickly between both media engines.',
    ],
    faqs: [
      {
        q: 'Do exported videos or audio clips ever contain forced watermarks?',
        a: 'No. Every video clip and audio track exports completely clean unless you explicitly type custom watermark text.',
      },
      {
        q: 'Can I extract just the music or dialogue from a video clip?',
        a: 'Yes. Choose Audio Editor and upload your MP4, MOV, or MKV clip (up to 95 MB) to extract clean MP3, WAV, or FLAC audio.',
      },
    ],
  },
  calc: {
    badge: 'Actuarial & Mathematical Reference',
    heading: 'Validated Formulas Behind All 22 Financial, Health & Scientific Calculators',
    intro:
      'Every calculator in this 22-tool suite executes 100% locally in your browser using textbook financial, clinical, and mathematical equations with boundary protection against division by zero, negative roots, and floating-point drift.',
    guideSlug: 'mortgage-amortization-and-compound-interest',
    guideLabel: 'Read Deep-Dive: Mortgage & Compound Interest Formulas',
    highlights: [
      {
        title: 'Banking-Grade Financial Math',
        body: 'French mortgage & loan EMI amortization schedules, dealer trade-in tax adjustments on auto loans, Annuity Due compounding (annually to daily), and customizable retirement drawdowns.',
      },
      {
        title: 'Standard Clinical Health Models',
        body: 'WHO BMI thresholds, Mifflin-St Jeor & revised Harris-Benedict BMR equations, Hodgdon & Beckett US Navy body fat logarithms, and Devine/Robinson/Miller/Hamwi ideal weights.',
      },
      {
        title: 'Scientific, Statistics & Web Crypto RNG',
        body: 'Dual-line expression evaluation with Deg/Rad trig, real-number odd nth-roots, Euclidean GCD fraction reduction, Bessel-corrected sample variance, and rejection-sampled Web Crypto RNG.',
      },
    ],
    steps: [
      'Filter by Scientific, Financial, Health, Math, or Everyday categories above, or search by name.',
      'Enter your figures cleanly using either Metric or US Imperial units (auto-synchronized on health tools).',
      'Inspect real-time breakdowns, year-by-year payoff schedules, and summary insights instantaneously in your browser.',
    ],
    faqs: [
      {
        q: 'Do calculations send my salary, loan amount, or health data to any server?',
        a: 'No. All 22 calculators run strictly in client-side JavaScript inside your own browser memory.',
      },
      {
        q: 'How accurate is the Random Number Generator?',
        a: 'It uses the browser Web Crypto API (window.crypto.getRandomValues) combined with rejection sampling so every integer in your chosen range has an exact uniform probability.',
      },
    ],
  },
};

export const StudioEditorialGuide: React.FC<StudioEditorialGuideProps> = ({ studio, onOpenGuide }) => {
  const data = STUDIO_GUIDES[studio];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 pt-4">
      <div className="border-t border-slate-200 dark:border-slate-800 pt-10 space-y-8">
        <div className="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300 text-[11px] font-semibold mb-2">
                <BookOpen className="w-3 h-3" />
                <span>{data.badge}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {data.heading}
              </h2>
            </div>

            <a
              href={`/guides/${data.guideSlug}`}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onOpenGuide(data.guideSlug);
                }
              }}
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-orange-600 dark:hover:bg-orange-600 text-white text-xs font-bold transition-colors"
            >
              <span>{data.guideLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
            {data.intro}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {data.highlights.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{item.title}</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-6 border-t border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Quick Step-by-Step Workflow</h3>
              <ol className="space-y-2 pl-5 list-decimal text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {data.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Common Questions</span>
              </h3>
              <div className="space-y-3">
                {data.faqs.map((faq, i) => (
                  <div key={i} className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 p-3">
                    <div className="text-xs font-bold text-slate-900 dark:text-white mb-1">{faq.q}</div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

interface ToolEditorialContent {
  summary: string;
  steps: string[];
  tips: string[];
  guideSlug: string;
  guideTitle: string;
}

const TOOL_EDITORIAL_CONTENT: Record<string, ToolEditorialContent> = {
  // PDF Studio specific guides
  merge: {
    summary:
      'Combine two or more PDF reports, invoices, or application enclosures into one unified document locally inside your browser without altering page orientation or vector font sharpness.',
    steps: [
      'Drop two or more PDF documents into the upload zone above.',
      'Drag or reorder files into the exact sequence required for your final document.',
      'Click Merge PDF to compile all pages into a single downloadable file with zero watermarks.',
    ],
    tips: [
      'Portrait and landscape pages preserve their exact original dimensions when combined.',
      'Need to trim unwanted cover sheets afterward? Open Split PDF or Organize PDF next.',
    ],
    guideSlug: 'pdf-compression-and-aes-security',
    guideTitle: 'Lossless PDF Compression & Document Architecture',
  },
  split: {
    summary:
      'Extract exact page ranges or individual sheets from large multi-page PDF books, manuals, or statements directly in browser memory.',
    steps: [
      'Load your source PDF and inspect the page count and visual page previews.',
      'Specify custom page ranges (such as 1-3, 5, 8-10) or choose individual pages to isolate.',
      'Export the selected pages as a clean standalone PDF instantly.',
    ],
    tips: [
      'Original hyperlinks, embedded fonts, and vector crispness stay intact on extracted pages.',
      'Splitting bulky appendices out before emailing is an effective way to stay below email attachment limits.',
    ],
    guideSlug: 'pdf-compression-and-aes-security',
    guideTitle: 'Lossless PDF Compression & Document Architecture',
  },
  compress: {
    summary:
      'Reduce PDF file sizes cleanly using Flate object-stream packing and metadata optimization while keeping vector typography sharp at every zoom level.',
    steps: [
      'Select your PDF file and inspect its starting file size.',
      'Choose Recommended or Extreme compression depending on how aggressively you want metadata trimmed.',
      'Download the optimized PDF and compare the before-and-after byte savings immediately.',
    ],
    tips: [
      'Text-heavy contracts and Office exports shrink best with zero visual blur because fonts remain vectors.',
      'For scanned image-only PDFs, ensure original scans are captured at 150 to 200 DPI if strict KB caps apply.',
    ],
    guideSlug: 'pdf-compression-and-aes-security',
    guideTitle: 'Lossless PDF Compression & AES-256 Security',
  },
  protect: {
    summary:
      'Apply industry-standard 256-bit AES encryption to confidential bank statements, tax filings, or contracts using our encrypted HTTPS QPDF service (up to 95 MB per file).',
    steps: [
      'Select the PDF document you want to lock (up to 95 MB).',
      'Enter a strong security password containing letters, numbers, and symbols.',
      'Click Protect PDF to encrypt over TLS 1.3 HTTPS and download your locked file immediately.',
    ],
    tips: [
      'Store your password in a trusted password manager—256-bit AES encryption cannot be recovered if the password is lost.',
      'Both temporary input and encrypted output files are deleted from server disk immediately upon download completion.',
    ],
    guideSlug: 'pdf-compression-and-aes-security',
    guideTitle: 'How 256-Bit AES PDF Encryption Works',
  },
  unlock: {
    summary:
      'Remove password protection from a PDF document you own or are legally authorized to modify by supplying its existing valid password over encrypted TLS 1.3 HTTPS.',
    steps: [
      'Select the encrypted PDF file you own or are authorized to decrypt (up to 95 MB).',
      'Enter the document’s current valid password in the password field.',
      'Click Unlock PDF to generate and download an unencrypted copy for printing or archiving.',
    ],
    tips: [
      'Authorized use only: this tool strictly requires the document’s existing password and never attempts to crack or bypass unknown passwords.',
      'Uploaded files and passwords are never logged, and temporary server files are deleted immediately after download.',
    ],
    guideSlug: 'pdf-compression-and-aes-security',
    guideTitle: 'PDF Encryption & Authorized Decryption Explained',
  },
  'ocr-pdf': {
    summary:
      'Convert scanned paper PDFs and camera captures into selectable, copyable text using local Tesseract Optical Character Recognition right inside your browser.',
    steps: [
      'Load your scanned or image-based PDF document into the workspace.',
      'Choose the recognition language and start local browser OCR extraction.',
      'Review and copy or download the recognized text cleanly without uploading your scan.',
    ],
    tips: [
      'Rotate sideways pages upright first for significantly higher character accuracy.',
      'The first run caches Tesseract language weights in your browser; your actual PDF remains strictly on your device.',
    ],
    guideSlug: 'pdf-compression-and-aes-security',
    guideTitle: 'OCR vs. Native Digital PDF Extraction',
  },
  redact: {
    summary:
      'Permanently sanitize sensitive details—such as bank account numbers, Aadhaar/SSN digits, signatures, or home addresses—directly in your browser before sharing documents.',
    steps: [
      'Open your PDF and navigate to the page containing confidential information.',
      'Draw solid redaction boxes cleanly over every private number, name, or identifier.',
      'Apply redactions and download the sanitized PDF copy.',
    ],
    tips: [
      'Always verify the exported PDF by trying to select text over the blackened box to confirm underlying text is gone.',
      'Redaction runs 100% locally in browser memory—confidential documents never touch a remote server.',
    ],
    guideSlug: 'client-side-wasm-privacy-architecture',
    guideTitle: 'Browser-Local Privacy Architecture Explained',
  },
  'repair-pdf': {
    summary:
      'Recover readable pages from damaged or truncated PDF files by re-parsing surviving page objects and rebuilding a clean Cross-Reference (xref) index locally in your browser.',
    steps: [
      'Upload the corrupted PDF that fails to open in standard viewers.',
      'Run the local syntax and xref table reconstruction pass.',
      'Download the repaired PDF and verify all recovered pages in your reader.',
    ],
    tips: [
      'Works best on files broken by interrupted downloads or malformed incremental saves.',
      'If a file is heavily encrypted and corrupted simultaneously, decrypt with the known password first when possible.',
    ],
    guideSlug: 'pdf-compression-and-aes-security',
    guideTitle: 'How PDF Cross-Reference (Xref) Repair Works',
  },
  'pdf-to-word': {
    summary:
      'Extract structured paragraphs and tables from digital or scanned PDF documents into editable Microsoft Word (DOCX) files entirely inside your browser.',
    steps: [
      'Select the PDF document you need to convert to DOCX.',
      'Enable OCR fallback if your PDF is a flat paper scan rather than native digital text.',
      'Download your editable Word document ready for revisions in Microsoft Word or Google Docs.',
    ],
    tips: [
      'Native digital PDFs convert in milliseconds with clean editable paragraphs.',
      'Complex multi-column magazine layouts may need light margin adjustments once opened in Word.',
    ],
    guideSlug: 'pdf-compression-and-aes-security',
    guideTitle: 'Native Digital vs. Scanned PDF Conversion',
  },
  // Image Studio specific guides
  'compress-kb': {
    summary:
      'Hit strict exam, job, and visa portal file caps (such as 20KB, 50KB, or 100KB) using automated binary-search JPEG quality tuning and subtle edge sharpening locally in your browser.',
    steps: [
      'Choose your JPG, PNG, or WebP photograph directly from your device.',
      'Enter your exact target KB ceiling (for example, 48KB for a 50KB portal limit) or click a quick preset.',
      'Inspect the live compressed preview and final byte count, then download your portal-ready JPG.',
    ],
    tips: [
      'Set your target 2KB to 3KB under the official portal limit to avoid decimal vs. binary kilobyte rounding rejections.',
      'Canvas re-encoding automatically strips bloated camera EXIF metadata so more bytes go toward facial sharpness.',
    ],
    guideSlug: 'target-kb-exam-photos',
    guideTitle: 'Biometric Passport Photos & Exact Target KB Limits',
  },
  'increase-kb': {
    summary:
      'Safely raise a crisp photo or handwritten signature up to a portal’s minimum KB threshold using standards-compliant metadata padding with zero pixel blur.',
    steps: [
      'Open the undersized JPG or PNG image that failed a portal minimum-KB check.',
      'Enter the required minimum KB size (for instance, 25KB or 55KB).',
      'Download the padded file—its visual pixels remain 100% identical to your source.',
    ],
    tips: [
      'Ideal for clean black-on-white handwritten signatures that naturally compress down to 6KB–9KB when forms require at least 10KB.',
      'Always verify the portal’s required pixel dimensions and format extension (.jpg) alongside file size.',
    ],
    guideSlug: 'target-kb-exam-photos',
    guideTitle: 'How Lossless Minimum-KB Padding Works',
  },
  'passport-photo': {
    summary:
      'Format official 300 DPI biometric passport and visa portraits for India (35 x 45 mm), US (2 x 2 in), UK, EU Schengen, Canada, and Australia—including printable 4 x 6 and A4 sheets.',
    steps: [
      'Select your country or exam preset and open a well-lit front-facing portrait.',
      'Zoom and position your head cleanly inside the biometric oval guide with shoulders level.',
      'Download either the single 300 DPI digital file or a tiled 4 x 6 / A4 print sheet with cut lines.',
    ],
    tips: [
      'Stand facing natural window daylight with a plain wall behind you to eliminate harsh shadows or eyeglass glare.',
      'If your recruitment notice requires a Name & Date of Photograph strip, use Name & Date on Photo next.',
    ],
    guideSlug: 'target-kb-exam-photos',
    guideTitle: '300 DPI Biometric Passport Specifications Guide',
  },
  'signature-resizer': {
    summary:
      'Crop handwritten signatures, clean gray smartphone paper shadows into pure white backgrounds, and compress strictly under 10KB to 20KB for online recruitment portals.',
    steps: [
      'Sign with dark blue or black ink on unlined white paper and capture a clear photo.',
      'Crop tightly around the ink and adjust threshold whitening so paper shadows disappear.',
      'Set your 10KB–20KB target and export a crisp portal-ready JPG.',
    ],
    tips: [
      'Avoid photographing under dim yellow indoor lamps; bright indirect daylight produces clean ink contrast.',
      'Need photo and signature combined into one image? Use Merge Photo & Signature directly.',
    ],
    guideSlug: 'target-kb-exam-photos',
    guideTitle: 'Best Practices for Scanned Exam Signatures',
  },
  'remove-bg': {
    summary:
      'Isolate subjects cleanly from solid or uniform backgrounds directly inside your browser using perimeter flood-fill, edge feathering, color de-fringing, and manual erase/restore brushes.',
    steps: [
      'Load your portrait, product shot, or logo into the canvas editor.',
      'Click the background area or run auto edge cutout and fine-tune tolerance and feather sliders.',
      'Export with a transparent PNG alpha channel or replace with a clean white/blue passport backdrop.',
    ],
    tips: [
      'Use the Restore brush at high zoom to bring back fine hair strands or bright collar edges.',
      'Enable edge de-fringing to eliminate colored halo outlines left by green or blue backdrops.',
    ],
    guideSlug: 'target-kb-exam-photos',
    guideTitle: 'Image & Exam Portal Preparation Guide',
  },
  'blur-censor': {
    summary:
      'Protect personal privacy before sharing screenshots or ID documents by applying irreversible Gaussian blur or mosaic pixelation bars locally on an HTML5 Canvas.',
    steps: [
      'Open the photo or ID card image in your browser.',
      'Draw blur or pixelate regions over phone numbers, license plates, addresses, or faces.',
      'Download the flattened censored image—original pixels under the bars are permanently replaced.',
    ],
    tips: [
      'For highly sensitive text like ID numbers, heavy pixelation or solid black bars prevent reconstruction attacks.',
      'Because processing runs 100% in browser memory, unredacted originals are never uploaded anywhere.',
    ],
    guideSlug: 'client-side-wasm-privacy-architecture',
    guideTitle: 'How Browser-Local Image Privacy Works',
  },
  'metadata-cleaner': {
    summary:
      'Inspect hidden camera model, timestamp, and GPS latitude/longitude EXIF tags embedded inside photos and strip them in one click before posting online.',
    steps: [
      'Drop any JPG, PNG, or WebP photograph into the analyzer.',
      'Review any detected EXIF camera, software, or GPS location fields.',
      'Click strip metadata to download a clean, privacy-safe image with zero hidden tracking headers.',
    ],
    tips: [
      'Smartphone photos often store exact home GPS coordinates inside APP1 EXIF blocks.',
      'Always clean metadata before sharing photos on public forums, classifieds, or social profiles.',
    ],
    guideSlug: 'client-side-wasm-privacy-architecture',
    guideTitle: 'Browser-Local Privacy Architecture Explained',
  },
};

export interface ToolEditorialCardProps {
  studio: 'pdf' | 'image';
  toolId: string;
  toolName: string;
  toolDescription?: string;
  onNavigateGuides?: () => void;
}

export const ToolEditorialCard: React.FC<ToolEditorialCardProps> = ({
  studio,
  toolId,
  toolName,
  toolDescription,
  onNavigateGuides,
}) => {
  const isServerPdfCrypto = studio === 'pdf' && (toolId === 'protect' || toolId === 'unlock');
  const isUnlock = studio === 'pdf' && toolId === 'unlock';
  const custom = TOOL_EDITORIAL_CONTENT[toolId];

  const summary =
    custom?.summary ||
    toolDescription ||
    (studio === 'pdf'
      ? `Use ${toolName} to process documents cleanly directly inside your web browser without mandatory accounts, paywalls, or forced watermarks.`
      : `Use ${toolName} to prepare and optimize images directly inside your web browser canvas with instant live previews and zero server uploads.`);

  const steps = custom?.steps || [
    `Select or drag-and-drop your ${studio === 'pdf' ? 'document' : 'image'} into the ${toolName} workspace above.`,
    'Configure your preferred settings and verify the live preview before exporting.',
    'Download your processed result immediately with clean formatting and zero unwanted watermarks.',
  ];

  const tips = custom?.tips || [
    studio === 'pdf'
      ? 'Keep a copy of your original document whenever applying irreversible edits such as redaction or cropping.'
      : 'Export as JPG for smallest portal KB sizes, PNG for crisp transparent logos/signatures, or WebP for modern web graphics.',
    'Everything runs cleanly in desktop and mobile browsers without installing software.',
  ];

  const guideSlug =
    custom?.guideSlug ||
    (studio === 'pdf' ? 'pdf-compression-and-aes-security' : 'target-kb-exam-photos');
  const guideTitle =
    custom?.guideTitle ||
    (studio === 'pdf'
      ? 'PDF Compression, Repair & AES-256 Security Guide'
      : 'Biometric Passport Photos & Target KB Compression Guide');

  return (
    <section
      aria-label={`About ${toolName}`}
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 pt-4"
    >
      <div className="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {isServerPdfCrypto ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold">
                  <Lock className="w-3 h-3" />
                  <span>Encrypted HTTPS Server Processing • Deleted Immediately After Export (Max 95 MB)</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold">
                  <ShieldCheck className="w-3 h-3" />
                  <span>100% Browser-Local Processing • Never Uploaded</span>
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              How {toolName} Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              {summary}
            </p>
          </div>

          <a
            href="/guides"
            onClick={(e) => {
              if (onNavigateGuides && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigateGuides();
              }
            }}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-orange-600 dark:hover:bg-orange-600 text-white text-xs font-bold transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Technical Guides</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {isUnlock && (
          <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 p-4 flex items-start gap-3 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Authorized Decryption Policy: </span>
              This utility strictly requires the document&apos;s existing password and is intended solely for PDF files you own or are legally authorized to decrypt. It does not crack, brute-force, or bypass unknown passwords.
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Step-by-Step Guide</span>
            </h3>
            <ol className="space-y-2 pl-5 list-decimal text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {steps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2.5 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Best Practices &amp; Tips</span>
            </h3>
            <ul className="space-y-2 pl-5 list-disc text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {tips.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Related reading: </span>
              <a
                href={`/guides/${guideSlug}`}
                className="font-bold text-orange-600 dark:text-orange-400 hover:underline"
              >
                {guideTitle}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
