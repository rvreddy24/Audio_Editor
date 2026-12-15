import React from 'react';
import {
  BookOpen,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Lock,
  AlertTriangle,
  Lightbulb,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

export type StudioGuideKey = 'pdf' | 'image' | 'audio' | 'video' | 'media' | 'calc';

export const FLAGSHIP_PDF_TOOLS = [
  'merge',
  'split',
  'compress',
  'pdf-to-word',
  'pdf-to-jpg',
  'jpg-to-pdf',
  'protect',
  'redact',
  'sign',
] as const;

export const FLAGSHIP_IMAGE_TOOLS = [
  'compress-kb',
  'resize-dimensions',
  'passport-photo',
  'format-convert',
  'metadata-cleaner',
  'crop-shape',
  'watermark-text',
] as const;

export const FLAGSHIP_CALC_TOOLS = [
  'mortgage',
  'loan',
  'compound-interest',
  'bmi',
  'calorie',
  'scientific',
  'percentage',
  'unit-converter',
] as const;

export interface FlagshipToolLink {
  slug: string;
  label: string;
  href: string;
  studio: 'pdf' | 'image' | 'calc';
}

export const FLAGSHIP_TOOL_DIRECTORY: Record<'pdf' | 'image' | 'calc', FlagshipToolLink[]> = {
  pdf: [
    { slug: 'merge', label: 'Merge PDF', href: '/pdf/merge', studio: 'pdf' },
    { slug: 'split', label: 'Split PDF', href: '/pdf/split', studio: 'pdf' },
    { slug: 'compress', label: 'Compress PDF', href: '/pdf/compress', studio: 'pdf' },
    { slug: 'pdf-to-word', label: 'PDF to Word', href: '/pdf/pdf-to-word', studio: 'pdf' },
    { slug: 'pdf-to-jpg', label: 'PDF to JPG', href: '/pdf/pdf-to-jpg', studio: 'pdf' },
    { slug: 'jpg-to-pdf', label: 'JPG to PDF', href: '/pdf/jpg-to-pdf', studio: 'pdf' },
    { slug: 'protect', label: 'Protect PDF (AES-256)', href: '/pdf/protect', studio: 'pdf' },
    { slug: 'redact', label: 'Redact PDF', href: '/pdf/redact', studio: 'pdf' },
    { slug: 'sign', label: 'Sign PDF', href: '/pdf/sign', studio: 'pdf' },
  ],
  image: [
    { slug: 'compress-kb', label: 'Target KB Image Compressor', href: '/image/compress-kb', studio: 'image' },
    { slug: 'resize-dimensions', label: 'Resize Image Dimensions', href: '/image/resize-dimensions', studio: 'image' },
    { slug: 'passport-photo', label: 'Passport Photo Maker', href: '/image/passport-photo', studio: 'image' },
    { slug: 'format-convert', label: 'Image Format Converter', href: '/image/format-convert', studio: 'image' },
    { slug: 'metadata-cleaner', label: 'EXIF Metadata Cleaner', href: '/image/metadata-cleaner', studio: 'image' },
    { slug: 'crop-shape', label: 'Crop & Aspect Ratio', href: '/image/crop-shape', studio: 'image' },
    { slug: 'watermark-text', label: 'Text Watermark Tool', href: '/image/watermark-text', studio: 'image' },
  ],
  calc: [
    { slug: 'mortgage', label: 'Mortgage Calculator', href: '/calc/mortgage', studio: 'calc' },
    { slug: 'loan', label: 'Loan EMI Calculator', href: '/calc/loan', studio: 'calc' },
    { slug: 'compound-interest', label: 'Compound Interest Calculator', href: '/calc/compound-interest', studio: 'calc' },
    { slug: 'bmi', label: 'Adult BMI Calculator', href: '/calc/bmi', studio: 'calc' },
    { slug: 'calorie', label: 'Calorie & TDEE Calculator', href: '/calc/calorie', studio: 'calc' },
    { slug: 'scientific', label: 'Scientific Calculator', href: '/calc/scientific', studio: 'calc' },
    { slug: 'percentage', label: 'Percentage Calculator', href: '/calc/percentage', studio: 'calc' },
    { slug: 'unit-converter', label: 'Universal Unit Converter', href: '/calc/unit-converter', studio: 'calc' },
  ],
};

export function getRelatedFlagshipTools(
  studio: 'pdf' | 'image' | 'calc',
  currentToolId: string,
  limit = 5
): FlagshipToolLink[] {
  const list = FLAGSHIP_TOOL_DIRECTORY[studio] || [];
  const idx = list.findIndex((item) => item.slug === currentToolId);
  const rotated =
    idx >= 0 ? [...list.slice(idx + 1), ...list.slice(0, idx)] : list;
  return rotated.filter((item) => item.slug !== currentToolId).slice(0, limit);
}

export interface StudioEditorialGuideProps {
  studio: StudioGuideKey;
  onOpenGuide: (slug?: string) => void;
  calcTool?: string;
  toolName?: string;
  toolDescription?: string;
  onSelectTool?: (studio: 'pdf' | 'image' | 'calc', slug: string) => void;
}

export interface StudioHubGuideData {
  badge: string;
  heading: string;
  intro: string;
  guideSlug: string;
  guideLabel: string;
  highlights: { title: string; body: string }[];
  steps: string[];
  faqs: { q: string; a: string }[];
}

export const STUDIO_GUIDES: Record<StudioGuideKey, StudioHubGuideData> = {
  pdf: {
    badge: 'PDF & Office Documentation',
    heading: 'How Our 33-Tool PDF & Office Studio Works',
    intro:
      '31 of our 33 PDF & Office utilities—including Merge, Split, Compress, OCR, Redact, Sign, Repair, and Word/Excel/PowerPoint conversions—execute 100% locally inside your web browser memory so documents never leave your device. Only Protect PDF (256-bit AES encryption) and Owner PDF Decryption (requiring the document’s existing password) use encrypted HTTPS QPDF processing (up to 95 MB) and delete temporary files immediately upon download.',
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
        title: 'AES-256 Security, Redaction & Xref Repair',
        body: 'Protect confidential documents with 256-bit AES encryption, apply permanent flattened redactions, add visual signatures, or rebuild broken PDF cross-reference tables.',
      },
    ],
    steps: [
      'Choose any of the 33 utilities above (such as Merge PDF, Split PDF, Compress, Redact, Sign, or PDF to Word).',
      'Drag and drop one or more files into the dropzone. Page thumbnails and options render immediately.',
      'Adjust compression tier, page ranges, redaction boxes, or signatures in real time.',
      'Download your finished document cleanly with zero forced watermarks or page-count paywalls.',
    ],
    faqs: [
      {
        q: 'Can OCR extract text from scanned photos of printed pages?',
        a: 'Yes. The OCR PDF and PDF to Word tools run local Tesseract optical character recognition inside your browser to extract searchable text from image-only scans.',
      },
      {
        q: 'Which PDF tools upload files to a server?',
        a: 'Only Protect PDF (AES-256 encryption) and Owner PDF Decryption (requiring the document’s existing password) use our encrypted HTTPS QPDF endpoint (up to 95 MB), and temporary files are deleted immediately after response. All other 31 PDF & Office tools run 100% locally in your browser.',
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
        title: 'Clean Alpha Cutouts & Privacy Tools',
        body: 'Remove backgrounds via border flood-fill with edge feathering, clean shadowed paper signatures, strip hidden GPS EXIF tags, or watermark original artwork.',
      },
    ],
    steps: [
      'Select the exact utility you need, such as Target KB Compressor, Passport Photo Maker, Resize by Dimensions, or EXIF Metadata Stripper.',
      'Open your JPG, PNG, or WebP file directly from your computer or phone gallery (processed locally in memory).',
      'Fine-tune sliders (KB target, head zoom, crop ratio, or watermark opacity) using live real-time previews.',
      'Download the exact-sized image ready for portal submission, web publishing, or print.',
    ],
    faqs: [
      {
        q: 'How do I fit both my photo and signature under 50KB together?',
        a: 'Use the Merge Photo & Signature tool, select Vertical or Side-by-Side layout, enter your 50KB target limit, and download the combined portal-ready card.',
      },
      {
        q: 'Does EXIF Metadata Stripper remove hidden GPS location tags?',
        a: 'Yes. It inspects camera and GPS tags locally first and re-encodes a clean pixel canvas without APP1/EXIF blocks before download.',
      },
    ],
  },
  audio: {
    badge: 'Audio Mastering Documentation',
    heading: 'Precision Waveform Cutting, 320 kbps Encoding & EBU R128 Loudness',
    intro:
      'Audio Studio pairs real-time HTML5 Web Audio waveform visualization with an encrypted TLS 1.3 HTTPS FFmpeg processing pipeline (up to 95 MB per file), giving podcasters, voice-over artists, musicians, and educators studio-grade millisecond edits without installing heavyweight desktop DAWs. Trim spoken pauses or intro silence, convert lossless master recordings across MP3, WAV, FLAC, AAC, M4A, OGG, and OPUS, normalize podcast loudness to EBU R128 broadcast standards, extract clean soundtracks from MP4/MOV/MKV videos, and merge multi-clip episodes with smooth crossfades. Every temporary upload and exported track is isolated per session and purged automatically within 30 minutes.',
    guideSlug: 'audio-loudness-podcast-mastering-guide',
    guideLabel: 'Read Deep-Dive: EBU R128 Loudness & Podcast Mastering',
    highlights: [
      {
        title: 'Zoomable Peak Waveform Canvas',
        body: 'Inspect audio transients up to 5x horizontal zoom, drag green In and rose Out selection markers to millisecond precision, audition only the trimmed region or invert the selection to cut out coughs and dead air, and toggle playback instantly with Spacebar.',
      },
      {
        title: 'Lossless & High-Bitrate Codec Export',
        body: 'Convert cleanly between constant-bitrate MP3 (64 kbps to 320 kbps), uncompressed 16-bit PCM WAV, archival lossless FLAC, Apple-friendly AAC/M4A, OGG Vorbis, low-latency OPUS, and AIFF with selectable 22.05 kHz, 44.1 kHz, 48 kHz, and 96 kHz sample rates.',
      },
      {
        title: 'EBU R128 Loudness & Soft Limiting',
        body: 'Level quiet voice memos or uneven multi-guest recordings toward podcast targets (-16 LUFS stereo or -19 LUFS mono) while engaging a lookahead brickwall soft limiter (alimiter) that prevents harsh digital clipping above -1 dBTP.',
      },
      {
        title: 'Video Soundtrack Extraction',
        body: 'Drop MP4, MOV, MKV, or WebM video files up to 95 MB directly into Audio Studio to demux dialogue, lecture audio, or live performances into clean MP3, WAV, FLAC, or AAC tracks without re-rendering video frames.',
      },
      {
        title: 'Multi-Track Crossfade Merging & EQ',
        body: 'Stitch intros, main interview segments, and outros into a single continuous master with configurable crossfade durations, bass and treble shelving EQ, noise reduction, and independent tempo or semitone pitch tuning.',
      },
      {
        title: 'ID3 Metadata & Ephemeral Privacy',
        body: 'Write clean title, artist, album, track number, release year, and genre metadata tags directly into exported audio headers before distribution. No user accounts are required and temporary server files auto-purge within 30 minutes.',
      },
    ],
    steps: [
      'Drop any MP3, WAV, FLAC, M4A, OGG, OPUS, or MP4/MOV/MKV video file up to 95 MB into the upload zone (or record straight from your browser microphone).',
      'Inspect the rendered waveform at 1x to 5x zoom and drag the In/Out handles to Keep your highlighted selection or Remove an unwanted middle segment cleanly.',
      'Apply optional fade-in and fade-out curves, EBU R128 loudness normalization, bass/treble EQ, speed/pitch tuning, or target codec bitrate and sample rate.',
      'Update ID3 track metadata tags or append secondary clips in the Merger tab with smooth crossfade transitions when compiling full episodes.',
      'Click Export to process over encrypted HTTPS, audition the finished master inside the built-in player, and download your clean audio file immediately.',
    ],
    faqs: [
      {
        q: 'What happens if I boost quiet audio to 200% or 300% volume?',
        a: 'Our FFmpeg DSP chain automatically engages a lookahead soft limiter (alimiter) so loud speech transients stay cleanly below 0 dBFS instead of crackling or introducing hard digital clipping.',
      },
      {
        q: 'Should I export podcasts and music as 320 kbps MP3, 48 kHz WAV, or FLAC?',
        a: 'Use 16-bit 44.1 kHz or 48 kHz WAV PCM or lossless FLAC whenever you plan to perform further DAW editing or archival storage. For final podcast publishing and streaming distribution, 128 to 192 kbps MP3/AAC (speech) or 256 to 320 kbps MP3 (music) delivers transparent fidelity at a fraction of the file size.',
      },
      {
        q: 'Why does EBU R128 normalization sound more consistent than simple peak normalization?',
        a: 'Peak normalization scales the entire track based on a single loud clap or plosive, leaving average speech quiet. EBU R128 measures perceived integrated loudness in LUFS across the whole recording so episodes match Apple Podcasts, Spotify, and YouTube playback levels.',
      },
      {
        q: 'How long are uploaded audio files kept on the server?',
        a: 'Audio uploads and rendered exports are stored strictly on isolated temporary disk space to power waveform streaming and download, and automated sweeps purge all temporary files within 30 minutes.',
      },
      {
        q: 'Can I trim a track without degrading audio quality on every pass?',
        a: 'Yes. Start from a lossless WAV or FLAC source whenever possible, apply your trim, fades, and EQ in a single processing pass, and export once to your final delivery format to avoid generational lossy re-encoding.',
      },
    ],
  },
  video: {
    badge: 'Video Studio Documentation',
    heading: 'Video Trimming, 9:16 Vertical Shorts & H.264/WebM Compression',
    intro:
      'Edit, reframe, and optimize video clips directly inside your browser without installing multi-gigabyte desktop NLE software. Video Studio combines instant HTML5 timeline scrubbing with an encrypted TLS 1.3 HTTPS FFmpeg rendering pipeline (supporting MP4, MOV, MKV, WebM, and AVI clips up to 95 MB). Cut dead intros with frame-accurate precision, convert widescreen 16:9 footage into vertical 9:16 YouTube Shorts, Instagram Reels, or TikTok formats without stretching faces, tune H.264/WebM compression, export palette-dithered animated GIFs, and capture full-resolution PNG stills. Temporary uploads and rendered outputs are purged automatically within 30 minutes.',
    guideSlug: 'video-compression-codecs-guide',
    guideLabel: 'Read Deep-Dive: H.264, HEVC, WebM & CRF Compression',
    highlights: [
      {
        title: 'Crop, Blurred Backdrop, or Letterbox 9:16',
        body: 'Reframe 16:9 horizontal recordings into 9:16 vertical Shorts or 1:1 square posts using interactive horizontal Pan X/Y crop-to-fill, a soft Gaussian-blurred duplicate background layer, or classic clean letterboxing with zero geometric distortion.',
      },
      {
        title: 'Even-Dimension H.264 (yuv420p) Reliability',
        body: 'Every crop, pad, and scale filtergraph automatically enforces mod-2 even pixel dimensions and standard yuv420p chroma subsampling so exported MP4 videos play smoothly across iOS Safari, Android, WhatsApp, Discord, and social uploads.',
      },
      {
        title: 'Instant Frame Grabber & Live Filter Preview',
        body: 'Step backward and forward in fine increments (-0.1s / +0.1s), preview playback speed multipliers (0.5x to 2x) and brightness/contrast/saturation adjustments live in the HTML5 player, and snap crisp full-resolution PNG frames for thumbnails.',
      },
      {
        title: 'Two-Pass Palette Animated GIF Exporter',
        body: 'Convert short highlight clips and product demos into smooth animated GIFs using FFmpeg palettegen and paletteuse dithering, preserving clean UI gradients and readable text at compact web-ready file sizes.',
      },
      {
        title: 'CRF Quality-Targeted Web Compression',
        body: 'Shrink bulky phone MOV captures and screen recordings into fast-loading MP4 (H.264 + AAC with faststart moov atom) or WebM (VP9) deliverables optimized for email, Slack, documentation, and web embeds.',
      },
      {
        title: 'Clean Exports & 30-Minute Auto-Purge',
        body: 'Every exported video and GIF renders completely free of forced branding watermarks unless you intentionally add custom text. Files transmit over TLS 1.3 HTTPS and temporary storage auto-purges within 30 minutes.',
      },
    ],
    steps: [
      'Drop an MP4, MOV, MKV, WebM, or AVI clip (up to 95 MB) into Video Studio above to inspect duration, resolution, and live timeline playback.',
      'Set exact Trim Start and End markers using the timeline handles or -0.1s / +0.1s step controls to isolate the exact highlight segment.',
      'Choose your output aspect ratio (Original, 9:16 Vertical Shorts, 1:1 Square, or 16:9 Widescreen) and select Crop-to-Fill, Blurred Backdrop, or Letterbox framing.',
      'Optionally adjust playback speed, mute audio, tune compression quality, apply color filters, or capture a full-resolution PNG thumbnail frame.',
      'Render your final MP4, WebM, or palette-dithered animated GIF over encrypted HTTPS, preview the output, and download cleanly with zero watermarks.',
    ],
    faqs: [
      {
        q: 'Which 9:16 framing mode is best for gaming, screencasts, or podcast clips on Shorts?',
        a: 'Blurred Backdrop keeps 100% of wide slide decks, HUD overlays, or two-person podcast tables visible without cropping off side edges, while Crop-to-Fill with horizontal Pan X spotlights a single speaker fullscreen.',
      },
      {
        q: 'What is the difference between Fast Keyframe trim and Precise Re-encode trim?',
        a: 'Fast stream copy cuts instantaneously on existing GOP keyframe boundaries with zero re-encoding, while Precise Re-encode decodes and re-encodes around the exact start/end timestamp so your cut lands on the exact frame you selected.',
      },
      {
        q: 'Why do exported MP4 files play everywhere when other converters fail on iPhone or WhatsApp?',
        a: 'Mobile players strictly require H.264 video with yuv420p pixel format, even width/height dimensions, AAC audio, and a front-loaded moov atom (+faststart). Video Studio enforces all four automatically on every MP4 export.',
      },
      {
        q: 'How can I shrink a 60 MB phone video below a 10 MB or 25 MB upload limit?',
        a: 'Trim unnecessary lead-in seconds first, scale 4K footage down to 1080p or 720p, and export as H.264 MP4 with balanced CRF compression. Reducing resolution from 2160p to 720p cuts pixel count by 89% while keeping mobile playback sharp.',
      },
      {
        q: 'Are uploaded video clips stored permanently or shared?',
        a: 'No. Video uploads and rendered exports reside strictly on isolated ephemeral storage during processing and download, and are automatically purged within 30 minutes with no account tracking.',
      },
    ],
  },
  media: {
    badge: 'Multimedia Production Suite',
    heading: 'Unified Browser Audio & Video Editing Architecture',
    intro:
      'Switch seamlessly between our Video Studio timeline and Waveform Audio Workstation depending on your creative deliverable. Both studios share a unified encrypted TLS 1.3 HTTPS FFmpeg processing pipeline supporting media uploads up to 95 MB, giving podcasters, educators, social creators, and musicians clean browser-based production tools with automatic 30-minute temporary file purging and zero mandatory logins.',
    guideSlug: 'audio-bitrates-and-waveform-editing',
    guideLabel: 'Read Guide: Audio Bitrates & Mastering Formats',
    highlights: [
      {
        title: 'Millisecond Waveform & Frame Control',
        body: 'Zoom up to 5x into spoken or musical audio transients with interactive In/Out markers, or step frame-by-frame (-0.1s / +0.1s) through MP4, MOV, MKV, and WebM timelines to dial in exact edit points before rendering.',
      },
      {
        title: 'Multi-Format Audio & Video Codecs',
        body: 'Export studio-ready 320 kbps CBR MP3, uncompressed 16-bit PCM WAV, archival FLAC, AAC/M4A, OPUS, OGG Vorbis, VP9 WebM, universal H.264 MP4 (+faststart), and two-pass palette-dithered animated GIF loops.',
      },
      {
        title: '9:16 Vertical Shorts & EBU R128 Mastering',
        body: 'Reframe 16:9 widescreen footage into 9:16 mobile Shorts using Pan X crop-to-fill or Gaussian-blurred backdrops while mastering podcast voiceovers to -16/-19 LUFS with lookahead brickwall limiting.',
      },
      {
        title: 'Encrypted Ephemeral Media Processing',
        body: 'Every audio and video file travels over TLS 1.3 HTTPS to isolated session-UUID storage (up to 95 MB per file) and automated server sweeps purge all temporary uploads and exports within 30 minutes.',
      },
    ],
    steps: [
      'Choose Video Editor for frame-accurate timeline trimming, 9:16 vertical Shorts reframing, H.264/WebM compression, PNG frame grabs, or palette-dithered GIF loops.',
      'Choose Audio Editor for zoomed waveform cutting, 320 kbps MP3/WAV/FLAC conversion, EBU R128 loudness normalization, ID3 tag editing, or multi-track crossfade merging.',
      'Upload an MP4, MOV, MKV, or WebM video straight into Audio Editor anytime to demux and extract a clean soundtrack without re-encoding video frames.',
      'Use the studio switcher bar at the top to jump between Audio and Video pipelines cleanly without extra software.',
    ],
    faqs: [
      {
        q: 'Do exported videos or audio clips ever contain forced watermarks?',
        a: 'No. Every video clip, animated GIF, and audio track exports completely clean unless you explicitly enter custom overlay text.',
      },
      {
        q: 'Can I extract just the music or dialogue from a video clip?',
        a: 'Yes. Choose Audio Editor and drop your MP4, MOV, MKV, or WebM clip (up to 95 MB) to demux and export clean MP3, WAV PCM, FLAC, or AAC audio.',
      },
      {
        q: 'Why does Media Studio run FFmpeg on an ephemeral server instead of WebAssembly?',
        a: 'Multi-pass H.264 encoding, two-pass GIF palette generation, and EBU R128 loudnorm require SharedArrayBuffer/COOP headers and up to 1.5 GB of RAM in WASM, often crashing mobile tabs. Native server FFmpeg finishes reliably in seconds with 30-minute auto-purge.',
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
        title: 'Standard Adult Clinical Models',
        body: 'WHO/CDC adult BMI thresholds (ages 20+), Mifflin-St Jeor & revised Harris-Benedict BMR equations, Hodgdon & Beckett US Navy body fat logarithms, and Devine/Robinson/Miller/Hamwi ideal weights.',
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
        q: 'Are health and financial results professional medical or financial advice?',
        a: 'No. All calculator results are provided strictly for educational estimation. Consult a qualified physician, registered dietitian, licensed financial advisor, or CPA before making personal health or financial decisions.',
      },
    ],
  },
};

