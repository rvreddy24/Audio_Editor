import React from 'react';
import {
  ShieldCheck,
  Zap,
  Globe2,
  HelpCircle,
  ChevronDown,
  CheckCircle2,
  FileText,
  Camera,
  Film,
  Calculator,
  Cpu,
  Mail,
  Info,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { GUIDE_ARTICLES } from '../editorial/guidesData';
import { LegalPageType } from '../editorial/LegalPages';

export interface EditorialContentProps {
  onOpenGuide?: (slug?: string) => void;
  onOpenLegal?: (page: LegalPageType) => void;
}

const FEATURED_GUIDE_SLUGS = [
  'target-kb-exam-photos',
  'pdf-compression-and-aes-security',
  'bmi-tdee-health-calculators-guide',
  'compound-interest-retirement-math-guide',
  'client-side-wasm-privacy-architecture',
];

const FEATURED_GUIDE_TEASERS: Record<string, string> = {
  'target-kb-exam-photos':
    'Portal 20KB/50KB binary-search compression, signature sizing, and common upload fixes.',
  'pdf-compression-and-aes-security':
    'Flate object-stream shrinking, xref repair, and ISO 32000 AES-256 PDF protection.',
  'bmi-tdee-health-calculators-guide':
    'WHO adult BMI screening brackets, Mifflin-St Jeor BMR, and TDEE activity multipliers.',
  'compound-interest-retirement-math-guide':
    'Recurring SIP/401(k) growth, Rule of 72, Fisher real returns, and safe withdrawal math.',
  'client-side-wasm-privacy-architecture':
    'How 71 browser-local tools compare with 3 ephemeral TLS 1.3 FFmpeg/QPDF pipelines.',
};

export const HOMEPAGE_FAQS = [
  {
    q: 'Which tools run 100% locally in my browser, and which use encrypted server processing?',
    a: 'All 22 Image Studio tools, all 22 Calculators, and 27 of our 28 PDF & Office tools execute 100% locally inside your web browser memory using HTML5 Canvas, JavaScript, and WebAssembly APIs—your files never leave your device. Three specialized workflows require native server binaries (FFmpeg or QPDF) over TLS 1.3 HTTPS (up to 95 MB per file): PDF AES-256 Protect (temporary files are deleted immediately after response) plus Audio Studio and Video Studio (temporary uploads and exports are automatically purged within 30 minutes).',
  },
  {
    q: 'Is rajvarshith.com free to use without an account?',
    a: 'Yes. Every utility and technical guide is free to use without sign-up walls, subscription tiers, or forced output watermarks. You can process documents, format exam photos, edit audio/video clips up to 95 MB, and run financial, health, or scientific calculations directly in your browser.',
  },
  {
    q: 'How does the Target KB Image Compressor achieve exact file sizes?',
    a: 'Our Target KB tool runs an iterative binary-search compression loop directly inside your browser canvas. It automatically strips bloated EXIF headers and balances JPEG quantization quality with adaptive downscaling and subtle sharpening to stay strictly below exact file size caps (such as 20KB, 50KB, or 100KB) required by recruitment, exam, and visa portals.',
  },
  {
    q: 'What audio and video formats are supported in the media studio?',
    a: 'The Audio & Video Studio supports MP3, WAV, AAC, M4A, FLAC, OGG, OPUS, MP4, MKV, WebM, MOV, and AVI files up to 95 MB over encrypted HTTPS. You can extract audio from video, trim waveforms with millisecond precision, apply EBU R128 loudness normalization, export up to 320 kbps, and reframe landscape clips into 9:16 vertical Shorts.',
  },
  {
    q: 'Can I use rajvarshith.com on mobile phones and tablets?',
    a: 'Yes. The entire workstation suite is engineered with responsive, touch-friendly layouts for iOS, Android, tablets, laptops, and desktops. No app installation or browser plugins are required.',
  },
  {
    q: 'Are the financial and health calculations accurate?',
    a: 'All 22 calculators implement standard published formulas, including French mortgage/EMI amortization schedules, Annuity Due compounding, WHO/CDC adult BMI categories (ages 20+), Mifflin-St Jeor BMR/TDEE, and NIST SI unit definitions. Outputs are provided strictly for educational estimation and do not replace licensed financial, tax, or medical advice.',
  },
  {
    q: 'Will my converted PDFs or edited photos have watermarks added?',
    a: 'No. None of our utilities ever inject unwanted brand watermarks or promotional logos onto your output files. You retain 100% ownership over every document, photo, and media clip you export.',
  },
  {
    q: 'How can I report a bug, ask a privacy question, or request a new tool?',
    a: 'We welcome feedback, tool requests, privacy inquiries, editorial corrections, and bug reports. Visit our Contact Us page (/contact) or email our engineering support directly at rajvarshithreddy@gmail.com. We typically respond within 24 to 48 business hours.',
  },
];

export const EditorialContent: React.FC<EditorialContentProps> = ({
  onOpenGuide,
  onOpenLegal,
}) => {
  const featuredGuides = FEATURED_GUIDE_SLUGS.map((slug) =>
    GUIDE_ARTICLES.find((g) => g.slug === slug)
  ).filter((g): g is NonNullable<typeof g> => Boolean(g));

  return (
    <section className="mt-14 sm:mt-20 pt-10 border-t border-slate-200 dark:border-slate-800 space-y-12 sm:space-y-16">
      {/* 1. ENGINEERING STANDARDS & PRIVACY ARCHITECTURE */}
      <div>
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200/80 dark:border-orange-800/80 text-orange-700 dark:text-orange-300 text-xs font-semibold mb-3">
            <Cpu className="w-3.5 h-3.5 text-orange-500" />
            <span>Transparent Hybrid Architecture</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Engineering Standards &amp; Privacy Architecture
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            How rajvarshith.com separates browser-local WebAssembly/Canvas execution from 3 encrypted ephemeral server endpoints.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {/* Card 1: Privacy (Emerald) */}
          <div className="group relative bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 p-6 flex flex-col justify-between shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-default overflow-hidden">
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-36 h-36 rounded-full bg-emerald-100/50 dark:bg-emerald-950/30 blur-2xl group-hover:bg-emerald-200/50 dark:group-hover:bg-emerald-900/40 transition-colors pointer-events-none" />

            <div>
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0 mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-tight mb-2">
                Local-First Privacy &amp; Auto-Purge
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                71 core PDF, image, and calculator tools run locally in browser memory without uploads. Our 3 encrypted HTTPS server endpoints delete PDF AES-256 temp files immediately and purge audio/video files within 30 minutes.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> 71 Local + 3 Ephemeral Endpoints
              </span>
            </div>
          </div>

          {/* Card 2: Execution (Orange) */}
          <div className="group relative bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-orange-500 dark:hover:border-orange-500 p-6 flex flex-col justify-between shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-default overflow-hidden">
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-36 h-36 rounded-full bg-orange-100/50 dark:bg-orange-950/30 blur-2xl group-hover:bg-orange-200/50 dark:group-hover:bg-orange-900/40 transition-colors pointer-events-none" />

            <div>
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0 mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors leading-tight mb-2">
                Browser Engines &amp; Native FFmpeg/QPDF
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Client-side HTML5 Canvas, pdf-lib, and WebAssembly handle document merges, photo compression, and calculations locally, while native FFmpeg and QPDF backends handle heavy media encoding and 256-bit AES PDF encryption.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-bold text-orange-600 dark:text-orange-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> WebAssembly, Canvas &amp; FFmpeg
              </span>
            </div>
          </div>

          {/* Card 3: Standards (Indigo) */}
          <div className="group relative bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 p-6 flex flex-col justify-between shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-default overflow-hidden">
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-36 h-36 rounded-full bg-indigo-100/50 dark:bg-indigo-950/30 blur-2xl group-hover:bg-indigo-200/50 dark:group-hover:bg-indigo-900/40 transition-colors pointer-events-none" />

            <div>
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-500 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0 mb-4">
                <Globe2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-tight mb-2">
                Open Access &amp; Verifiable Standards
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                No mandatory accounts, subscriptions, or forced output watermarks. Every utility and technical guide cites primary ISO, ICAO, NIST, EBU, and WHO specifications for independent verification.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-bold text-indigo-600 dark:text-indigo-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Standards-Documented Reference
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SUITE CAPABILITIES GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        {/* PDF Suite Card */}
        <div className="group relative bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-red-500 dark:hover:border-red-500 p-6 flex flex-col justify-between shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-default overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-36 h-36 rounded-full bg-red-100/50 dark:bg-red-950/30 blur-2xl group-hover:bg-red-200/50 dark:group-hover:bg-red-900/40 transition-colors pointer-events-none" />

          <div>
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-rose-500 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors leading-tight">
                  PDF &amp; Office Capabilities
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200/80 dark:border-red-800/80 px-2 py-0.5 rounded-full shrink-0">
                28 Tools
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
              Merge reports, split multi-page files, compress PDFs with sharp vector text, convert Word/Excel/PowerPoint documents, redact sensitive data, add visual signatures, extract text with OCR, and apply AES-256 password encryption.
            </p>

            <div className="flex flex-wrap gap-1 mb-4">
              {['Merge', 'Split', 'Lossless Compress', 'Word⇄PDF', 'Redact & Sign', 'AES-256 Protect'].map((t) => (
                <span
                  key={t}
                  className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-medium"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-bold text-red-600 dark:text-red-400">
            <span>27 Browser-Local + 1 Encrypted Server AES-256 Tool</span>
          </div>
        </div>

        {/* Image Studio Card */}
        <div className="group relative bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 p-6 flex flex-col justify-between shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-default overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-36 h-36 rounded-full bg-emerald-100/50 dark:bg-emerald-950/30 blur-2xl group-hover:bg-emerald-200/50 dark:group-hover:bg-emerald-900/40 transition-colors pointer-events-none" />

          <div>
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                  <Camera className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-tight">
                  Image &amp; Document Prep
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/80 px-2 py-0.5 rounded-full shrink-0">
                22 Tools
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
              Compress images to exact KB sizes (20KB, 50KB) for exam portals, create 300 DPI biometric passport photos, resize by millimeters or pixels, remove backgrounds, strip GPS EXIF metadata, and watermark originals.
            </p>

            <div className="flex flex-wrap gap-1 mb-4">
              {['Exact Target KB', 'Passport Photo', '300 DPI Resize', 'EXIF Strip', 'Crop & Format', 'Watermark'].map((t) => (
                <span
                  key={t}
                  className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-medium"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <span>100% Browser-Local HTML5 Canvas Tools</span>
          </div>
        </div>

        {/* Audio & Video Card */}
        <div className="group relative bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 p-6 flex flex-col justify-between shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-default overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-36 h-36 rounded-full bg-indigo-100/50 dark:bg-indigo-950/30 blur-2xl group-hover:bg-indigo-200/50 dark:group-hover:bg-indigo-900/40 transition-colors pointer-events-none" />

          <div>
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-500 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                  <Film className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-tight">
                  Audio &amp; Video Production
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/80 px-2 py-0.5 rounded-full shrink-0">
                Media Suite
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
              Scrub audio waveforms with visual precision, master loudness with EBU R128 normalization, export at 320 kbps MP3 or lossless WAV/FLAC, trim clips, and reframe landscape videos for 9:16 vertical Shorts (up to 95 MB per file, auto-purged within 30 minutes).
            </p>

            <div className="flex flex-wrap gap-1 mb-4">
              {['Waveform Cutter', '320k MP3', 'EBU R128', 'Video Trimmer', '9:16 Shorts', 'EQ & GIF'].map((t) => (
                <span
                  key={t}
                  className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-medium"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-bold text-indigo-600 dark:text-indigo-400">
            <span>Encrypted HTTPS FFmpeg Pipeline (30-Min Auto-Purge)</span>
          </div>
        </div>

        {/* Calculators Card */}
        <div className="group relative bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-orange-500 dark:hover:border-orange-500 p-6 flex flex-col justify-between shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-default overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-36 h-36 rounded-full bg-orange-100/50 dark:bg-orange-950/30 blur-2xl group-hover:bg-orange-200/50 dark:group-hover:bg-orange-900/40 transition-colors pointer-events-none" />

          <div>
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                  <Calculator className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors leading-tight">
                  Financial, Health &amp; Scientific Calculators
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/60 border border-orange-200/80 dark:border-orange-800/80 px-2 py-0.5 rounded-full shrink-0">
                22 Tools
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
              Mortgage breakdown with full year-by-year amortization schedules, compound interest wealth simulator, adult BMI (20+) &amp; Mifflin-St Jeor TDEE estimators, percentages, statistics, unit conversions, and dual-line scientific math.
            </p>

            <div className="flex flex-wrap gap-1 mb-4">
              {['Mortgage & EMI', 'Compound Wealth', 'Adult BMI & TDEE', 'Scientific LCD', 'Percentages', 'Unit Converter'].map((t) => (
                <span
                  key={t}
                  className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-medium"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-bold text-orange-600 dark:text-orange-400">
            <span>100% Browser-Local Educational Math &amp; Actuarial Engines</span>
          </div>
        </div>
      </div>

      {/* 3. FEATURED TECHNICAL GUIDES GRID */}
      <div className="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Featured Technical Guides &amp; Reference Library
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Standards-backed walkthroughs covering exam photos, PDF security, adult BMI/TDEE, financial compounding, audio loudness, video codecs, and WebAssembly privacy.
              </p>
            </div>
          </div>
          <a
            href="/guides"
            onClick={(e) => {
              if (onOpenGuide && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onOpenGuide();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 text-xs font-bold text-orange-700 dark:text-orange-300 hover:bg-orange-500 hover:text-white dark:hover:bg-orange-600 transition-colors shrink-0"
          >
            <span>Browse All {GUIDE_ARTICLES.length} Guides</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredGuides.map((guide) => (
            <a
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              onClick={(e) => {
                if (onOpenGuide && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onOpenGuide(guide.slug);
                }
              }}
              className="group rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 hover:border-orange-500 p-4 flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                    {guide.category}
                  </span>
                  <span className="text-[10px] text-slate-400">{guide.readTime}</span>
                </div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors leading-snug mb-1.5">
                  {guide.title}
                </h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {FEATURED_GUIDE_TEASERS[guide.slug] || guide.summary}
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-[11px] font-bold text-orange-600 dark:text-orange-400">
                <span>Read Tutorial</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </a>
          ))}
        </div>

        <div className="mt-6 pt-5 border-t border-slate-200/70 dark:border-slate-800/70 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <div className="rounded-xl bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200/70 dark:border-slate-800 p-4 space-y-1.5">
            <h3 className="font-bold text-slate-900 dark:text-white">
              Common Document, Exam &amp; Media Workflows
            </h3>
            <p>
              Combine PDF reports and exam enclosures locally in Merge PDF, strip GPS camera tags before listing items online, format 35 &times; 45 mm or 2 &times; 2 inch kiosk print sheets, or reframe horizontal 16:9 explainers into 9:16 vertical Shorts without stretching faces.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200/70 dark:border-slate-800 p-4 space-y-1.5">
            <h3 className="font-bold text-slate-900 dark:text-white">
              Transparent Execution &amp; Zero Forced Accounts
            </h3>
            <p>
              Every utility clearly discloses whether it executes 100% locally in browser memory (71 tools) or uses one of our 3 encrypted TLS 1.3 HTTPS backend endpoints (up to 95 MB, with immediate deletion on PDF AES-256 encryption and automatic 30-minute purging on audio and video renders).
            </p>
          </div>
        </div>
      </div>

      {/* 4. FREQUENTLY ASKED QUESTIONS (SEMANTIC <details>/<summary> ALWAYS IN DOM) */}
      <div className="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clear answers to platform features, hybrid privacy architecture, and file security.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {HOMEPAGE_FAQS.map((faq, idx) => (
            <details
              key={idx}
              className="group rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden bg-slate-50/50 dark:bg-slate-950/40 transition-colors"
            >
              <summary className="list-none [&::-webkit-details-marker]:hidden w-full text-left px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-slate-900 dark:text-white hover:text-orange-500 dark:hover:text-orange-400 transition-colors cursor-pointer">
                <span>{faq.q}</span>
                <ChevronDown className="w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 group-open:rotate-180 group-open:text-orange-500" />
              </summary>
              <div className="px-4 sm:px-5 pb-4 pt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/60 dark:border-slate-800/60">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>

      {/* 5. ABOUT & OFFICIAL CONTACT CARD */}
      <div className="group relative bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 overflow-hidden shadow-md hover:border-orange-500/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-200">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-44 h-44 rounded-full bg-orange-500/10 blur-3xl group-hover:bg-orange-500/20 transition-colors pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-orange-400 text-[11px] font-semibold">
              <Info className="w-3 h-3" />
              <span>About rajvarshith.com</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              Ethical Engineering Dedicated to Transparency &amp; Privacy
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Built and maintained by independent software engineer{' '}
              <strong>Raj Varshith Reddy Malgireddy</strong> (India) to offer dependable productivity utilities and standards-backed documentation without subscriptions or watermarks. 71 PDF, image, and calculator tools run 100% locally in your browser, while 3 encrypted HTTPS server pipelines handle FFmpeg audio/video rendering and QPDF AES-256 PDF encryption with strict automatic purging.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4 text-xs">
              <a
                href="/about"
                onClick={(e) => {
                  if (onOpenLegal && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onOpenLegal('about');
                  }
                }}
                className="text-orange-400 hover:underline font-semibold"
              >
                About &amp; Editorial Policy
              </a>
              <a
                href="/disclaimer"
                onClick={(e) => {
                  if (onOpenLegal && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onOpenLegal('disclaimer');
                  }
                }}
                className="text-slate-300 hover:text-orange-400 hover:underline font-medium"
              >
                Health &amp; Financial Disclaimer
              </a>
            </div>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-start sm:items-center gap-3.5">
            <a
              href="/contact"
              onClick={(e) => {
                if (onOpenLegal && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onOpenLegal('contact');
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>Contact Engineering Support</span>
            </a>
            <div className="text-xs text-slate-300">
              <span className="text-slate-400">Official Email: </span>
              <a
                href="mailto:rajvarshithreddy@gmail.com?subject=Official%20Inquiry%20-%20rajvarshith.com"
                className="text-orange-400 hover:underline font-mono font-semibold"
              >
                rajvarshithreddy@gmail.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
