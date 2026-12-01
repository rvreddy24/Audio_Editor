import React from 'react';
import { BookOpen, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';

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
    heading: 'How Client-Side PDF & Office Processing Works',
    intro:
      'Every PDF, Word, Excel, and PowerPoint utility in this studio runs cleanly inside your browser memory using modern PDF structure engines and optical character recognition, keeping legal contracts, academic papers, and ID records strictly private.',
    guideSlug: 'pdf-compression-and-aes-security',
    guideLabel: 'Read Deep-Dive: PDF Compression & AES Security',
    highlights: [
      {
        title: 'Vector-Preserving Compression',
        body: 'Unlike converters that rasterize pages into blurry images, our compression tiers apply object-stream Flate packing so fonts, charts, and links remain sharp at any zoom level.',
      },
      {
        title: 'Full Microsoft Office Support',
        body: 'Convert DOCX reports, XLSX spreadsheets, CSV datasets, and PPTX slide decks directly to paginated PDFs, or extract tables and text back out from PDFs into Word, Excel, and Markdown.',
      },
      {
        title: 'AES-256 Security & Repair',
        body: 'Lock confidential documents with password protection, unlock authorized files, draw permanent black-bar redactions, or rebuild broken PDF cross-reference tables in one click.',
      },
    ],
    steps: [
      'Choose any of the 33 utilities above (such as Merge PDF, Split PDF, Compress, OCR, or Word to PDF).',
      'Drag and drop one or more files into the dropzone. Page thumbnails and options render immediately.',
      'Adjust compression tier, page ranges, rotation angles, or digital signatures in real time.',
      'Download your finished document instantly with zero watermarks or page-count paywalls.',
    ],
    faqs: [
      {
        q: 'Can OCR extract text from scanned photos of printed pages?',
        a: 'Yes. The OCR PDF and PDF to Word tools include local Tesseract optical character recognition that reads text inside image-only scans.',
      },
      {
        q: 'Will merging PDFs mix portrait and landscape pages cleanly?',
        a: 'Yes. Each imported page keeps its exact original dimensions and rotation when merged into the final combined document.',
      },
    ],
  },
  image: {
    badge: 'Image & Exam Prep Documentation',
    heading: 'Preparing Exam Portal Photos, Signatures & Transparent Graphics',
    intro:
      'Designed specifically for candidates, designers, and everyday workflows, Image Studio pairs HTML5 Canvas acceleration with binary-search quality tuning so you hit exact portal KB limits and official 300 DPI biometric dimensions effortlessly.',
    guideSlug: 'target-kb-exam-photos',
    guideLabel: 'Read Deep-Dive: Biometric Photos & Exact KB Limits',
    highlights: [
      {
        title: 'Exact KB Targeting & Size Padding',
        body: 'Compress portraits strictly below 20KB, 50KB, or 100KB with unsharp convolution filtering, or pad compliant JFIF/PNG comment chunks when portals enforce a minimum KB floor.',
      },
      {
        title: 'Global Biometric Passport Presets',
        body: 'Generate compliant India (35×45mm), US (2×2"), UK, EU Schengen, Canada, and Australia passport photos, add candidate Name & Date of Photo (DoP) banners, and export printable 4×6 sheets.',
      },
      {
        title: 'Clean Alpha Cutouts & Redaction',
        body: 'Remove backgrounds via border flood-fill with edge feathering and color de-fringing, clean shadowed paper signatures, or censor Aadhaar/SSN numbers with pixelation and blur boxes.',
      },
    ],
    steps: [
      'Select the exact utility you need, such as Target KB Compressor, Passport Photo Maker, Photo+Signature Joiner, or Background Remover.',
      'Upload your JPG, PNG, or WebP file right from your computer or phone gallery.',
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
        a: 'Yes. It reads camera and GPS tags first and re-encodes a clean pixel canvas without APP1/EXIF blocks before download.',
      },
    ],
  },
  audio: {
    badge: 'Audio Mastering Documentation',
    heading: 'Precision Waveform Cutting, 320 kbps Encoding & Soft Limiting',
    intro:
      'Audio Studio combines real-time Web Audio waveform rendering with server-grade FFmpeg 8.x DSP filtering, giving podcasters, musicians, and video creators clean millisecond edits without installing complex desktop DAWs.',
    guideSlug: 'audio-bitrates-and-waveform-editing',
    guideLabel: 'Read Deep-Dive: 320 kbps MP3, WAV & Loudness Explained',
    highlights: [
      {
        title: 'Zoomable Peak Waveform Canvas',
        body: 'Inspect audio transients up to 5× zoom, drag green/rose In and Out markers, preview only your trimmed selection, and use Spacebar to toggle playback smoothly.',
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
      'Drop any MP3, WAV, FLAC, M4A, or video soundtrack into the dropzone above (or record via your microphone).',
      'Drag the visual In/Out handles to Keep your selection or Remove an unwanted middle section cleanly.',
      'Adjust optional fade-in/fade-out curves, EQ, normalization, or target format bitrate.',
      'Click Export and preview your processed audio right inside the player before saving.',
    ],
    faqs: [
      {
        q: 'What happens if I boost quiet audio to 200% or 300% volume?',
        a: 'Our DSP pipeline automatically engages a lookahead soft limiter (`alimiter`) so louder peaks do not crackle or digitally clip.',
      },
      {
        q: 'Can I isolate audio directly from an MP4 or MKV movie file?',
        a: 'Yes! Drop any video file into Audio Studio or open the Video to Audio tab to extract the full soundtrack or a trimmed timestamp range.',
      },
    ],
  },
  video: {
    badge: 'Video Studio Documentation',
    heading: 'Video Trimming, 9:16 Vertical Shorts & Distortion-Free Framing',
    intro:
      'Edit clips right inside your browser without heavyweight desktop software. Trim unwanted intros, format horizontal videos into vertical 9:16 YouTube Shorts or Instagram Reels, convert segments to lightweight GIFs, and capture HD PNG frame snapshots.',
    guideSlug: 'vertical-video-9-16-shorts-guide',
    guideLabel: 'Read Deep-Dive: Reframing Horizontal Clips for 9:16 Shorts',
    highlights: [
      {
        title: 'Crop, Blurred Backdrop, or Letterbox',
        body: 'Convert 16:9 horizontal video to 9:16 vertical using interactive horizontal pan, soft Gaussian-blurred duplicate background layers, or clean letterboxing.',
      },
      {
        title: 'Even-Dimension H.264 Reliability',
        body: 'All crop and scale filters enforce mod-2 even pixel dimensions automatically so exported MP4 videos play flawlessly across iOS, Android, WhatsApp, and social platforms.',
      },
      {
        title: 'Instant Frame Grabber & Speed Sync',
        body: 'Step frame-by-frame (-0.1s / +0.1s), preview speed & color filters live in the HTML5 player, and snap full-resolution PNG stills from any frame.',
      },
    ],
    steps: [
      'Upload your MP4, MOV, MKV, or WebM clip into Video Studio above.',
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
      'Switch seamlessly between our Video Studio timeline and Waveform Audio Workstation depending on your workflow. Both are backed by studio FFmpeg 8.x processing pipelines with millisecond seek precision and high-bitrate codec presets.',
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
        title: 'Ephemeral Privacy Processing',
        body: 'Media transfers strictly over HTTPS/TLS 1.3 and temporary files purge after export with zero user accounts required.',
      },
    ],
    steps: [
      'Choose Video Editor for trimming, 9:16 Shorts cropping, filters, compression, or GIF creation.',
      'Choose Audio Editor for waveform trimming, 320k conversion, multi-track crossfades, and EQ mastering.',
      'Use the header toggle anytime to switch quickly between both media engines.',
    ],
    faqs: [
      {
        q: 'Do exported videos or audio clips ever contain watermarks?',
        a: 'No. Every video clip and audio track exports completely clean unless you explicitly type custom watermark text.',
      },
      {
        q: 'Can I extract just the music from a video clip?',
        a: 'Yes, choose Audio Editor and upload your MP4/MOV/MKV directly to extract pristine MP3, WAV, or FLAC audio.',
      },
    ],
  },
  calc: {
    badge: 'Actuarial & Mathematical Reference',
    heading: 'Validated Formulas Behind Financial, Health & Scientific Calculators',
    intro:
      'Every calculator in this suite is built directly from textbook financial, clinical, and mathematical equations with explicit boundary protection against division by zero, negative roots, and floating-point drift.',
    guideSlug: 'mortgage-amortization-and-compound-interest',
    guideLabel: 'Read Deep-Dive: Mortgage & Compound Interest Formulas',
    highlights: [
      {
        title: 'Banking-Grade Financial Math',
        body: 'French mortgage & loan EMI amortization schedules, dealer trade-in tax adjustments on auto loans, Annuity Due compounding (annually to daily), and Bengen 4% retirement drawdowns.',
      },
      {
        title: 'Validated Clinical Health Models',
        body: 'WHO BMI thresholds, Mifflin-St Jeor & revised Harris-Benedict BMR equations, Hodgdon & Beckett US Navy body fat logarithms, and Devine/Robinson/Miller/Hamwi ideal weights.',
      },
      {
        title: 'Scientific, Statistics & Crypto RNG',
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
        a: 'No. Every mathematical formula runs strictly in client-side JavaScript inside your own browser.',
      },
      {
        q: 'How accurate is the Random Number Generator?',
        a: 'It uses `window.crypto.getRandomValues` combined with rejection sampling so every integer in your chosen range has an exact uniform probability.',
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