export interface ToolEditorialContent {
  summary: string;
  overview: string[];
  workedExample: {
    title: string;
    body: string;
  };
  steps: string[];
  tips: string[];
  faqs: { q: string; a: string }[];
  guideSlug: string;
  guideTitle: string;
}

export const TOOL_EDITORIAL_CONTENT: Record<string, ToolEditorialContent> = {
  // =========================================================================
  // 9 FLAGSHIP PDF TOOLS
  // =========================================================================
  merge: {
    summary:
      'Combine multiple PDF contracts, academic enclosures, scanned invoices, and multi-department reports into a single ordered document locally inside your browser—preserving original vector fonts, page orientations, and clickable links.',
    overview: [
      'When you merge separate PDF files using naive print-to-PDF workarounds, operating systems often flatten vector typography, re-compress embedded photographs, and force mixed landscape spreadsheets onto awkward portrait sheets. Our Merge PDF engine operates directly on the ISO 32000 PDF object graph inside browser memory via pdf-lib, copying intact page dictionaries, embedded font subsets, and vector graphics streams without rasterization.',
      'Because every byte stays inside your local browser tab, confidential legal bundles, visa application packets, and monthly tax receipts never leave your computer or phone. Portrait cover letters, A4 resumes, and US Letter landscape financial charts retain their exact native dimensions side by side in the combined file.',
    ],
    workedExample: {
      title: 'Practical Workflow: Building a 4-File Job or Visa Application Packet',
      body: 'Suppose a university or visa portal asks for one consolidated PDF under 5 MB containing your Cover Letter (1 page, Letter), Resume (2 pages, A4), Academic Transcripts (3 pages), and Recommendation Letter (1 page). Drop all four files into Merge PDF, drag the Cover Letter to position 1 and Resume to position 2, inspect the live page count (7 pages total), and export in under one second—keeping every line of resume text selectable for automated ATS scanners.',
    },
    steps: [
      'Drop two or more PDF documents into the upload zone or click to browse from your device.',
      'Drag files up or down into the exact reading sequence required for your final packet.',
      'Verify file order and page counts, then click Merge PDF to assemble the combined document locally.',
      'Download your unified PDF cleanly with zero brand watermarks or page-count limits.',
    ],
    tips: [
      'Mixed portrait and landscape pages preserve their exact native orientation automatically during merging.',
      'If your merged packet exceeds an email or portal MB ceiling, run the combined output through Compress PDF immediately afterward.',
      'Need to drop a blank page or rearrange individual pages inside the combined packet? Open Organize PDF or Split PDF next.',
    ],
    faqs: [
      {
        q: 'Does merging PDFs reduce text crispness or break hyperlinks?',
        a: 'No. Pages are copied structurally at the PDF object level rather than converted to images, so vector typography stays sharp at any zoom level.',
      },
      {
        q: 'How many PDF files can I combine at once?',
        a: 'There is no artificial count cap—merging runs locally in your browser RAM, easily handling dozens of reports or hundreds of pages on modern laptops and phones.',
      },
      {
        q: 'Are my merged PDF files uploaded to a cloud server?',
        a: 'Never. Merge PDF runs 100% client-side inside your browser tab memory and releases temporary data as soon as you reset or close the tab.',
      },
    ],
    guideSlug: 'pdf-compression-and-aes-security',
    guideTitle: 'Lossless PDF Compression, Repair & AES-256 Security Guide',
  },
  split: {
    summary:
      'Extract exact page ranges, separate individual invoices, or isolate key chapters from large multi-page PDF manuals directly inside your browser without altering layout fidelity or uploading private files.',
    overview: [
      'Large financial statements, textbook chapters, and scanned multi-client bundles frequently exceed email size caps or contain pages you are not permitted to share with an external recipient. Split PDF parses the source PDF’s page tree directly in browser memory and copies only the page objects and referenced resources (fonts, color spaces, images) belonging to your selected indices into a fresh, lightweight PDF container.',
      'Because unused images and fonts from excluded pages are omitted from the extracted output, splitting a 4-page signature packet out of a 120-page contract often shrinks file size by 95% immediately while keeping every extracted table, hyperlink, and vector line crisp.',
    ],
    workedExample: {
      title: 'Practical Workflow: Isolating Signature & Summary Pages from a 60-Page Lease',
      body: 'Imagine receiving a 60-page commercial agreement (14 MB) where your accountant only needs the Executive Summary (pages 1–3) and the Fee Schedule & Signature Block (pages 58–60). Open the file in Split PDF, enter the range "1-3, 58-60" (or click the exact page thumbnails visually), and export a clean 6-page PDF (~420 KB) ready to attach immediately without exposing unrelated appendices.',
    },
    steps: [
      'Load your multi-page PDF document into the workspace to preview total page count and page thumbnails.',
      'Choose either custom page-range extraction (such as 1-3, 5, 8-10) or split into individual page files.',
      'Confirm your selected pages and click Split PDF to build the extracted output locally.',
      'Download your standalone PDF or ZIP archive with zero forced watermarks.',
    ],
    tips: [
      'Double-check PDF reader page numbers versus printed footer numbers—title pages and tables of contents often offset printed page numbers by 2 to 4 pages.',
      'Splitting oversized PDFs before running OCR saves substantial time by recognizing only the pages that actually contain scanned text.',
      'Your original source PDF remains untouched on disk; every split produces a clean new copy.',
    ],
    faqs: [
      {
        q: 'Can I extract non-contiguous pages like pages 2, 7, and 11–14 into one file?',
        a: 'Yes. Specify comma-separated pages and hyphenated ranges (for example, 2, 7, 11-14) to compile just those sheets into a single clean PDF.',
      },
      {
        q: 'Does Split PDF work on confidential bank or tax PDFs privately?',
        a: 'Yes. Split PDF runs 100% locally in your web browser—no pages or account details ever leave your device.',
      },
      {
        q: 'Will extracted pages keep selectable text and original margins?',
        a: 'Yes. Page content streams and media boxes are preserved intact without rasterizing text into pictures.',
      },
    ],
    guideSlug: 'pdf-compression-and-aes-security',
    guideTitle: 'Lossless PDF Compression & Document Architecture Guide',
  },
  compress: {
    summary:
      'Shrink oversized PDF documents using structure-first Flate object-stream packing and metadata cleanup locally in your browser—keeping vector text, financial tables, and CAD lines crisp at 400% zoom.',
    overview: [
      'PDF bloat stems from two very different sources: structural overhead (uncompressed cross-reference tables, redundant embedded font dictionaries, incremental edit histories, and bulky XML metadata) and high-resolution embedded raster images. Destructive online compressors blur entire documents by converting sharp text pages into low-grade JPEGs, breaking accessibility and Ctrl+F text search.',
      'Our browser-local Compress PDF engine prioritizes structural Flate stream packing and redundant object removal first, preserving native vector glyphs and clickable links while trimming dead weight. When a PDF is dominated by large embedded photographs or flatbed scans, controlled compression tiers let you balance visual sharpness against strict email or government portal size caps.',
    ],
    workedExample: {
      title: 'Practical Workflow: Fitting a 6.4 MB Portfolio PDF Under a 2 MB Job Portal Cap',
      body: 'A design or engineering resume exported from desktop publishing tools often carries uncompressed object streams and hidden document history totaling 6.4 MB—triggering an instant rejection on recruitment portals capped at 2 MB. Load the file in Compress PDF, run Recommended compression to pack object streams cleanly while keeping typography vector-sharp, inspect the exact before/after KB savings readout, and step up to stronger compression only if additional reduction is needed.',
    },
    steps: [
      'Drop your PDF document into Compress PDF to measure its starting byte size.',
      'Select your preferred optimization tier (Recommended for crisp vector balance, or stronger tiers for tight portal caps).',
      'Run local compression inside browser memory and review the exact percentage and KB reduction.',
      'Download the optimized PDF and inspect zoom clarity before submitting.',
    ],
    tips: [
      'Office-exported reports, resumes, and invoices preserve 100% crisp vector text after Flate object-stream packing.',
      'If a scanned image-only PDF barely shrinks further, the embedded JPEGs are already heavily compressed; rescanning at 150–200 DPI grayscale yields much cleaner size savings.',
      'Always verify strict portal limits using a small safety margin (for example, aiming for 1.85 MB for a 2 MB cap) to avoid 1,000 vs. 1,024 byte rounding rejections.',
    ],
    faqs: [
      {
        q: 'Why did my 10-page scanned PDF shrink less than a 10-page Word-exported PDF?',
        a: 'Scanned pages are mostly pre-compressed JPEG bitmaps with minimal structural overhead, whereas Word and design exports carry uncompressed object dictionaries and duplicate font tables that Flate stream packing reduces dramatically.',
      },
      {
        q: 'Will Compress PDF break selectable text or hyperlinks?',
        a: 'No. Structure-first Flate packing preserves native text streams, bookmarks, and clickable annotations.',
      },
      {
        q: 'Is my PDF uploaded to a remote server during compression?',
        a: 'No. Compress PDF executes 100% locally in your browser memory—nothing is uploaded.',
      },
    ],
    guideSlug: 'pdf-compression-and-aes-security',
    guideTitle: 'Lossless PDF Compression & AES-256 Security Explained',
  },
  'pdf-to-word': {
    summary:
      'Convert digital or scanned PDF documents into editable Microsoft Word (DOCX) files locally in your browser—extracting structured paragraphs, reading order, and tables without uploading private drafts.',
    overview: [
      'PDF files store glyphs at fixed Cartesian X/Y page coordinates rather than reflowable document paragraphs. To reconstruct an editable Word (DOCX) file cleanly, our browser-local converter parses every page’s text stream via PDF.js, sorts glyphs into logical horizontal lines and reading blocks, detects paragraph spacing and heading scale jumps, and packages standards-compliant Office Open XML (ECMA-376) markup directly in memory.',
      'If your input PDF is a flat flatbed scan or camera capture with no embedded Unicode text layer, you can engage local Tesseract WebAssembly OCR so scanned pages are recognized optically on your own CPU before generating the editable DOCX file.',
    ],
    workedExample: {
      title: 'Practical Workflow: Updating an Old Resume When Only the Exported PDF Remains',
      body: 'Suppose your original Word resume was lost on an old laptop and you only have a 2-page PDF from last year. Open the PDF in PDF to Word: because it is a native digital export, every heading, bullet point, and experience date extracts cleanly in milliseconds into a fresh .docx file. Open the download in Microsoft Word or Google Docs to update your latest role without retyping a single line.',
    },
    steps: [
      'Drop your PDF document into PDF to Word (processed locally in browser memory).',
      'Inspect whether the document contains native digital text or requires OCR for scanned bitmap pages.',
      'Run the conversion to build a structured DOCX package locally on your device.',
      'Download the editable .docx file and fine-tune margins or custom desktop fonts in Word or LibreOffice.',
    ],
    tips: [
      'Native digital PDFs (exported from Word, Google Docs, or LaTeX) convert almost instantaneously with near-100% character fidelity.',
      'For tilted paper scans, straighten pages first in Rotate PDF to dramatically improve OCR line alignment.',
      'Complex multi-column brochures or overlapping magazine graphics may need light layout adjustments once opened in Word.',
    ],
    faqs: [
      {
        q: 'Why does a scanned PDF take longer to convert than a digital PDF?',
        a: 'Digital PDFs already contain Unicode character data that parses in milliseconds, whereas scanned PDFs must be rendered page-by-page and analyzed optically using local Tesseract OCR inside your browser.',
      },
      {
        q: 'Can I open the converted DOCX file in Google Docs or Apple Pages?',
        a: 'Yes. The exported file uses standard ECMA-376 DOCX packaging compatible with Microsoft Word, Google Docs, LibreOffice Writer, and Apple Pages.',
      },
      {
        q: 'Are confidential contracts uploaded during PDF to Word conversion?',
        a: 'No. Both native text extraction and Tesseract WebAssembly OCR run 100% locally inside your browser tab.',
      },
    ],
    guideSlug: 'office-pdf-conversion-ocr-guide',
    guideTitle: 'PDF to Word/Excel Conversion, OCR Layers & Fidelity Guide',
  },
  'pdf-to-jpg': {
    summary:
      'Render crisp, high-resolution JPEG or PNG images from every page of a PDF document locally inside your browser—ideal for presentation slides, social previews, mobile viewing, and image-only upload portals.',
    overview: [
      'Many web forms, messaging apps, slide decks, and exam portals accept only JPG or PNG images rather than multi-page PDF documents. Our PDF to JPG workspace uses Mozilla’s PDF.js vector rendering engine directly on an offscreen HTML5 Canvas inside your browser, rasterizing embedded vector typography, charts, and transparency blends cleanly at selectable scale factors.',
      'By controlling render resolution (such as 1.5x for compact web previews or 2x–3x for crisp 300 DPI print-ready diagrams) and baseline JPEG quality locally, you can extract either a single showcase page or batch-download every page inside a clean ZIP archive with zero cloud upload wait times.',
    ],
    workedExample: {
      title: 'Practical Workflow: Turning a 4-Page Infographic PDF into Crisp Slide Images',
      body: 'Imagine you received a 4-page vector architecture PDF and need Page 2 embedded cleanly inside a PowerPoint presentation and shared in Slack. Drop the PDF into PDF to JPG, choose High Quality (2x scale so small diagram labels stay crisp on Retina screens), export Page 2 directly as a sharp .jpg (or download all 4 pages as a ZIP), and drop it straight into your slide deck.',
    },
    steps: [
      'Open your PDF file in PDF to JPG to render instant page previews locally.',
      'Select your preferred output quality / resolution scale and choose all pages or specific sheets.',
      'Convert pages via your browser’s HTML5 Canvas acceleration.',
      'Save individual JPG images or download all rendered pages together as one organized ZIP archive.',
    ],
    tips: [
      'Use higher render scale (2x or 3x) when pages contain dense tables, small footnotes, or architectural line drawings.',
      'If an online portal enforces a strict 50KB or 100KB image cap on the exported page, run the resulting JPG through Target KB Compressor next.',
      'Processing runs strictly in browser RAM—private ID proofs, certificates, and bank pages never leave your device.',
    ],
    faqs: [
      {
        q: 'Why do thin lines or small text look blurry at low render scales?',
        a: 'Standard 1x PDF rendering maps 72 points per inch (screen resolution). Increasing the render scale to 2x (144 DPI) or 3x (216+ DPI) doubles or triples pixel density so fine typography stays razor-sharp.',
      },
      {
        q: 'Can I extract just one page from a 30-page PDF as a JPG?',
        a: 'Yes. Preview the rendered thumbnails and download only the individual page image you need without exporting the entire document.',
      },
      {
        q: 'Are any watermarks added to exported JPG pages?',
        a: 'Never. Every page renders identically to the source PDF with zero brand stamps.',
      },
    ],
    guideSlug: 'image-dpi-print-passport-guide',
    guideTitle: 'Image DPI vs Pixel Dimensions & Compression Tradeoffs Guide',
  },
  'jpg-to-pdf': {
    summary:
      'Combine JPG, PNG, and WebP photos, smartphone document scans, and receipts into a properly paginated A4 or US Letter PDF locally in your browser with customizable margins and page orientation.',
    overview: [
      'Submitting multiple loose smartphone photos of utility bills, academic mark sheets, or signed receipts via email creates disorganized attachments that print unpredictably across different paper sizes. JPG to PDF embeds your image buffers cleanly into standardized PDF page boxes (A4 210 x 297 mm, US Letter 8.5 x 11 in, or exact fit-to-image dimensions) locally inside browser memory via pdf-lib.',
      'Unlike tools that blindly stretch portrait phone captures across landscape pages, our converter preserves original aspect ratios, centers images cleanly inside optional white print margins, and lets you reorder sheets visually before exporting a single print-ready PDF.',
    ],
    workedExample: {
      title: 'Practical Workflow: Compiling 5 Phone-Captured Receipts into One Expense Report PDF',
      body: 'After a business trip, you have five vertical JPG photos of hotel and transit receipts captured on your phone. Drag all five into JPG to PDF, drag them into chronological order, select A4 Portrait with Small Margins so accounting staff can print cleanly on standard office paper, and export one single expense_receipts.pdf in under two seconds.',
    },
    steps: [
      'Select or drag-and-drop one or more JPG, PNG, or WebP images into the workspace.',
      'Drag thumbnails to arrange pages in the exact sequence you want readers to see.',
      'Pick your page size (A4, US Letter, or Auto Fit), portrait/landscape orientation, and margin padding.',
      'Click Convert to PDF and download your unified multi-page document locally.',
    ],
    tips: [
      'Choose "Auto Fit to Image" when building digital portfolios or comic/slide packs where you want zero white borders around edge-to-edge artwork.',
      'Choose "A4" or "US Letter" with margins when the recipient will print the PDF on physical office paper.',
      'If smartphone originals are 5 MB each, lightly compress or resize them in Image Studio first so the combined PDF stays fast to email.',
    ],
    faqs: [
      {
        q: 'Can I mix PNG screenshots and JPG camera photos in the same PDF?',
        a: 'Yes. JPG to PDF natively embeds both JPEG and PNG image streams into a single cohesive PDF document.',
      },
      {
        q: 'Does converting JPG to PDF rotate my photos sideways?',
        a: 'Modern browsers respect EXIF orientation when reading image dimensions; you can also verify orientation visually in the thumbnail grid before exporting.',
      },
      {
        q: 'Are my receipts or ID photographs uploaded to a server?',
        a: 'No. Every image is packaged into your PDF 100% locally inside your web browser.',
      },
    ],
    guideSlug: 'image-dpi-print-passport-guide',
    guideTitle: 'Image DPI, Print Sizing & Compression Guide',
  },
  protect: {
    summary:
      'Encrypt confidential PDF bank statements, tax returns, HR records, and legal contracts with standards-compliant 256-bit AES encryption (ISO 32000-2 / R6) via encrypted TLS 1.3 HTTPS QPDF processing.',
    overview: [
      'Legacy 40-bit or 128-bit RC4 PDF encryption schemes are obsolete and easily broken on consumer hardware. Standards-compliant 256-bit AES encryption (PDF Security Handler Revision 6, standardized in ISO 32000-2) encrypts every text stream, embedded font, and image object inside the file using NIST FIPS 197 AES-256 paired with hardened SHA-256/384/512 key derivation.',
      'Because battle-tested ISO 32000-2 R6 encryption requires native cryptographic tooling, Protect PDF transmits your file (up to 95 MB) exclusively over TLS 1.3 HTTPS to our isolated QPDF worker endpoint. Both the temporary input and encrypted output files are unlinked from server disk immediately upon download completion, and your chosen password is never logged or persisted.',
    ],
    workedExample: {
      title: 'Practical Workflow: Securing a Tax Return Packet Before Emailing Your Accountant',
      body: 'Standard email travels across multiple mail relays and often sits unencrypted in sent folders for years. Before attaching your annual tax PDF (3.8 MB), open Protect PDF, set a strong 14-character passphrase combining words, digits, and symbols, download the AES-256 encrypted copy, email the locked PDF normally, and share the passphrase over a separate channel such as SMS or a phone call.',
    },
    steps: [
      'Select the confidential PDF document you want to encrypt (up to 95 MB per file).',
      'Enter a strong, memorable security password (and store a copy in your password manager).',
      'Click Protect PDF to apply 256-bit AES encryption via QPDF over encrypted TLS 1.3 HTTPS.',
      'Download your encrypted PDF immediately and test opening it in your viewer to confirm the password prompt.',
    ],
    tips: [
      'Keep your password in a trusted password manager—true 256-bit AES encryption cannot be recovered if the password is lost.',
      'Never send the encrypted PDF and its password inside the exact same email thread; transmit the password out-of-band.',
      'Do not encrypt documents destined for ISO 19005 PDF/A long-term archival repositories, as PDF/A explicitly forbids encryption.',
    ],
    faqs: [
      {
        q: 'Which encryption algorithm does Protect PDF use?',
        a: 'Protect PDF uses QPDF to apply modern 256-bit AES encryption compliant with ISO 32000-2, compatible with Adobe Acrobat, Chrome, Edge, macOS Preview, and modern mobile PDF viewers.',
      },
      {
        q: 'How long are my file and password kept on the server?',
        a: 'Temporary input and output files are unlinked from server disk immediately when your encrypted download response finishes, and passwords are never logged or stored.',
      },
      {
        q: 'What is the maximum file size supported by Protect PDF?',
        a: 'Protect PDF supports PDF documents up to 95 MB per file over encrypted TLS 1.3 HTTPS.',
      },
    ],
    guideSlug: 'pdf-compression-and-aes-security',
    guideTitle: 'Lossless PDF Compression & 256-Bit AES Encryption Guide',
  },
  redact: {
    summary:
      'Permanently sanitize confidential bank account digits, tax IDs, phone numbers, home addresses, and private names from PDF documents locally in your browser—eliminating hidden copy-pasteable text underneath.',
    overview: [
      'Simply drawing an opaque black rectangle in a casual PDF markup tool creates a dangerous false sense of security: the underlying Unicode text operators remain completely intact in the PDF content stream, allowing anyone to drag-select, copy-paste, or search right through the black bar.',
      'Our browser-local Redact PDF workspace eliminates that leak by flattening and rasterizing redacted regions cleanly onto sanitized page surfaces inside your browser’s local memory. Because unredacted files never leave your computer, you can sanitize bank statements, ID proofs, medical records, and HR disclosures safely before sharing them externally.',
    ],
    workedExample: {
      title: 'Practical Workflow: Sharing Proof of Address Without Exposing Your Full Bank Balance',
      body: 'Suppose a landlord or verification portal asks for a recent bank statement solely to verify your name and residential address, not your account number or transaction balances. Load the PDF in Redact PDF, draw solid redaction boxes cleanly over the account digits, routing number, and transaction amounts on every page, apply redactions, and download the flattened copy. Open the download and run Ctrl+F for your account number to confirm zero matches remain.',
    },
    steps: [
      'Open your PDF document inside Redact PDF (100% browser-local—nothing is uploaded).',
      'Navigate to each page and draw opaque redaction boxes precisely over every confidential string or image region.',
      'Double-check headers, footers, and repeated account numbers across all pages, then apply redactions.',
      'Download the sanitized PDF and verify via text selection and Ctrl+F search that hidden data is completely gone.',
    ],
    tips: [
      'Always keep an untouched copy of your original document before saving a permanently redacted version.',
      'Check small page headers, footers, QR codes, and barcodes—sensitive ID numbers frequently repeat there.',
      'Verify every exported redaction by trying to highlight and copy across the blackened area in a PDF reader.',
    ],
    faqs: [
      {
        q: 'Can someone delete the black boxes in Adobe Acrobat or copy the text underneath?',
        a: 'No. Redact PDF flattens sanitized pages cleanly so original text strings inside redacted regions are permanently replaced rather than covered by removable annotations.',
      },
      {
        q: 'Are my unredacted documents uploaded to a remote server?',
        a: 'Never. Redact PDF executes 100% locally in your browser memory—unredacted originals never leave your device.',
      },
      {
        q: 'Does redacting a PDF also sanitize document metadata?',
        a: 'Rebuilding the sanitized output discards standard interactive form overlays; always verify document title properties if your workflow requires anonymous distribution.',
      },
    ],
    guideSlug: 'pdf-redaction-signing-archiving-guide',
    guideTitle: 'True PDF Redaction, Digital Signatures & PDF/A Archiving Guide',
  },
  sign: {
    summary:
      'Draw natural handwritten signatures, type clean cursive script, or stamp transparent signature PNGs onto PDF agreements, invoices, and permission forms 100% locally inside your browser.',
    overview: [
      'Printing a 3-page PDF solely to sign it with a ballpoint pen and scan it back wastes paper and degrades crisp digital typography into crooked gray scans. Our Sign PDF studio lets you place smooth vector-rendered or transparent PNG visual signatures, initials, printed names, and ISO dates directly onto exact page coordinates inside your browser without creating an account or uploading private contracts.',
      'Visual electronic signatures embedded directly in PDFs cover everyday Simple Electronic Signature workflows (such as offer letters, internship forms, rental renewals, and vendor approvals under frameworks like the U.S. ESIGN Act and EU eIDAS). When statutory filings require CA-backed cryptographic PKI digital certificates, confirm counterparty rules before submitting.',
    ],
    workedExample: {
      title: 'Practical Workflow: Signing a 4-Page Consulting NDA in Under 60 Seconds',
      body: 'Open the unsigned NDA PDF in Sign PDF, jump straight to Page 4, sketch your signature cleanly using a trackpad or touch screen (or upload your clean transparent signature PNG from Signature Resizer), resize it neatly above the Signature line, add your printed name and today’s date beside it, and download the signed PDF locally—keeping pages 1–3 razor-sharp and searchable.',
    },
    steps: [
      'Load your unsigned PDF contract or form into Sign PDF (100% browser-local).',
      'Create your signature by drawing smoothly, typing styled script, or uploading a transparent signature image.',
      'Position and resize the signature and optional date/name text accurately onto the signature line.',
      'Export and download your signed PDF cleanly with zero third-party platform branding.',
    ],
    tips: [
      'Dark blue or black ink stays crisp on both color screens and black-and-white office laser printers.',
      'Keep an unsigned backup copy of every agreement before saving your signed version.',
      'Need to sign a contract and then lock it before emailing? Run your signed output through Protect PDF (AES-256) next.',
    ],
    faqs: [
      {
        q: 'Is my drawn signature saved on rajvarshith.com servers?',
        a: 'No. Sign PDF runs 100% locally in your browser tab memory; neither your signature image nor your PDF document is ever uploaded or stored.',
      },
      {
        q: 'What is the difference between this visual e-signature and a PKI digital certificate?',
        a: 'Visual e-signatures embed your drawn or typed mark cleanly onto the PDF page for everyday agreements, whereas cryptographic PKI signatures bind an X.509 certificate hash issued by a Certificate Authority for tamper-evident statutory filings.',
      },
      {
        q: 'Can I sign multi-page PDFs on an iPhone or Android phone?',
        a: 'Yes. The signature pad supports smooth touch drawing on mobile phones and tablets without installing an app.',
      },
    ],
    guideSlug: 'pdf-redaction-signing-archiving-guide',
    guideTitle: 'PDF Redaction, Electronic vs Digital Signatures & Archiving Guide',
  },

  // =========================================================================
  // 7 FLAGSHIP IMAGE TOOLS
  // =========================================================================
  'compress-kb': {
    summary:
      'Compress JPG, PNG, and WebP photos strictly below exact file-size ceilings (20KB, 50KB, 100KB, or custom KB) locally in your browser using deterministic binary-search quantization and subtle edge sharpening.',
    overview: [
      'Government recruitment portals, university admissions, passport offices, and scholarship forms routinely enforce unforgiving KB limits—such as 20KB–50KB for portraits and 10KB–20KB for signatures—while simultaneously rejecting blurry or undersized thumbnails. Guessing JPEG quality numbers manually wastes time and still leaves bloated 60KB camera EXIF headers eating up your byte budget.',
      'Our browser-local Target KB Compressor first strips non-essential EXIF camera metadata via HTML5 Canvas re-encoding, then executes a binary-search quantization loop across JPEG quality factors to find the sharpest image that fits strictly under your target ceiling. If high megapixel dimensions still exceed a tight cap like 20KB, controlled bicubic downscaling paired with gentle 3 x 3 unsharp masking keeps eyes, glasses, and handwritten ink crisp.',
    ],
    workedExample: {
      title: 'Practical Workflow: Shrinking a 4.6 MB Smartphone Portrait Cleanly Under 50KB',
      body: 'Your phone camera saves a 3024 x 4032 px portrait at 4.6 MB, and an exam portal enforces a strict 50KB maximum. Open the photo in Target KB Compressor, set target to 47KB (leaving a 3KB safety buffer for 1,000 vs. 1,024 byte validator math), inspect the side-by-side preview and exact final size (e.g. 46.8 KB), and download your portal-ready .jpg in under one second.',
    },
    steps: [
      'Select your JPG, PNG, or WebP photograph directly from your computer or phone gallery.',
      'Click a quick preset (20KB, 50KB, 100KB, 200KB) or type your exact custom KB ceiling.',
      'Inspect the live visual preview and exact output byte size inside your browser.',
      'Download the clean compressed JPEG ready for immediate portal upload.',
    ],
    tips: [
      'Aim 2KB to 3KB below a portal’s strict ceiling (for example, 47KB for a 50KB limit) to prevent decimal vs. binary kilobyte rounding rejections.',
      'If a crisp signature compresses too small (e.g. 7KB when a form demands at least 10KB), use Increase Image Size in KB to pad safely without blurring pixels.',
      'Canvas re-encoding automatically strips hidden smartphone GPS coordinates and camera EXIF bloat.',
    ],
    faqs: [
      {
        q: 'Why does my 45KB photo still look sharp here compared to messaging app screenshots?',
        a: 'Stripping 30KB–100KB of invisible camera EXIF headers first dedicates virtually every kilobyte to facial pixels, while binary-search quality selection avoids over-compressing unnecessarily.',
      },
      {
        q: 'Are my personal portraits uploaded to a server during KB compression?',
        a: 'Never. Target KB Compressor runs 100% locally in your browser HTML5 Canvas memory.',
      },
      {
        q: 'What is the largest image recommended for browser-local compression?',
        a: 'Images up to roughly 50 MB work comfortably in local browser memory on modern desktops and phones.',
      },
    ],
    guideSlug: 'target-kb-exam-photos',
    guideTitle: 'Biometric Passport Photos & Target KB Compression Guide',
  },
  'resize-dimensions': {
    summary:
      'Resize images to exact pixel widths and heights or physical print units (centimeters, millimeters, inches at 200 or 300 DPI) locally inside your browser with aspect-ratio lock and clean interpolation.',
    overview: [
      'Whether you are preparing a 413 x 531 px (35 x 45 mm at 300 DPI) visa photo, a 1200 x 630 px Open Graph social banner, or uniform 800 x 800 px e-commerce thumbnails, exact pixel geometry prevents awkward platform cropping and layout shifts. Resize by Dimensions translates physical millimeter, centimeter, and inch specs into exact pixel targets using standard DPI multiplication: pixels = (mm / 25.4) x DPI.',
      'All bicubic canvas resampling runs strictly inside your browser without uploading files. Locking aspect ratio prevents stretched faces or squashed logos, while unlocking allows deliberate custom frame dimensions when a strict legacy portal requires exact width and height numbers.',
    ],
    workedExample: {
      title: 'Practical Workflow: Converting a 4000 x 3000 px Camera Photo to 35 x 45 mm at 300 DPI',
      body: 'An application form requests 3.5 cm x 4.5 cm at 300 DPI. Switching units to Centimeters and entering 3.5 cm width by 4.5 cm height at 300 DPI calculates exact dimensions of 413 x 531 pixels automatically—and embeds the matching 300 DPI JFIF print header so both automated pixel validators and local photo printers read the exact physical size.',
    },
    steps: [
      'Open your JPG, PNG, or WebP image directly in Resize by Dimensions.',
      'Choose your measurement unit (Pixels, Millimeters, Centimeters, or Inches) and DPI density (72, 200, or 300 DPI).',
      'Keep Aspect Ratio locked for proportional scaling (or crop first for a different ratio) and verify output dimensions.',
      'Export cleanly in JPG, PNG, or WebP directly from your browser.',
    ],
    tips: [
      'To change from landscape (4:3) to portrait (35:45) without stretching faces, crop to the target aspect ratio first in Crop Image before resizing.',
      'Avoid upscaling tiny thumbnails by 3x or 4x—resampling creates extra pixels mathematically but cannot invent missing facial or text detail.',
      'For web performance, resize hero images to match their maximum display width (such as 1200–1600 px) rather than serving raw 4000 px camera files.',
    ],
    faqs: [
      {
        q: 'How many pixels is 2 x 2 inches at 300 DPI?',
        a: 'Exactly 600 x 600 pixels (2 inches x 300 pixels per inch = 600 pixels on each side).',
      },
      {
        q: 'Does resizing in millimeters actually write the 300 DPI tag into the file?',
        a: 'Yes. Selecting 200 or 300 DPI embeds standard print-density metadata headers alongside the exact calculated pixel grid.',
      },
      {
        q: 'Does Resize by Dimensions work offline once the page loads?',
        a: 'Yes. All pixel resampling runs locally on your device’s HTML5 Canvas with zero server uploads.',
      },
    ],
    guideSlug: 'image-dpi-print-passport-guide',
    guideTitle: 'Image DPI vs Pixel Dimensions & Print Sizing Guide',
  },
  'passport-photo': {
    summary:
      'Create ICAO 9303 compliant 300 DPI biometric passport, visa, and exam photographs for India (35 x 45 mm), US (2 x 2 in), UK, EU Schengen, Canada, and Australia—including printable 4 x 6 and A4 sheets.',
    overview: [
      'Passport agencies and automated e-visa validators reject thousands of home portraits every day due to incorrect chin-to-crown proportions, crooked eye lines, dim shadows behind the ears, or wrong millimeter ratios. Our browser-local Passport Photo Maker pairs official country presets with an interactive biometric oval overlay so you can zoom, pan, and level your head geometry accurately before saving.',
      'Once aligned, you can download either a single 300 DPI digital file ready for online submission (such as DS-160, UPSC, or Schengen portals) or a tiled 4 x 6 inch / A4 print sheet with crisp cut guides—letting you print eight compliant photos at a local kiosk for pennies.',
    ],
    workedExample: {
      title: 'Practical Workflow: Generating Both a Digital US Visa Photo and an 8-Up Print Sheet',
      body: 'Stand one meter in front of a plain white wall facing soft window daylight with shoulders square and glasses removed. Upload the portrait into Passport Photo Maker, pick the US 2 x 2 inch (600 x 600 px at 300 DPI) preset, scale your head so chin-to-crown fills 55%–65% of the frame inside the guide oval, download the single 600 x 600 JPG for DS-160 upload, and export the 4 x 6 inch printable sheet for physical embassy copies.',
    },
    steps: [
      'Select your destination country or exam standard (India 35 x 45 mm, US 2 x 2 in, UK/EU, Canada 50 x 70 mm, or Australia).',
      'Open a clear front-facing portrait taken in even lighting against a plain light wall.',
      'Align eyes and crown cleanly inside the biometric guide overlay using zoom and position controls.',
      'Export either the single 300 DPI digital portrait or a tiled 4 x 6 / A4 print sheet.',
    ],
    tips: [
      'Remove eyeglasses for US, UK, and Australian passport applications to prevent automatic lens-glare rejections.',
      'When printing a 4 x 6 inch sheet at a photo kiosk, choose "Actual Size / Do Not Fit or Crop" so dimensions stay exact to the millimeter.',
      'Need a candidate Name & Date of Photograph (DoP) strip at the bottom for Indian exams? Run your portrait through Name & Date on Photo next.',
    ],
    faqs: [
      {
        q: 'Are my biometric passport portraits uploaded to any server?',
        a: 'Never. Passport Photo Maker processes every portrait 100% locally inside your web browser canvas memory.',
      },
      {
        q: 'Can I compress the exported passport photo to fit under 50KB for an exam portal?',
        a: 'Yes. After exporting your 35 x 45 mm 300 DPI portrait, pass it into Target KB Compressor at 47KB to stay safely under a 50KB cap.',
      },
      {
        q: 'How many 35 x 45 mm photos fit on one 4 x 6 inch print sheet?',
        a: 'Eight exact-scale 300 DPI photos tile cleanly across a single landscape 4 x 6 inch (1800 x 1200 px) postcard print with cut guides.',
      },
    ],
    guideSlug: 'image-dpi-print-passport-guide',
    guideTitle: 'ICAO 9303 Passport Specs, 300 DPI & Print Sheet Guide',
  },
  'format-convert': {
    summary:
      'Convert images effortlessly between JPG, PNG, and WebP locally inside your browser—choosing optimal compression quality, transparency handling, and baseline web or portal compatibility.',
    overview: [
      'Each web image format serves a distinct engineering role: baseline sRGB JPEG (.jpg) excels at photographic portraits and strict government portal uploads; lossless PNG (.png) preserves pixel-exact UI screenshots, logos, and transparent alpha channels; and WebP (.webp) trims 25%–34% off website image payloads while supporting both lossy photography and crisp transparency.',
      'Our Image Format Converter decodes your source bitmap natively in your browser and re-encodes directly into your chosen target format via HTML5 Canvas—automatically filling transparent regions with clean white when converting PNG or WebP logos into non-transparent JPEG so dark black boxes never appear behind transparent strokes.',
    ],
    workedExample: {
      title: 'Practical Workflow: Converting Downloaded WebP Product Shots to Universal JPG & PNG',
      body: 'Many modern websites save images as .webp files that older desktop software, PDF forms, or PowerPoint decks refuse to import. Drop those WebP files into Image Format Converter, select JPG (Quality 90%) for photographic scenes or PNG for transparent logos, and save universally compatible files locally in milliseconds.',
    },
    steps: [
      'Open your JPG, PNG, or WebP source image inside Image Format Converter.',
      'Pick your target format (JPG, PNG, or WebP) and adjust the quality slider for lossy exports.',
      'Verify live output size and transparency appearance directly in the preview.',
      'Download the converted file locally with zero server upload or watermarks.',
    ],
    tips: [
      'Always export baseline .jpg (not .webp or .png) for government, bank, and university photo portals unless the form explicitly states PNG.',
      'Choose PNG for handwritten signatures, technical diagrams, and brand marks where crisp solid edges and transparency matter.',
      'Choose WebP at 80%–85% quality when optimizing blog posts and landing pages for faster Core Web Vitals.',
    ],
    faqs: [
      {
        q: 'Why does converting a 50KB JPG into a PNG make the file 4x larger?',
        a: 'PNG uses lossless compression designed for flat graphics and text, whereas photographs contain subtle pixel noise across every gradient that compresses far more compactly in lossy JPEG or WebP.',
      },
      {
        q: 'What happens to a transparent background when converting PNG to JPG?',
        a: 'Because the JPEG specification has no alpha transparency channel, transparent pixels are flattened cleanly onto a solid white backdrop instead of turning black.',
      },
      {
        q: 'Is my image uploaded to a cloud server during format conversion?',
        a: 'No. Conversion runs 100% locally inside your web browser memory.',
      },
    ],
    guideSlug: 'image-dpi-print-passport-guide',
    guideTitle: 'JPEG vs PNG vs WebP Tradeoffs & DPI Guide',
  },
  'metadata-cleaner': {
    summary:
      'Inspect hidden EXIF camera make, lens settings, original capture timestamps, and exact GPS latitude/longitude coordinates embedded inside photos—and strip all metadata cleanly in one click locally.',
    overview: [
      'Every photograph captured on a smartphone or DSLR embeds an invisible APP1 EXIF header containing technical and personal telemetry: device model, serial details, editing software history, exact timestamp down to the second, and frequently exact GPS latitude, longitude, and altitude coordinates accurate to within a few meters of your home, office, or school.',
      'While some large social platforms strip EXIF on upload, classifieds sites, email attachments, messaging apps sent as "Document", forums, and PDF embeds often preserve every hidden byte. EXIF Metadata Viewer & Stripper parses binary EXIF tags locally so you can audit what is stored—then redraws pure pixel data onto a fresh HTML5 Canvas to emit a spotless image containing zero tracking metadata.',
    ],
    workedExample: {
      title: 'Practical Workflow: Scrubbing Home GPS Coordinates Before Listing an Item Online',
      body: 'Before posting photos of a bicycle or laptop on a public marketplace or forum, drop the camera JPG into EXIF Metadata Viewer & Stripper. Notice the detected GPS latitude/longitude and phone model listed in the inspection table, click Strip All Metadata, and download the cleaned image—reducing file size by ~40KB while keeping identical visual clarity and zero location leaks.',
    },
    steps: [
      'Drop any JPG, PNG, or WebP photograph into the local metadata inspector.',
      'Review detected EXIF tags including camera model, capture timestamp, orientation, and GPS coordinates.',
      'Click Strip Metadata to rebuild a clean pixel-only image without APP1/EXIF blocks.',
      'Download the privacy-sanitized photograph ready for safe public sharing.',
    ],
    tips: [
      'Always run photos of children, home interiors, personal IDs, or private workspaces through EXIF stripping before emailing or posting online.',
      'Re-checking your downloaded output in the inspector confirms zero GPS or device tags remain.',
      'Stripping bloated EXIF thumbnails also saves 20KB–100KB immediately, helping photos stay light for web uploads.',
    ],
    faqs: [
      {
        q: 'Does stripping EXIF metadata degrade the visible appearance of my photo?',
        a: 'Re-encoding at high quality (92%–95% JPEG or lossless PNG) keeps visual fidelity virtually indistinguishable while removing every invisible metadata header.',
      },
      {
        q: 'Are my photos uploaded so your server can read their GPS location?',
        a: 'Never. Both EXIF binary parsing and clean canvas re-export run 100% locally inside your browser tab.',
      },
      {
        q: 'Why does a screenshot show no EXIF tags?',
        a: 'Operating-system screenshots rarely embed camera or GPS APP1 headers—EXIF telemetry primarily originates from smartphone cameras, DSLRs, and digital scanners.',
      },
    ],
    guideSlug: 'client-side-wasm-privacy-architecture',
    guideTitle: 'Browser-Local Canvas & Hybrid Privacy Architecture Explained',
  },
  'crop-shape': {
    summary:
      'Crop unwanted distractions and frame photographs to exact standard aspect ratios (1:1 Square, 4:5 Portrait, 16:9 Widescreen, 9:16 Vertical Story, 4:3, 3:2, or Freehand) locally on an HTML5 Canvas.',
    overview: [
      'Strong framing transforms cluttered camera snapshots into clean thumbnails, profile avatars, and print-ready portraits. When platforms expect a specific aspect ratio—such as 16:9 for YouTube thumbnails, 4:5 for vertical social feeds, 1:1 for product grids, or 3:2 for standard photo prints—uploading mismatched ratios triggers blind automated center-cropping that often slices off heads or captions.',
      'Our Crop Image & Aspect Ratio workspace renders an interactive crop box directly over your local canvas with exact ratio locks and pixel-coordinate readouts. Cropping discards only the outside margins without stretching pixels, preserving crisp native resolution inside your chosen frame.',
    ],
    workedExample: {
      title: 'Practical Workflow: Framing a 4:3 Landscape Photo into a 16:9 Thumbnail and 1:1 Avatar',
      body: 'Starting from a single 4000 x 3000 px product photograph, select the 16:9 Landscape preset, slide the crop box slightly upward to keep the subject centered on the rule-of-thirds line, and export a clean 4000 x 2250 px widescreen banner. Reset the box to 1:1 Square and export a matching 3000 x 3000 px catalog thumbnail from the exact same original without distorting proportions.',
    },
    steps: [
      'Load your JPG, PNG, or WebP photograph into the interactive crop canvas.',
      'Choose a locked aspect ratio (1:1, 4:5, 16:9, 9:16, 4:3, 3:2, 2:3) or Freehand selection.',
      'Drag corners and reposition the framing box to isolate your subject cleanly.',
      'Click Export to download the cropped image at full native pixel resolution.',
    ],
    tips: [
      'Crop to your target aspect ratio BEFORE resizing to exact pixel dimensions so faces and typography never stretch.',
      'Use 4:5 Portrait for tall vertical social cards and 16:9 Landscape for video thumbnails and presentation slides.',
      'Need a circular avatar or soft card corners instead of a sharp rectangle? Try Circle Crop or Round Image Corners.',
    ],
    faqs: [
      {
        q: 'Does cropping reduce the sharpness of the area I keep?',
        a: 'No. Cropping trims away outer pixels without resizing or blurring the pixels inside your selection box.',
      },
      {
        q: 'Which aspect ratio should I pick for YouTube thumbnails and blog hero images?',
        a: '16:9 Landscape is the universal standard for YouTube thumbnails (1280 x 720 px) and modern widescreen blog covers.',
      },
      {
        q: 'Are cropped photos uploaded to any server?',
        a: 'No. All cropping runs 100% locally in browser HTML5 Canvas memory.',
      },
    ],
    guideSlug: 'image-dpi-print-passport-guide',
    guideTitle: 'Image Aspect Ratios, DPI & Print Preparation Guide',
  },
  'watermark-text': {
    summary:
      'Protect original photography, architectural drafts, sample ID copies, and client proofs by stamping customizable text watermarks or repeated diagonal tiled notices 100% locally in your browser.',
    overview: [
      'Photographers sending unpaid client previews, real-estate agents sharing listing shots, and individuals submitting photocopy scans of identity cards ("For Rental Verification Only — Dec 2026") rely on clear watermarks to discourage unauthorized reuse. Placing a subtle corner stamp protects attribution cleanly, while a semi-transparent diagonal tiled pattern across the frame prevents simple edge cropping.',
      'Our Add Watermark & Text workspace renders crisp anti-aliased typography directly onto your image’s local HTML5 Canvas with real-time controls for font size, opacity, angle, color contrast, and layout mode (single corner, centered stamp, or repeated diagonal grid)—keeping your unwatermarked originals strictly on your own device.',
    ],
    workedExample: {
      title: 'Practical Workflow: Marking a Scanned ID Copy for Safe Purpose-Limited Submission',
      body: 'When a hotel or telecom provider requests an ID copy, open the scan in Add Watermark & Text, type "COPY FOR TELECOM KYC ONLY — DEC 2026", pick Diagonal Tiled mode at 25%–30% dark gray opacity so the ID details remain completely legible to the clerk while preventing reuse elsewhere, and download the watermarked JPG locally.',
    },
    steps: [
      'Open your photograph, design mockup, or scanned document copy locally in your browser.',
      'Type your copyright notice, brand handle, or purpose-limited stamp text.',
      'Select layout placement (Diagonal Tiled, Center, or Corner) and fine-tune font size, color, and opacity.',
      'Download the watermarked image cleanly—your original file stays untouched on disk.',
    ],
    tips: [
      'Use 20%–35% opacity for diagonal tiled watermarks so proofs remain enjoyable to review while still discouraging casual cropping.',
      'Add a subtle light or dark text color matching the opposite brightness of your photo background for consistent legibility.',
      'Always keep an unwatermarked master copy before applying irreversible canvas text stamps.',
    ],
    faqs: [
      {
        q: 'Can someone simply erase my text watermark cleanly once exported?',
        a: 'The watermark is flattened directly into the raster image pixels on export rather than stored as a removable text layer.',
      },
      {
        q: 'Does rajvarshith.com add its own brand logo alongside my watermark?',
        a: 'Never. Only the exact text you type appears on your exported image.',
      },
      {
        q: 'Are client proofs or scanned ID copies uploaded during watermarking?',
        a: 'No. Everything executes 100% locally inside your browser tab memory.',
      },
    ],
    guideSlug: 'client-side-wasm-privacy-architecture',
    guideTitle: 'Browser-Local Canvas Privacy Architecture Explained',
  },
  // =========================================================================
  // 8 FLAGSHIP CALCULATOR TOOLS
  // =========================================================================
  mortgage: {
    summary:
      'Calculate fixed-rate monthly Principal & Interest (P&I) mortgage payments, property taxes, homeowners insurance (PITI), total lifetime interest, and complete year-by-year amortization schedules locally in your browser.',
    overview: [
      'A fixed-rate home mortgage amortizes your financed principal using the standard French annuity equation: M = P x [r(1 + r)^n] / [(1 + r)^n - 1], where P is the loan amount (home price minus down payment), r is the monthly interest rate (annual nominal rate / 12), and n is the total number of monthly payments (years x 12). When interest equals 0%, the payment reduces cleanly to P / n.',
      'During the early years of a 30-year mortgage, interest accrues on a large unpaid balance—so 75% to 86% of every early monthly check goes purely toward interest rather than home equity. Reviewing the year-by-year amortization table reveals your exact tipping point when monthly principal reduction finally overtakes interest, helping you compare 15-year vs. 30-year terms and budget realistic PITI housing costs (including annual property tax and insurance).',
    ],
    workedExample: {
      title: 'Worked Example: $400,000 Home with 20% Down ($320,000 Loan) at 6.5% Fixed',
      body: 'With a $320,000 financed principal at 6.5% nominal interest (r = 0.0054167/month): a 30-year fixed term (360 months) yields a monthly P&I payment of $2,022.62 and $408,142.36 in total lifetime interest. Switching to a 15-year fixed term (180 months) raises monthly P&I by $764.92 to $2,787.54, yet slashes lifetime interest to $181,757.87—saving $226,384.49 over the life of the loan.',
    },
    steps: [
      'Enter the home purchase price, down payment (dollar amount or percentage), loan term in years, and nominal annual interest rate.',
      'Optionally add annual property tax and homeowners insurance to inspect full monthly PITI housing cash flow.',
      'Review monthly payment breakdown, lifetime interest ratio, and the interactive year-by-year amortization balance schedule.',
      'Test alternative terms (such as 15, 20, or 30 years) or higher down payments to compare lifetime interest savings.',
    ],
    tips: [
      'Putting at least 20% down on conventional US mortgages typically eliminates Private Mortgage Insurance (PMI), lowering monthly obligations further.',
      'Remember that quoted lender APR rolls origination fees and discount points into an annualized comparison rate, whereas the nominal interest rate drives base P&I.',
      'All outputs are educational estimates and do not replace a formal Loan Estimate from a licensed mortgage lender.',
    ],
    faqs: [
      {
        q: 'Why does almost all of my first mortgage payment go toward interest?',
        a: 'Monthly interest is computed strictly on your remaining unpaid principal. On Month 1 your balance is at its maximum, so interest absorbs the largest share before steadily shrinking as principal declines.',
      },
      {
        q: 'Does this calculator include closing costs, HOA dues, or PMI?',
        a: 'It models Principal, Interest, Property Tax, and Homeowners Insurance (PITI). Budget separately for HOA fees, PMI (if under 20% down), and closing costs based on your local lender disclosure.',
      },
      {
        q: 'Are my home price and financing inputs transmitted to a server?',
        a: 'No. Every calculation executes 100% locally in JavaScript inside your browser.',
      },
    ],
    guideSlug: 'mortgage-amortization-and-compound-interest',
    guideTitle: 'Mortgage Amortization Schedules & Loan EMI Math Explained',
  },
  loan: {
    summary:
      'Compute exact monthly Equated Monthly Installments (EMI), total interest paid, principal-to-interest ratios, and full payoff schedules for personal, education, equipment, or small-business loans.',
    overview: [
      'Installment loans—whether personal debt consolidation loans, student loans, or fixed-rate business financing—use reducing-balance amortization so every monthly payment stays constant while the unpaid principal declines steadily to zero on the final installment. The exact monthly EMI follows M = P x [r(1 + r)^n] / [(1 + r)^n - 1], with monthly interest accrued solely on the prior month’s remaining balance.',
      'Evaluating a loan strictly by its monthly installment can hide steep borrowing costs: stretching a $25,000 loan from 36 months to 72 months cuts the monthly bill nearly in half, yet more than doubles total interest paid. Inspecting both total repayment and the interest share in our Loan Calculator exposes true borrowing cost immediately before signing any promissory note.',
    ],
    workedExample: {
      title: 'Worked Example: $25,000 Personal Loan at 9.5% APR (3 Years vs. 5 Years)',
      body: 'At 9.5% annual interest (monthly rate r = 0.0079167), a 36-month term produces a monthly EMI of $800.82 with $3,829.66 in total interest ($28,829.66 repaid). Extending the exact same $25,000 loan to 60 months lowers monthly EMI to $525.05—saving $275.77/month—but raises total interest to $6,502.79 (nearly 70% more interest overall).',
    },
    steps: [
      'Enter your total borrowed principal amount, annual nominal interest rate (APR %), and repayment duration.',
      'Inspect the computed monthly EMI, total interest payable, and total amount repaid immediately.',
      'Review the amortization breakdown to see how quickly principal drops each year.',
      'Compare shorter terms or lower interest rates side by side to gauge total savings.',
    ],
    tips: [
      'Check whether your lender charges an upfront origination fee (often 1%–6% deducted from proceeds) or prepayment penalty before comparing offers.',
      'Even modest extra monthly principal payments on a reducing-balance loan immediately cut all future interest on that retired balance.',
      'Results are illustrative mathematical estimates and do not constitute lending or financial advice.',
    ],
    faqs: [
      {
        q: 'What is the difference between reducing-balance EMI and flat-rate interest?',
        a: 'Reducing-balance loans charge interest only on the remaining unpaid principal each month (standard banking method modeled here), whereas flat-rate quotes calculate interest on the full original principal every year—making the true effective APR nearly twice as high.',
      },
      {
        q: 'Does the Loan Calculator handle 0% interest promotional financing?',
        a: 'Yes. Entering 0% interest safely divides principal evenly across the exact number of months without division-by-zero errors.',
      },
      {
        q: 'Is any loan data saved or shared?',
        a: 'No. All calculations run 100% client-side inside your browser tab.',
      },
    ],
    guideSlug: 'mortgage-amortization-and-compound-interest',
    guideTitle: 'Loan EMI Formulas & Reducing-Balance Amortization Explained',
  },
  'compound-interest': {
    summary:
      'Model long-term lump-sum and recurring monthly SIP/401(k) investment growth across annual, quarterly, monthly, and daily compounding frequencies—comparing total contributions versus exponential interest earned.',
    overview: [
      'Compound interest accelerates long-term savings because each period’s earned interest is reinvested and generates returns of its own. Our simulator combines two textbook wealth equations simultaneously: lump-sum compounding FV = P x (1 + r / m)^(m x t) plus a recurring contribution series (Ordinary Annuity or Annuity Due) so you can inspect exactly how consistent monthly deposits build alongside an initial starting balance.',
      'Comparing nominal APR against effective APY = (1 + r / m)^m - 1 clarifies why monthly or daily compounding slightly edges out annual compounding, while toggling conservative real returns (adjusting nominal returns for expected inflation via the Fisher equation) lets you view projected wealth realistically in today’s purchasing power.',
    ],
    workedExample: {
      title: 'Worked Example: $10,000 Starting Balance + $500/Month for 20 Years at 8% Nominal',
      body: 'Starting with $10,000 and investing $500 every month for 20 years (240 months) totals $130,000 in out-of-pocket contributions. At an illustrative 8.0% annual return compounded monthly, the initial $10,000 grows to $49,268.03 and the monthly contributions accumulate to $294,510.21—reaching $343,778.24 total, where over 62% ($213,778.24) comes purely from compound growth.',
    },
    steps: [
      'Enter your starting principal, recurring monthly deposit amount, investment horizon in years, and expected annual return rate.',
      'Select compounding frequency (Annually, Semi-Annually, Quarterly, Monthly, or Daily).',
      'Inspect the final projected balance, total principal contributed, total interest earned, and year-by-year growth progression.',
      'Test a lower real-return rate (such as 5% instead of 8%) to inspect inflation-adjusted purchasing power.',
    ],
    tips: [
      'Time horizon dominates rate chasing: starting 5 years earlier often produces a larger ending balance than increasing monthly deposits later.',
      'Subtract expected annual fund expense ratios from your return rate to keep projections realistic.',
      'Real equity and bond markets fluctuate year to year; treat constant-rate projections as educational benchmarks rather than guaranteed returns.',
    ],
    faqs: [
      {
        q: 'Why does monthly compounding earn more than annual compounding at the same 8% rate?',
        a: 'Monthly compounding credits interest twelve times per year (0.6667% per month) so early months’ interest starts earning its own interest immediately, raising the effective APY from 8.00% to 8.30%.',
      },
      {
        q: 'How can I account for inflation inside the Compound Interest Calculator?',
        a: 'Enter an inflation-adjusted real return rate using the Fisher equation: r_real = ((1 + nominal) / (1 + inflation)) - 1 (for example, ~4.85% real return for 8% nominal and 3% inflation).',
      },
      {
        q: 'Are my savings figures uploaded anywhere?',
        a: 'No. Every projection runs strictly inside local browser JavaScript.',
      },
    ],
    guideSlug: 'compound-interest-retirement-math-guide',
    guideTitle: 'Compound Interest, APY vs APR & Inflation-Adjusted Retirement Math',
  },
  bmi: {
    summary:
      'Compute Adult Body Mass Index (ages 20+) using exact WHO and CDC Metric (kg/m²) or US Imperial (703 x lb/in²) formulas—paired with healthy reference weight ranges and transparent clinical screening context.',
    overview: [
      'Body Mass Index (BMI) is a widely used adult population screening ratio comparing weight to height squared: BMI = weight (kg) / [height (m)]^2 in metric units, or 703 x weight (lb) / [height (in)]^2 in US Imperial units. Under World Health Organization (WHO) and U.S. CDC guidelines for adults aged 20 and older, values below 18.5 are categorized as Underweight, 18.5 to 24.9 as Normal/Healthy Weight, 25.0 to 29.9 as Overweight, and 30.0 or higher as Obesity.',
      'Because BMI measures total body mass rather than directly measuring body fat percentage, bone mass, or waist fat distribution, it should always be interpreted as an educational starting point alongside medical context. Crucially, fixed adult BMI categories do NOT apply to children or teenagers under age 20—pediatric BMI must be plotted on CDC/WHO age-and-sex percentile charts by a healthcare professional.',
    ],
    workedExample: {
      title: 'Worked Adult Example: 175 cm (5 ft 9 in) Adult Weighing 72 kg (158.7 lb)',
      body: 'Convert height to meters: 175 cm = 1.75 m. Square the height: 1.75 x 1.75 = 3.0625 m². Divide weight by squared height: 72 / 3.0625 = 23.51 kg/m², placing this adult comfortably inside the WHO 18.5–24.9 reference range (corresponding to roughly 56.7 kg to 76.3 kg for a 175 cm height).',
    },
    steps: [
      'Choose Metric (kg & cm) or US Imperial (lb & ft/in) units.',
      'Enter an adult’s height and body weight (ages 20 and older).',
      'Inspect the computed BMI score, WHO/CDC adult category, and corresponding healthy weight range for your height.',
      'Review clinical limitations and discuss personalized health goals with a licensed physician.',
    ],
    tips: [
      'Strength athletes with high lean muscle mass may register above 25.0 BMI despite low body fat; pair BMI with waist circumference or Body Fat % estimates.',
      'Children and teens aged 2–19 require age-and-sex BMI-for-age percentile evaluation from a pediatrician, never adult cutoffs.',
      'This tool is strictly educational and does not diagnose medical conditions or replace physician advice.',
    ],
    faqs: [
      {
        q: 'Can I use this adult BMI calculator for a child or teenager under 20?',
        a: 'No. Because healthy body fat levels change rapidly with age and biological sex during growth, pediatricians evaluate ages 2–19 strictly via CDC/WHO BMI-for-age percentile curves rather than fixed adult cutoffs.',
      },
      {
        q: 'Why does BMI not account for muscle vs. fat directly?',
        a: 'BMI uses only height and total scale weight, making it fast and consistent for population screening, but unable to separate dense skeletal muscle from adipose tissue.',
      },
      {
        q: 'Is my height or weight data sent to a server?',
        a: 'Never. All health calculators run 100% locally in your browser with zero data transmission.',
      },
    ],
    guideSlug: 'bmi-tdee-health-calculators-guide',
    guideTitle: 'Adult BMI, Mifflin-St Jeor BMR & TDEE Energy Math Guide',
  },
  calorie: {
    summary:
      'Estimate daily maintenance calories (TDEE), Basal Metabolic Rate (BMR) via Mifflin-St Jeor, and educational calorie deficit or surplus benchmarks locally in your browser.',
    overview: [
      'Total Daily Energy Expenditure (TDEE) estimates how many kilocalories (kcal) an adult burns across a typical 24-hour day—combining resting Basal Metabolic Rate (BMR), daily walking and occupational movement, structured workouts, and food digestion. Our Calorie & TDEE Calculator starts with the clinically validated Mifflin-St Jeor equation—Male BMR = 10W + 6.25H - 5A + 5 and Female BMR = 10W + 6.25H - 5A - 161 (weight W in kg, height H in cm, age A in years)—and multiplies BMR by standard activity factors from Sedentary (1.20) to Extra Active (1.90).',
      'Because predictive equations represent population averages with roughly ±10% individual metabolic variation, treat TDEE outputs as an educational starting reference rather than a rigid medical prescription. Sustainable nutrition adjustments typically stay modest (for example, 300–500 kcal below maintenance) and should be reviewed with a doctor or registered dietitian, especially if you have underlying health conditions.',
    ],
    workedExample: {
      title: 'Worked Adult Example: 30-Year-Old Female, 165 cm, 62 kg, Lightly Active (1.375)',
      body: 'Step 1 — Mifflin-St Jeor BMR: (10 x 62) + (6.25 x 165) - (5 x 30) - 161 = 620 + 1,031.25 - 150 - 161 = 1,340.25 kcal/day. Step 2 — Apply Lightly Active multiplier (1.375 for 1–3 light workouts/week): TDEE = 1,340.25 x 1.375 = ~1,843 kcal/day maintenance estimate.',
    },
    steps: [
      'Select Metric (cm/kg) or US Imperial (ft-in/lb) units and enter age, biological sex (for formula coefficient), height, and weight.',
      'Choose the activity tier that honestly reflects both your daily job movement and weekly structured exercise.',
      'Review estimated BMR, daily maintenance TDEE, and illustrative mild deficit/surplus reference bands.',
      'Consult a registered dietitian or physician before adopting significant dietary changes.',
    ],
    tips: [
      'Most desk workers who train 30–45 minutes three times per week match "Lightly Active (1.375)" more closely than "Very Active".',
      'Avoid extreme calorie deficits that compromise energy, micronutrients, or lean muscle preservation.',
      'All outputs are educational estimations only and never constitute clinical medical or dietary advice.',
    ],
    faqs: [
      {
        q: 'Why does the calculator ask for biological sex?',
        a: 'The Mifflin-St Jeor resting metabolic equation uses empirically derived constant offsets (+5 for males, -161 for females) reflecting average lean-mass differences in clinical reference cohorts.',
      },
      {
        q: 'What is the difference between BMR and TDEE?',
        a: 'BMR is the energy your body uses purely at complete rest to sustain vital organs, whereas TDEE adds movement, exercise, and digestion on top of BMR to estimate total daily maintenance calories.',
      },
      {
        q: 'Are my health inputs stored on rajvarshith.com?',
        a: 'No. Everything executes 100% locally in client-side JavaScript and disappears when you close the tab.',
      },
    ],
    guideSlug: 'bmi-tdee-health-calculators-guide',
    guideTitle: 'Adult BMI, Mifflin-St Jeor BMR & TDEE Energy Math Guide',
  },
  scientific: {
    summary:
      'Evaluate multi-step algebraic expressions, DEG/RAD trigonometry, natural and base-10 logarithms, powers, real odd roots, factorials, and constants with a dual-line scientific LCD and local calculation log.',
    overview: [
      'Basic four-function calculators force you to jot intermediate values on scrap paper and lose precision to premature rounding. Our Scientific & Basic Calculator features a dual-line expression display that preserves full operator precedence (PEMDAS/BODMAS), nested parentheses, memory recall, trigonometric functions (sin, cos, tan and inverses) in both Degrees and Radians, logarithms (ln, log10), exponentials, and factorials.',
      'Under the hood, the evaluator guards classic floating-point pitfalls—cleaning display artifacts like 0.1 + 0.2, checking domain boundaries on negative logarithms and division by zero, supporting real-number odd roots of negative values (such as cube root of -27 = -3), and keeping a clickable local session log right inside your browser.',
    ],
    workedExample: {
      title: 'Worked Example: Checking Right-Triangle Hypotenuse & Compound Growth Factor',
      body: 'In DEG mode, evaluate sin(30) * 120 -> 0.5 * 120 = 60 cleanly. Switch to powers and roots to verify a 3-4-5 right triangle via sqrt(3^2 + 4^2) = 5, or verify an exact 10-year 7% growth multiplier via (1 + 0.07)^10 = 1.967151357—all stored in the local Calculation Log so you can audit every step.',
    },
    steps: [
      'Verify the DEG / RAD toggle at the top before evaluating any trigonometric function.',
      'Type directly from your physical keyboard or click scientific keypad keys to build nested expressions.',
      'Press Enter or = to evaluate with full IEEE 754 precision and log the expression locally.',
      'Use Ans, parentheses, or history entries to chain multi-step physics, chemistry, or engineering calculations.',
    ],
    tips: [
      'Always double-check DEG vs. RAD mode: sin(30) equals 0.5 in Degrees, but -0.98803 in Radians.',
      'Use explicit parentheses around negative bases raised to powers—for example, (-3)^2 = 9 whereas -3^2 = -9 under standard operator precedence.',
      'Use keyboard shortcuts (digits, +, -, *, /, Enter, Backspace, Escape) for rapid desktop computation.',
    ],
    faqs: [
      {
        q: 'Does this scientific calculator follow standard PEMDAS / BODMAS order of operations?',
        a: 'Yes. Parentheses, exponents, multiplication/division, and addition/subtraction evaluate strictly in standard mathematical order.',
      },
      {
        q: 'Why does 0.1 + 0.2 display cleanly as 0.3 here?',
        a: 'Our formatter applies precision sanitization on IEEE 754 binary floating-point outputs so harmless representation dust (0.30000000000000004) never clutters your display.',
      },
      {
        q: 'Can I use this scientific calculator offline?',
        a: 'Yes. Once loaded, all expression parsing and math run 100% locally in your browser.',
      },
    ],
    guideSlug: 'math-statistics-percentage-guide',
    guideTitle: 'Math Precision, Scientific Notation & Statistics Guide',
  },
  percentage: {
    summary:
      'Solve X% of Y, "X is what percent of Y?", and relative percentage increase/decrease calculations instantaneously in your browser—avoiding percentage-point and reverse-discount traps.',
    overview: [
      'Everyday pricing, tax bills, analytics dashboards, and salary negotiations constantly hinge on three core percentage questions: finding a slice of a whole ((X / 100) x Y), expressing one figure as a proportion of another ((X / Y) x 100%), and computing relative percentage change (((New - Old) / |Old|) x 100%).',
      'Even experienced analysts occasionally stumble over two classic percentage pitfalls: confusing percentage points with relative percentage change (a jump from 4% to 6% is +2 percentage points, but a +50% relative increase) and reversing markups or discounts incorrectly (recovering from a 20% drop requires a +25% gain, not +20%). Having all three modes clearly separated side by side removes guesswork immediately.',
    ],
    workedExample: {
      title: 'Worked Example: Checking Retail Discount Savings & Year-over-Year Revenue Growth',
      body: 'Mode 1 (X% of Y): A $240 jacket is 15% off -> 15% of 240 = $36 discount ($204 sale price). Mode 3 (% Change): Quarterly revenue grew from $48,000 to $60,000 -> ((60,000 - 48,000) / 48,000) x 100 = +25.0% relative growth.',
    },
    steps: [
      'Select the exact percentage mode you need: X% of Y, X is what % of Y, or Percentage Increase/Decrease.',
      'Enter your starting and target numbers (positive, decimal, or large figures).',
      'Read the exact computed percentage and absolute difference instantly in real time.',
      'Check whether your comparison calls for relative % change or absolute percentage points.',
    ],
    tips: [
      'To strip an 18% inclusive tax out of a $118 total, divide by 1.18 ($100 base)—do NOT subtract 18% of $118 (which wrongly yields $96.76).',
      'Percentage increases can exceed 100% (doubling is +100%; tripling is +200%), while decreases on positive values stop at -100% (zero).',
      'Watch out when comparing two percentages (such as 3% vs. 6% interest): specify "percentage points" (+3 pp) versus "relative increase" (+100%).',
    ],
    faqs: [
      {
        q: 'Why does a 25% discount followed by a 25% markup not return to the original price?',
        a: 'Because the second 25% is applied to the smaller discounted base: $100 - 25% = $75, and $75 + 25% = $93.75. Returning from $75 to $100 requires a +33.33% increase.',
      },
      {
        q: 'What is a basis point (bps) compared to a percentage point?',
        a: 'One basis point equals 0.01 percentage points (100 bps = 1 percentage point). Bond yields and central bank rate moves are commonly quoted in basis points to eliminate ambiguity.',
      },
      {
        q: 'Does the Percentage Calculator send my business numbers to a server?',
        a: 'No. All math runs locally in browser JavaScript with zero tracking of inputs.',
      },
    ],
    guideSlug: 'math-statistics-percentage-guide',
    guideTitle: 'Percentage Change vs Percentage Points & Math Precision Guide',
  },
  'unit-converter': {
    summary:
      'Convert accurately across Length, Weight/Mass, Temperature, Area, Volume, Speed, and Digital Data Storage using exact NIST international conversion factors locally in your browser.',
    overview: [
      'Precision engineering, international travel, cooking recipes, shipping logistics, and IT capacity planning all rely on clean conversions between SI Metric and US Customary / Imperial units. Our Universal Unit Converter uses exact internationally standardized NIST definitions—such as 1 international inch = exactly 25.4 mm, 1 foot = 0.3048 m, and 1 avoirdupois pound = 0.45359237 kg—so multi-step conversions never suffer from rounded textbook drift.',
      'Non-linear affine scales such as Temperature (°C, °F, K) apply exact offset formulas (°F = °C x 9/5 + 32; K = °C + 273.15) rather than naive multiplication, while Digital Storage cleanly bridges bits, bytes, kilobytes, megabytes, gigabytes, and terabytes instantaneously in client-side memory.',
    ],
    workedExample: {
      title: 'Worked Example: Converting European Dimensions, Oven Temperatures & Weight',
      body: 'Convert a 35 x 45 mm passport photo to inches: 35 / 25.4 = 1.378 in by 45 / 25.4 = 1.772 in. Convert a 200 °C European baking recipe to Fahrenheit: (200 x 9 / 5) + 32 = 392 °F. Convert a 23 kg airline luggage limit to pounds: 23 / 0.45359237 = 50.71 lb.',
    },
    steps: [
      'Pick a physical category tab: Length, Weight/Mass, Temperature, Area, Volume, Speed, or Digital Data.',
      'Select your Source unit and Target unit (or click Swap to reverse direction immediately).',
      'Type your numeric measurement to see the converted value update live on every keystroke.',
      'Copy the exact result without rounding intermediate steps manually.',
    ],
    tips: [
      'Remember that US liquid gallons (3.7854 L) differ from UK Imperial gallons (4.5461 L)—always verify regional volume standards.',
      'In computing, hard-drive labels use decimal SI gigabytes (10^9 bytes) whereas operating systems often display binary gibibytes (2^30 bytes), creating an apparent ~7% capacity gap.',
      'Carry full precision through multi-step physics or construction math and round only the final reported figure.',
    ],
    faqs: [
      {
        q: 'At what exact temperature do Celsius and Fahrenheit read the exact same number?',
        a: 'At -40 degrees: (-40 x 9 / 5) + 32 = -72 + 32 = -40 °F.',
      },
      {
        q: 'Are conversion factors here exact international standards?',
        a: 'Yes. Length, mass, and temperature definitions follow exact NIST SP 811 international SI conversion constants.',
      },
      {
        q: 'Does the Unit Converter work on mobile phones without an internet connection once loaded?',
        a: 'Yes. All seven conversion categories execute 100% locally in JavaScript.',
      },
    ],
    guideSlug: 'math-statistics-percentage-guide',
    guideTitle: 'SI Unit Conversion Precision, Percentages & Statistics Guide',
  },

  // =========================================================================
  // ADDITIONAL SECONDARY TOOL GUIDES (NON-FLAGSHIP, HELPFUL CONTEXT)
  // =========================================================================
  'ocr-pdf': {
    summary:
      'Convert scanned paper PDFs and smartphone document captures into selectable, copyable text using local Tesseract WebAssembly Optical Character Recognition right inside your browser.',
    overview: [
      'Flatbed office scans and phone-camera PDFs store pages strictly as bitmap photographs with no embedded Unicode text stream. OCR PDF renders each page onto a local canvas and runs Tesseract.js LSTM neural text recognition directly on your CPU without uploading private scans.',
      'For best accuracy, orient sideways pages upright first and scan at 300 DPI with crisp dark-on-white contrast.',
    ],
    workedExample: {
      title: 'Practical Workflow: Extracting Editable Notes from a Printed Handout',
      body: 'Drop a 5-page scanned syllabus PDF into OCR PDF, let your browser cache the local English language model once, extract every paragraph into clean copyable text in seconds, and paste directly into your notes app without retyping.',
    },
    steps: [
      'Load your scanned or image-based PDF document into the local browser workspace.',
      'Select the document language and start on-device Tesseract OCR extraction.',
      'Review and copy or download the recognized text cleanly without uploading your file.',
    ],
    tips: [
      'Straighten tilted pages first using Rotate PDF for significantly cleaner line segmentation.',
      'First run caches static Tesseract language weights locally; your PDF never leaves your browser.',
    ],
    faqs: [
      {
        q: 'Does OCR PDF send my scanned pages to a cloud API?',
        a: 'No. Tesseract runs locally inside your browser via WebAssembly.',
      },
      {
        q: 'What scan resolution gives the best OCR accuracy?',
        a: '300 DPI high-contrast grayscale produces the cleanest character recognition.',
      },
    ],
    guideSlug: 'office-pdf-conversion-ocr-guide',
    guideTitle: 'PDF Conversion, OCR Text Layers & Fidelity Guide',
  },
  'repair-pdf': {
    summary:
      'Recover readable pages from damaged or truncated PDF files by re-parsing surviving page objects and rebuilding a clean Cross-Reference (xref) index locally in your browser.',
    overview: [
      'When downloads terminate early or legacy software writes broken byte offsets into a PDF’s cross-reference (xref) table, standard viewers refuse to open the file even when most page streams remain intact. Repair PDF tolerantly parses surviving objects in browser memory and emits a fresh, valid xref index and trailer dictionary.',
    ],
    workedExample: {
      title: 'Practical Workflow: Rescuing an Interrupted Bank Statement Download',
      body: 'Load a truncated PDF that fails to open in Chrome or Acrobat, run the local xref rebuild pass, and export a newly indexed PDF copy containing all recoverable pages.',
    },
    steps: [
      'Select the damaged PDF that fails to open in standard viewers.',
      'Run the local syntax and xref table reconstruction pass in browser memory.',
      'Download the rebuilt PDF and verify every recovered page.',
    ],
    tips: [
      'Works best on files broken by interrupted transfers or malformed incremental saves.',
      'Keep your original damaged file intact until you verify every page of the repaired copy.',
    ],
    faqs: [
      {
        q: 'Are damaged private documents uploaded during repair?',
        a: 'No. Repair PDF parses and rebuilds PDFs 100% locally in your browser.',
      },
    ],
    guideSlug: 'pdf-compression-and-aes-security',
    guideTitle: 'How PDF Cross-Reference (Xref) Repair Works',
  },
  'increase-kb': {
    summary:
      'Safely raise a crisp photo or handwritten signature up to a portal’s minimum KB threshold using standards-compliant JPEG/PNG comment padding with zero pixel blur.',
    overview: [
      'Clean black-on-white handwritten signatures frequently compress down to 6KB–9KB, causing strict government portals with a 10KB or 20KB minimum size floor to reject valid files. Increase Image Size in KB inserts standards-compliant JPEG COM or PNG tEXt padding segments locally so file size meets the floor without altering a single visible pixel.',
    ],
    workedExample: {
      title: 'Practical Workflow: Padding an 8KB Signature Cleanly to 15KB',
      body: 'Open your crisp 8KB signature JPG, set the target floor to 15KB, and download a pixel-identical 15KB file that clears both minimum (10KB) and maximum (20KB) exam checks.',
    },
    steps: [
      'Open the undersized JPG or PNG image that failed a portal minimum-KB check.',
      'Enter the required target KB size (for instance, 15KB or 25KB).',
      'Download the padded file—its visual pixels remain 100% identical to your source.',
    ],
    tips: [
      'Check both pixel dimension requirements and .jpg file extension rules alongside minimum KB limits.',
      'Runs 100% locally in browser memory—your signatures never leave your device.',
    ],
    faqs: [
      {
        q: 'Does padding KB size change visual quality?',
        a: 'No. Visual pixels are untouched; only standards-compliant non-visual comment bytes are added.',
      },
    ],
    guideSlug: 'target-kb-exam-photos',
    guideTitle: 'How Lossless Minimum-KB Padding Works',
  },
  'signature-resizer': {
    summary:
      'Crop handwritten signatures, clean gray smartphone paper shadows into pure white backgrounds, and compress strictly under 10KB to 20KB locally for recruitment and university forms.',
    overview: [
      'Photographing a signature on paper under indoor lamps creates muddy gray backgrounds that look unprofessional and inflate JPEG file size. Signature Resizer crops tightly around ink strokes, whitens paper shadows locally on an HTML5 Canvas, and targets crisp 10KB–20KB output files.',
    ],
    workedExample: {
      title: 'Practical Workflow: Turning a Phone Signature Photo into a Clean 14KB Portal JPG',
      body: 'Sign with dark gel ink on plain white paper in daylight, crop tightly in Signature Resizer, increase shadow whitening until the background turns pure white, and export at 14KB.',
    },
    steps: [
      'Sign with dark blue or black ink on unlined white paper under even daylight.',
      'Crop tightly around the ink and apply paper-shadow whitening.',
      'Set your 10KB–20KB target and export a crisp portal-ready JPG locally.',
    ],
    tips: [
      'Need photo and signature combined into one image? Use Merge Photo & Signature directly.',
      'If the output drops below a portal’s minimum KB floor, use Increase Image Size in KB next.',
    ],
    faqs: [
      {
        q: 'Are my handwritten signatures uploaded to any server?',
        a: 'Never. Signature Resizer executes 100% locally inside your web browser.',
      },
    ],
    guideSlug: 'target-kb-exam-photos',
    guideTitle: 'Best Practices for Scanned Exam Signatures',
  },
  'remove-bg': {
    summary:
      'Isolate portraits, logos, and product shots from solid or uniform backgrounds directly inside your browser using perimeter flood-fill, edge feathering, color de-fringing, and manual brushes.',
    overview: [
      'Remove Background isolates foreground subjects directly on a local HTML5 Canvas using tolerance-tuned flood fill, alpha feathering, and restore/erase touch-up brushes so you can export transparent PNG cutouts or swap solid passport backdrops without uploading personal photos.',
    ],
    workedExample: {
      title: 'Practical Workflow: Creating a Transparent Company Logo PNG',
      body: 'Open a JPG logo on a solid white box, click the background with Magic Cutout, tune edge feathering slightly to remove white halo pixels, and export a crisp transparent PNG.',
    },
    steps: [
      'Load your portrait, product shot, or logo into the local canvas editor.',
      'Click the background area or run auto edge cutout and fine-tune tolerance and feather sliders.',
      'Export with a transparent PNG alpha channel or replace with a clean solid backdrop.',
    ],
    tips: [
      'Use the Restore brush at high zoom to bring back fine hair strands or bright collar edges.',
      'Enable edge de-fringing to eliminate colored halo outlines left by green or blue backdrops.',
    ],
    faqs: [
      {
        q: 'Is my photo sent to an AI cloud server for background removal?',
        a: 'No. Cutout processing runs 100% locally inside your web browser canvas.',
      },
    ],
    guideSlug: 'image-dpi-print-passport-guide',
    guideTitle: 'Image Formats, Transparency & Passport Prep Guide',
  },
  'blur-censor': {
    summary:
      'Protect personal privacy before sharing screenshots or ID copies by applying irreversible Gaussian blur, mosaic pixelation, or solid bars locally on an HTML5 Canvas.',
    overview: [
      'Before posting screenshots or sharing ID copies online, Blur & Censor permanently replaces pixels inside drawn censor regions on a local HTML5 Canvas so private phone numbers, addresses, license plates, or faces cannot be read.',
    ],
    workedExample: {
      title: 'Practical Workflow: Censoring Private Emails on a Bug-Report Screenshot',
      body: 'Drop a support screenshot into Blur & Censor, draw solid black or heavy mosaic boxes over customer emails and order IDs, and download the flattened PNG locally.',
    },
    steps: [
      'Open the photo or screenshot locally in your browser.',
      'Draw solid bar, blur, or heavy pixelation boxes over sensitive areas.',
      'Download the flattened censored image—original pixels under the bars are permanently replaced.',
    ],
    tips: [
      'For highly sensitive text like ID numbers or passwords, solid black bars offer the strongest visual obfuscation.',
      'Unredacted originals stay strictly in local browser memory and are never uploaded.',
    ],
    faqs: [
      {
        q: 'Can someone reverse a solid black bar or flattened censor export?',
        a: 'No. Exported raster images permanently overwrite the underlying pixels inside the censored boxes.',
      },
    ],
    guideSlug: 'client-side-wasm-privacy-architecture',
    guideTitle: 'How Browser-Local Image Privacy Works',
  },
};

