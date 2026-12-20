import React from 'react';
import {
  FileText,
  ArrowRight,
  Film,
  Music,
  Calculator,
  Camera,
  BookOpen,
  Clock,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { PdfToolKey, PDF_TOOLS } from '../pdf/types';
import { CalculatorKey } from '../calculator/types';
import { ImageToolKey } from '../image/types';
import { LegalPageKey } from '../../utils/router';
import { EditorialContent } from './EditorialContent';
import { FLAGSHIP_TOOL_DIRECTORY } from '../editorial/StudioEditorialGuide';
import { GUIDE_ARTICLES } from '../editorial/guidesData';
import { useTheme } from '../../context/ThemeContext';

interface HomeHubProps {
  onOpenPdf: (specificTool?: PdfToolKey) => void;
  onOpenAudio: (tab?: string) => void;
  onOpenCalc: (specificTool?: CalculatorKey) => void;
  onOpenImage?: (specificTool?: ImageToolKey) => void;
  onOpenVideo?: () => void;
  onOpenMedia?: () => void;
  onOpenGuide?: (slug?: string) => void;
  onOpenLegal?: (page: LegalPageKey) => void;
}

const FEATURED_HOME_GUIDE_SLUGS = [
  'client-side-wasm-privacy-architecture',
  'pdf-compression-and-aes-security',
  'target-kb-exam-photos',
  'audio-bitrates-and-waveform-editing',
  'compound-interest-retirement-math-guide',
  'bmi-tdee-health-calculators-guide',
];

export const HomeHub: React.FC<HomeHubProps> = ({
  onOpenPdf,
  onOpenAudio,
  onOpenCalc,
  onOpenImage,
  onOpenVideo,
  onOpenMedia,
  onOpenGuide,
  onOpenLegal,
}) => {
  const { isDark } = useTheme();
  const handleSpaLink = (e: React.MouseEvent<HTMLAnchorElement>, action: () => void) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      action();
    }
  };

  const pdfToolCount = PDF_TOOLS.length;
  const localPdfCount = Math.max(0, pdfToolCount - 1);
  const totalLocalTools = localPdfCount + 22 + 22;

  const featuredGuides = FEATURED_HOME_GUIDE_SLUGS.map((slug) =>
    GUIDE_ARTICLES.find((g) => g.slug === slug)
  ).filter((g): g is NonNullable<typeof g> => Boolean(g));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Authoritative Publisher Hero */}
      <section className="rounded-3xl bg-white dark:bg-slate-900/95 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-xs mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200/80 dark:border-orange-800/80 text-orange-800 dark:text-orange-300 text-xs font-semibold mb-3">
              <img
                src={isDark ? '/rv-logo-dark.png' : '/rv-logo.png'}
                alt="rajvarshith.com logo"
                width={16}
                height={16}
                className="w-4 h-4 object-contain"
              />
              <span>rajvarshith.com · Engineering Guides &amp; Web Workstations</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
              Engineering Guides &amp; Privacy-First Web Workstations
            </h1>

            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Original technical documentation and practical digital utilities built by{' '}
              <a
                href="/about"
                onClick={(e) => {
                  if (onOpenLegal) handleSpaLink(e, () => onOpenLegal('about'));
                }}
                className="font-semibold text-slate-900 dark:text-white underline decoration-orange-400/70 underline-offset-2 hover:text-orange-600 dark:hover:text-orange-400"
              >
                Raj Varshith Reddy Malgireddy
              </a>
              . {totalLocalTools} document, image, and calculator workflows execute locally in your browser via WebAssembly and HTML5 Canvas, while FFmpeg audio/video processing and AES-256 PDF encryption run over ephemeral TLS 1.3 HTTPS with automatic file deletion.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-300 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Browser-Local WASM &amp; Canvas ({totalLocalTools} tools)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold">
                <Lock className="w-3.5 h-3.5 shrink-0 text-indigo-500" />
                <span>Ephemeral HTTPS (FFmpeg Media &amp; AES-256 PDF Protect)</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap lg:flex-col items-stretch gap-2.5 shrink-0 lg:min-w-[230px]">
            <a
              href="/guides"
              onClick={(e) => {
                if (onOpenGuide) handleSpaLink(e, () => onOpenGuide());
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-orange-600 dark:hover:bg-orange-500 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Read All {GUIDE_ARTICLES.length} Technical Guides</span>
            </a>
            <a
              href="/security"
              onClick={(e) => {
                if (onOpenLegal) handleSpaLink(e, () => onOpenLegal('security'));
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors"
            >
              <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>Inspect Privacy Architecture</span>
            </a>
          </div>
        </div>
      </section>

      {/* Featured Technical Guides & Engineering Reference (Prominent Above/Near Fold) */}
      <section aria-labelledby="home-featured-guides-heading" className="mb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Original Engineering Documentation</span>
            </div>
            <h2
              id="home-featured-guides-heading"
              className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight"
            >
              Featured Technical Guides &amp; Engineering Reference
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              In-depth specifications, worked examples, and standards references across PDF internals, image quantization, media codecs, and mathematical formulas.
            </p>
          </div>

          <a
            href="/guides"
            onClick={(e) => {
              if (onOpenGuide) handleSpaLink(e, () => onOpenGuide());
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 whitespace-nowrap shrink-0"
          >
            <span>Browse All {GUIDE_ARTICLES.length} Guides</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {featuredGuides.map((guide) => (
            <a
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              onClick={(e) => {
                if (onOpenGuide) handleSpaLink(e, () => onOpenGuide(guide.slug));
              }}
              className="group bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-amber-500 dark:hover:border-amber-500 p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5 text-[11px]">
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800/80 text-amber-800 dark:text-amber-300 font-bold">
                    {guide.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium shrink-0">
                    <Clock className="w-3 h-3" />
                    {guide.readTime}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors leading-snug mb-2">
                  {guide.title}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                  {guide.summary}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-orange-600 dark:text-orange-400">
                <span>Read technical guide</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 5 Dedicated Web Workstations */}
      <section aria-labelledby="home-studios-heading" className="mb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h2
              id="home-studios-heading"
              className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight"
            >
              Five Interactive Web Workstations
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Each studio clearly separates browser-local processing from ephemeral HTTPS media and encryption pipelines.
            </p>
          </div>

          <a
            href="/media"
            onClick={(e) =>
              handleSpaLink(e, () => (onOpenMedia ? onOpenMedia() : onOpenVideo ? onOpenVideo() : onOpenAudio()))
            }
            className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 whitespace-nowrap shrink-0"
          >
            <span>Combined Audio &amp; Video Hub</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {/* STUDIO 1: PDF & OFFICE */}
          <a
            href="/pdf"
            onClick={(e) => handleSpaLink(e, () => onOpenPdf())}
            className="group bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-red-500 dark:hover:border-red-500 p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200/80 dark:border-red-800/80 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                  {pdfToolCount} Tools
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                PDF &amp; Office
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Merge, split, compress, redact, sign, OCR, and convert Office files ({localPdfCount} local · 1 HTTPS AES-256).
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-red-600 dark:text-red-400">
              <span>Open PDF Studio</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </a>

          {/* STUDIO 2: IMAGE STUDIO */}
          <a
            href="/image"
            onClick={(e) => handleSpaLink(e, () => onOpenImage && onOpenImage())}
            className="group bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <Camera className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/80 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                  22 Local
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Image Studio
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Target KB compression, 300 DPI passport photos, EXIF removal, background cutouts, and cropping via HTML5 Canvas.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <span>Open Image Studio</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </a>

          {/* STUDIO 3: AUDIO STUDIO */}
          <a
            href="/audio"
            onClick={(e) => handleSpaLink(e, () => onOpenAudio())}
            className="group bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <Music className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/80 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                  FFmpeg HTTPS
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                Audio Studio
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Waveform trimming, MP3/WAV/FLAC/OPUS conversion, EBU R128 loudness normalization, and crossfade merging.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
              <span>Open Audio Studio</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </a>

          {/* STUDIO 4: VIDEO STUDIO */}
          <a
            href="/video"
            onClick={(e) => handleSpaLink(e, () => (onOpenVideo ? onOpenVideo() : onOpenMedia?.()))}
            className="group bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-rose-500 dark:hover:border-rose-500 p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <Film className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-800/80 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                  FFmpeg HTTPS
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                Video Studio
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Timeline trimming, 9:16 vertical reframing, speed controls, palette-dithered GIF export, and PNG frame capture.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-rose-600 dark:text-rose-400">
              <span>Open Video Studio</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </a>

          {/* STUDIO 5: CALCULATOR STUDIO */}
          <a
            href="/calc"
            onClick={(e) => handleSpaLink(e, () => onOpenCalc())}
            className="group bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-orange-500 dark:hover:border-orange-500 p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <Calculator className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/60 border border-orange-200/80 dark:border-orange-800/80 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                  22 Local
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                Calculators
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Scientific math, mortgage &amp; loan EMI schedules, compound interest, adult BMI, TDEE, and SI unit conversions.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-orange-600 dark:text-orange-400">
              <span>Open Calculators</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </a>
        </div>
      </section>

      {/* Featured Flagship Tools Directory (All 24 Indexable Flagship Tools for CSR/SSR Parity) */}
      <nav
        aria-label="Featured Flagship Tools"
        className="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
              Featured Flagship Tools Directory
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Direct links to our 24 flagship PDF, Image, and Calculator utilities (browser-local, plus HTTPS AES-256 PDF protection).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <a
              href="/audio"
              onClick={(e) => handleSpaLink(e, () => onOpenAudio())}
              className="text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Audio Studio
            </a>
            <a
              href="/video"
              onClick={(e) => handleSpaLink(e, () => (onOpenVideo ? onOpenVideo() : onOpenMedia?.()))}
              className="text-rose-600 dark:text-rose-400 hover:underline"
            >
              Video Studio
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 mb-2.5">
              PDF &amp; Office Flagship Tools
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {FLAGSHIP_TOOL_DIRECTORY.pdf.map((item) => (
                <a
                  key={item.slug}
                  href={item.href}
                  onClick={(e) => handleSpaLink(e, () => onOpenPdf(item.slug as PdfToolKey))}
                  className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 hover:border-red-400 dark:hover:border-red-500 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2.5">
              Image Studio Flagship Tools
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {FLAGSHIP_TOOL_DIRECTORY.image.map((item) => (
                <a
                  key={item.slug}
                  href={item.href}
                  onClick={(e) => handleSpaLink(e, () => onOpenImage?.(item.slug as ImageToolKey))}
                  className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 mb-2.5">
              Calculator Flagship Tools
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {FLAGSHIP_TOOL_DIRECTORY.calc.map((item) => (
                <a
                  key={item.slug}
                  href={item.href}
                  onClick={(e) => handleSpaLink(e, () => onOpenCalc(item.slug as CalculatorKey))}
                  className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 hover:border-orange-400 dark:hover:border-orange-500 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Editorial Content, Tool Overviews & FAQs for Users and Search Engines */}
      <EditorialContent onOpenGuide={onOpenGuide} onOpenLegal={onOpenLegal} />
    </div>
  );
};