const CALC_DISPLAY_NAMES: Record<string, string> = {
  scientific: 'Scientific & Basic Calculator',
  mortgage: 'Mortgage Calculator',
  loan: 'Loan & EMI Calculator',
  'auto-loan': 'Auto Loan Calculator',
  'compound-interest': 'Compound Interest & Investment Calculator',
  retirement: 'Retirement Nest Egg Planner',
  salary: 'Salary & Hourly Wage Calculator',
  bmi: 'Adult BMI Calculator (Ages 20+)',
  calorie: 'Calorie & TDEE Calculator',
  'body-fat': 'Body Fat % Calculator (US Navy)',
  bmr: 'BMR Calculator (Metabolic Rate)',
  'ideal-weight': 'Ideal Body Weight Calculator',
  pace: 'Running & Walking Pace Calculator',
  percentage: 'Percentage Calculator',
  fraction: 'Fraction Calculator',
  statistics: 'Standard Deviation & Statistics Calculator',
  random: 'Random Number Generator',
  age: 'Age Calculator',
  date: 'Date Difference Calculator',
  hours: 'Work Hours & Timecard Calculator',
  tip: 'Tip & Bill Splitter',
  'unit-converter': 'Universal Unit Converter',
};

const YMYL_HEALTH_CALCS = new Set(['bmi', 'calorie', 'body-fat', 'bmr', 'ideal-weight', 'pace']);
const YMYL_FINANCE_CALCS = new Set([
  'mortgage',
  'loan',
  'auto-loan',
  'compound-interest',
  'retirement',
  'salary',
]);

export const StudioEditorialGuide: React.FC<StudioEditorialGuideProps> = ({
  studio,
  onOpenGuide,
  calcTool,
  toolName,
  toolDescription,
  onSelectTool,
}) => {
  if (studio === 'calc' && calcTool && calcTool !== 'home') {
    const resolvedName = toolName || CALC_DISPLAY_NAMES[calcTool] || 'Online Calculator';
    return (
      <ToolEditorialCard
        studio="calc"
        toolId={calcTool}
        toolName={resolvedName}
        toolDescription={toolDescription}
        onNavigateGuides={() => onOpenGuide()}
        onOpenGuide={onOpenGuide}
        onSelectTool={onSelectTool}
      />
    );
  }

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
                  <div
                    key={i}
                    className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 p-3"
                  >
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

export interface ToolEditorialCardProps {
  studio: 'pdf' | 'image' | 'calc';
  toolId: string;
  toolName: string;
  toolDescription?: string;
  onNavigateGuides?: () => void;
  onOpenGuide?: (slug?: string) => void;
  onSelectTool?: (studio: 'pdf' | 'image' | 'calc', slug: string) => void;
}

export const ToolEditorialCard: React.FC<ToolEditorialCardProps> = ({
  studio,
  toolId,
  toolName,
  toolDescription,
  onNavigateGuides,
  onOpenGuide,
  onSelectTool,
}) => {
  const isServerPdfCrypto = studio === 'pdf' && (toolId === 'protect' || toolId === 'unlock');
  const isOwnerDecrypt = studio === 'pdf' && toolId === 'unlock';
  const isYmylHealth = studio === 'calc' && YMYL_HEALTH_CALCS.has(toolId);
  const isYmylFinance = studio === 'calc' && YMYL_FINANCE_CALCS.has(toolId);
  const custom = isOwnerDecrypt ? undefined : TOOL_EDITORIAL_CONTENT[toolId];
  const sectionHeadings =
    studio === 'pdf'
      ? {
          about: `Inside ${toolName}`,
          overview: 'Document Engine & Format Architecture',
          steps: 'Document Workflow Steps',
          tips: 'Document Quality & Security Notes',
          faq: `Common ${toolName} Questions`,
        }
      : studio === 'calc'
        ? {
            about: `About ${toolName}`,
            overview: 'Mathematical Model & Assumptions',
            steps: 'How to Run This Calculation',
            tips: 'Accuracy & Interpretation Notes',
            faq: `${toolName} FAQ`,
          }
        : {
            about: `${toolName} Architecture`,
            overview: 'Canvas Processing & Pixel Fidelity',
            steps: 'Image Preparation Workflow',
            tips: 'Portal Compliance & Export Tips',
            faq: `${toolName} Questions`,
          };

  const relatedFlagshipTools = getRelatedFlagshipTools(studio, toolId, 5);

  const summary = isOwnerDecrypt
    ? 'Export an unencrypted archival copy of a PDF document you own or are authorized to manage by providing its existing valid password over encrypted TLS 1.3 HTTPS (up to 95 MB).'
    : custom?.summary ||
      toolDescription ||
      (studio === 'pdf'
        ? `Use ${toolName} to process documents cleanly directly inside your web browser without mandatory accounts, paywalls, or forced watermarks.`
        : studio === 'calc'
        ? `Run ${toolName} directly inside your web browser using standard published equations with zero data sent to remote servers.`
        : `Use ${toolName} to prepare and optimize images directly inside your web browser canvas with instant live previews and zero server uploads.`);

  const steps = isOwnerDecrypt
    ? [
        'Select the encrypted PDF file you own or are legally authorized to manage (up to 95 MB).',
        'Enter the document’s current valid password in the password field.',
        'Download an unencrypted copy for long-term archiving or printing; temporary server files are deleted immediately.',
      ]
    : custom?.steps || [
        `Open your ${studio === 'pdf' ? 'document' : studio === 'calc' ? 'values' : 'image'} in the ${toolName} workspace above.`,
        'Configure your preferred settings and verify the live preview before exporting.',
        'Save or review your clean result immediately inside your browser.',
      ];

  const tips = isOwnerDecrypt
    ? [
        'Requires the document’s existing valid password to verify authorized owner access.',
        'Passwords are never logged, and both temporary input and output files are unlinked immediately upon download completion.',
      ]
    : custom?.tips || [
        studio === 'pdf'
          ? 'Keep a copy of your original document whenever applying irreversible edits such as redaction or cropping.'
          : studio === 'calc'
          ? 'All inputs and results stay strictly inside your browser tab memory and are never stored.'
          : 'Export as JPG for smallest portal KB sizes, PNG for crisp transparent logos/signatures, or WebP for modern web graphics.',
        'Everything runs cleanly in desktop and mobile browsers without installing software.',
      ];

  const guideSlug =
    custom?.guideSlug ||
    (studio === 'pdf'
      ? 'pdf-compression-and-aes-security'
      : studio === 'calc'
      ? isYmylHealth
        ? 'bmi-tdee-health-calculators-guide'
        : isYmylFinance
        ? 'mortgage-amortization-and-compound-interest'
        : 'math-statistics-percentage-guide'
      : 'target-kb-exam-photos');

  const guideTitle =
    custom?.guideTitle ||
    (studio === 'pdf'
      ? 'PDF Compression, Repair & AES-256 Security Guide'
      : studio === 'calc'
      ? isYmylHealth
        ? 'Adult BMI, Mifflin-St Jeor BMR & TDEE Energy Math Guide'
        : isYmylFinance
        ? 'Mortgage Amortization & Compound Interest Math Guide'
        : 'Percentages, Statistics & Unit Conversion Precision Guide'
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
                  <span>
                    {studio === 'calc'
                      ? '100% Browser-Local Calculation • Zero Data Transmitted'
                      : '100% Browser-Local Processing • Never Uploaded'}
                  </span>
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {sectionHeadings.about}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              {summary}
            </p>
          </div>

          <a
            href="/guides"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                if (onOpenGuide) {
                  e.preventDefault();
                  onOpenGuide();
                } else if (onNavigateGuides) {
                  e.preventDefault();
                  onNavigateGuides();
                }
              }
            }}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-orange-600 dark:hover:bg-orange-600 text-white text-xs font-bold transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Technical Guides</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {isOwnerDecrypt && (
          <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 p-4 flex items-start gap-3 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Authorized Owner Decryption Policy: </span>
              This utility strictly requires the document&apos;s existing password and is intended solely for exporting an unencrypted archival copy of PDF files you own or are legally authorized to manage.
            </div>
          </div>
        )}

        {(isYmylHealth || isYmylFinance) && (
          <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 p-4 flex items-start gap-3 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">
                {isYmylHealth ? 'Educational Health Notice: ' : 'Educational Financial Notice: '}
              </span>
              {isYmylHealth
                ? 'Outputs are general adult educational estimates (ages 20+ for BMI) and do not constitute medical diagnosis or clinical nutrition advice. Children and teens under 20 require pediatric percentile charts. '
                : 'Outputs illustrate standard textbook formulas for educational estimation only and do not constitute licensed financial, mortgage, investment, or tax advice. '}
              <a href="/disclaimer" className="font-bold underline hover:text-orange-700 dark:hover:text-orange-300">
                Read Full Disclaimer
              </a>
              .
            </div>
          </div>
        )}

        {custom?.overview && custom.overview.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{sectionHeadings.overview}</h3>
            {custom.overview.map((paragraph, pIdx) => (
              <p key={pIdx} className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        )}

        {custom?.workedExample && (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4 space-y-1.5">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-orange-500 shrink-0" />
              <span>{custom.workedExample.title}</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {custom.workedExample.body}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{sectionHeadings.steps}</span>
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
              <span>{sectionHeadings.tips}</span>
            </h3>
            <ul className="space-y-2 pl-5 list-disc text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {tips.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Related technical guide: </span>
              <a
                href={`/guides/${guideSlug}`}
                onClick={(e) => {
                  if (onOpenGuide && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onOpenGuide(guideSlug);
                  }
                }}
                className="font-bold text-orange-600 dark:text-orange-400 hover:underline"
              >
                {guideTitle}
              </a>
            </div>
          </div>
        </div>

        {custom?.faqs && custom.faqs.length > 0 && (
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-orange-500 shrink-0" />
              <span>{sectionHeadings.faq}</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {custom.faqs.map((faq, fIdx) => (
                <div
                  key={fIdx}
                  className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 p-3.5"
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white mb-1">{faq.q}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {relatedFlagshipTools.length > 0 && (
          <nav
            aria-label="Related flagship tools"
            className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2.5"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Related {studio === 'pdf' ? 'PDF & Office' : studio === 'image' ? 'Image Studio' : 'Calculator'} Tools
            </h3>
            <div className="flex flex-wrap gap-2">
              {relatedFlagshipTools.map((item) => (
                <a
                  key={item.slug}
                  href={item.href}
                  onClick={(e) => {
                    if (onSelectTool && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      onSelectTool(item.studio, item.slug);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 hover:border-orange-500 dark:hover:border-orange-500 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              ))}
            </div>
          </nav>
        )}
      </div>
    </section>
  );
};
