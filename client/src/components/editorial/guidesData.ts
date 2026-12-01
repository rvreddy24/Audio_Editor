export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideArticle {
  slug: string;
  title: string;
  category: 'Image & Exam Prep' | 'PDF & Documents' | 'Audio & Mastering' | 'Video Editing' | 'Financial Math' | 'Privacy & Security';
  readTime: string;
  updatedDate: string;
  summary: string;
  relatedStudio: 'pdf' | 'image' | 'audio' | 'video' | 'calc';
  relatedStudioLabel: string;
  sections: GuideSection[];
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: 'target-kb-exam-photos',
    title: 'How Biometric Passport Photos & Target KB Compression Work (20KB, 50KB & 300 DPI Explained)',
    category: 'Image & Exam Prep',
    readTime: '5 min read',
    updatedDate: 'December 2026',
    summary:
      'Learn why government recruitment portals, passport applications, and university forms enforce strict 20KB/50KB file limits, how 300 DPI print metadata works, and how to compress photos without blurry artifacts.',
    relatedStudio: 'image',
    relatedStudioLabel: 'Open Image Studio',
    sections: [
      {
        heading: 'Why Exam & Visa Portals Reject Valid Photographs',
        paragraphs: [
          'Online submission portals (including UPSC, SSC, IBPS, GATE, NEET, passport renewal offices, and Schengen visa portals) validate uploaded JPG and PNG files against three independent constraints: maximum file size in kilobytes (typically 20KB to 50KB for portraits and 10KB to 20KB for signatures), exact aspect ratio or pixel dimensions, and embedded print DPI headers.',
          'When you capture a photo on a modern smartphone, the camera outputs a 3-8 MB file at 4000×3000 pixels. Naively reducing JPEG quality to 5% leaves severe compression blocking around facial features and handwritten signature strokes, while naive cropping without adjusting compression triggers file-size validation rejections.',
        ],
      },
      {
        heading: 'How Binary-Search Target KB Compression Works',
        paragraphs: [
          'Instead of guessing a single JPEG quality percentage, our Target KB Compressor runs an automated binary-search optimization loop directly inside your browser canvas:',
        ],
        bullets: [
          'Quality Search Range: Iteratively tests JPEG quantization factors between balanced perceptual quality floors (0.45 to 0.95) to find the highest possible sharpness that stays strictly under your KB cap.',
          'Adaptive Bicubic Downscaling: When quality adjustments alone cannot fit an image under tight limits such as 20KB, the canvas proportionally scales dimensions down step-by-step and applies a light 3×3 unsharp mask convolution so eyes, edges, and handwritten ink remain crisp.',
          'Non-Destructive KB Increase: When portals require a minimum file size (for instance, at least 50KB) for an already crisp scan, our Increase KB tool inserts compliant JPEG comment (COM) markers or PNG tEXt chunks, passing portal checks with zero pixel re-compression loss.',
        ],
      },
      {
        heading: 'Understanding 300 DPI vs. Screen Pixels',
        paragraphs: [
          'DPI (Dots Per Inch) is a physical printing density instruction stored inside the file header (JFIF APP0 for JPEG files or the pHYs chunk for PNG files). A standard Indian or UK biometric passport photo is 35 × 45 mm. At 300 DPI, that physical print dimension equals exactly 413 × 531 pixels (1.38 × 1.77 inches). US passport photos require 2 × 2 inches at 300 DPI, which equals 600 × 600 pixels.',
          'Changing DPI metadata alone does not blur an image; our Passport Photo Maker and DPI Converter calculate exact pixel-to-millimeter ratios automatically and generate ready-to-print 4×6-inch and A4 photo sheets with cutting guides.',
        ],
      },
      {
        heading: 'Best Practices for Scanned Handwritten Signatures',
        paragraphs: [
          'Sign with dark blue or black ink on unlined white paper under even lighting to avoid phone shadows. Using the Signature Resizer automatically whitens paper shadows above threshold luminance, boosts stroke contrast, and targets 10KB to 20KB so portals accept the scan on the first upload.',
        ],
      },
    ],
  },
  {
    slug: 'pdf-compression-and-aes-security',
    title: 'Lossless PDF Compression, Cross-Reference Repair & 256-Bit AES Encryption Explained',
    category: 'PDF & Documents',
    readTime: '6 min read',
    updatedDate: 'December 2026',
    summary:
      'A practical guide to shrinking large PDF files while keeping vector text razor-sharp, repairing damaged PDF cross-reference tables, extracting text with OCR, and securing confidential documents with AES-256.',
    relatedStudio: 'pdf',
    relatedStudioLabel: 'Open PDF & Office Studio',
    sections: [
      {
        heading: 'Why PDF Files Become Bloated and How Compression Shrinks Them',
        paragraphs: [
          'PDF files combine vector paths, embedded font subsets, metadata XML, and raster images. Exported scans or Word-to-PDF files often store uncompressed object dictionaries, duplicate font streams across pages, or oversized embedded images.',
          'Our PDF Compressor applies Flate/object stream compression (`useObjectStreams`) and removes redundant metadata structures while leaving vector typography completely crisp, so legal contracts, resumes, and academic papers shrink significantly without blurry text.',
        ],
      },
      {
        heading: 'Repairing Corrupted PDF Cross-Reference (Xref) Tables',
        paragraphs: [
          'A PDF viewer locates individual pages via a byte-offset index called the Cross-Reference (xref) table at the end of the file. Interrupted downloads or legacy software bugs frequently corrupt those offsets, producing "Failed to load PDF document" errors.',
          'The Repair PDF workspace parses all recoverable page objects in client memory and rebuilds a clean, spec-compliant xref index and trailer dictionary so broken reports can be opened and printed again.',
        ],
      },
      {
        heading: 'OCR vs. Digital Text Extraction (PDF to Word / Excel)',
        paragraphs: [
          'PDF documents fall into two distinct categories:',
        ],
        bullets: [
          'Native Digital PDFs: Generated from Word, Google Docs, or browsers. Characters exist as selectable text coordinates and convert cleanly in milliseconds into DOCX, CSV, XLSX, or Markdown.',
          'Scanned / Image-Based PDFs: Created by flatbed scanners or phone cameras, where every page is a flat bitmap photograph. Optical Character Recognition (OCR) renders pages at high resolution and runs local Tesseract recognition in your browser to convert pixel letters back into searchable text.',
        ],
      },
      {
        heading: 'How 256-Bit AES PDF Encryption Protects Sensitive Records',
        paragraphs: [
          'Standard PDF protection wraps the document stream with 256-bit AES encryption derived from your chosen password, preventing unauthorized viewers from opening, copying, or printing bank statements, tax returns, or identity records. Files are processed ephemerally and never permanently stored.',
        ],
      },
    ],
  },
  {
    slug: 'audio-bitrates-and-waveform-editing',
    title: 'Audio Bitrates, Waveform Trimming & Loudness Normalization (320 kbps MP3 vs WAV vs FLAC)',
    category: 'Audio & Mastering',
    readTime: '5 min read',
    updatedDate: 'December 2026',
    summary:
      'Compare 320 kbps MP3, lossless WAV PCM, FLAC, AAC, and OPUS formats, learn why soft limiting prevents clipping at high volume boost, and master millisecond-precise waveform cutting.',
    relatedStudio: 'audio',
    relatedStudioLabel: 'Open Audio Studio',
    sections: [
      {
        heading: 'Choosing the Right Audio Format & Bitrate',
        paragraphs: [
          'Selecting an audio format balances compatibility, fidelity, and storage size:',
        ],
        bullets: [
          'MP3 (320 kbps CBR via LAME): Studio-grade compressed compatibility across virtually every phone, car stereo, and podcast platform while retaining high-frequency transient detail.',
          'WAV (16-bit / 24-bit PCM): Uncompressed raw waveform samples ideal for video editors, DAWs, and archival mastering where zero perceptual compression is desired.',
          'FLAC (Free Lossless Audio Codec): Bit-for-bit identical audio to WAV while consuming 40% to 55% less disk space.',
          'AAC / M4A & OPUS: High-efficiency modern containers preferred by mobile ecosystems and web streaming platforms at lower bitrates (128k to 256k).',
        ],
      },
      {
        heading: 'Sample Rates: 44.1 kHz vs. 48 kHz',
        paragraphs: [
          'Music distribution historically standardized on 44,100 Hz (matching Audio CDs), whereas film, YouTube, and broadcast video workflows standardize on 48,000 Hz. When extracting audio tracks from MP4/MOV footage for a video timeline, exporting at 48 kHz prevents clock drift and resampling artifacts.',
        ],
      },
      {
        heading: 'Preventing Digital Clipping During Gain Boost & Normalization',
        paragraphs: [
          'Simply multiplying waveform amplitude by 200% pushes loud peaks past 0 dBFS, creating harsh crackling distortion known as digital clipping. Our Audio Effects & Volume processor automatically inserts a lookahead soft limiter (`alimiter`) above 100% gain and supports EBU R128 loudness normalization (`-14 LUFS`), making quiet recordings loud, punchy, and distortion-free.',
        ],
      },
    ],
  },
  {
    slug: 'mortgage-amortization-and-compound-interest',
    title: 'Mortgage Amortization Schedules, Loan EMIs & Compound Interest Math Explained',
    category: 'Financial Math',
    readTime: '6 min read',
    updatedDate: 'December 2026',
    summary:
      'Understand the exact banking amortization formula, why early mortgage payments go mostly toward interest, how trade-in sales tax credits reduce auto loans, and how compounding frequencies grow wealth.',
    relatedStudio: 'calc',
    relatedStudioLabel: 'Open Calculator Studio',
    sections: [
      {
        heading: 'How Fixed-Rate Mortgage & EMI Payments Are Calculated',
        paragraphs: [
          'Banks compute fixed monthly Principal & Interest (P&I) payments using the standard French annuity formula: M = P × [r(1 + r)^n] / [(1 + r)^n − 1], where P is loan principal after down payment, r is the monthly interest rate (annual rate ÷ 12 ÷ 100), and n is total monthly payments (years × 12). When interest is 0%, payments divide evenly as P / n.',
          'Each month, interest is charged strictly on the remaining unpaid principal balance. Because that balance is highest in Year 1, most of your early monthly payment covers interest, gradually shifting toward principal reduction as the year-by-year amortization schedule progresses.',
        ],
      },
      {
        heading: 'Auto Loan Trade-In Tax Credits Explained',
        paragraphs: [
          'In many jurisdictions, trading in an existing vehicle reduces the taxable purchase basis before sales tax is calculated: Taxable Amount = Vehicle Price - Trade-In Value. Total Financed Amount then adds sales tax and subtracts both trade-in equity and cash down payment, significantly lowering total interest over a 60- or 72-month term.',
        ],
      },
      {
        heading: 'Compounding Frequency & Retirement Safe Withdrawal Math',
        paragraphs: [
          'Interest compounded daily or monthly earns slightly more than annual compounding at the same nominal APR because earned interest itself begins earning yield sooner. Our Compound Interest Simulator pairs Principal growth with monthly Annuity Due deposits, while the Retirement Planner models long-term portfolio growth against customizable safe withdrawal rates (such as the classic 4% drawdown rule).',
        ],
      },
    ],
  },
  {
    slug: 'client-side-wasm-privacy-architecture',
    title: 'How Zero-Upload Browser Processing Protects Confidential Documents',
    category: 'Privacy & Security',
    readTime: '4 min read',
    updatedDate: 'December 2026',
    summary:
      'Discover how modern web standards (HTML5 Canvas, WebAssembly (Wasm), and Web Audio API) process PDFs, photos, and calculations locally inside your device sandbox without server storage.',
    relatedStudio: 'pdf',
    relatedStudioLabel: 'Explore Privacy-First Tools',
    sections: [
      {
        heading: 'The Hidden Risk of Cloud-Based File Converters',
        paragraphs: [
          'Most online file tools operate as upload proxies: you send bank PDFs, tax filings, contracts, or biometric ID scans across the internet to a remote server, trust unknown retention policies, and download the output. Even short-lived temporary storage introduces unnecessary network exposure.',
        ],
      },
      {
        heading: 'How Local Browser Sandboxing Works on rajvarshith.com',
        paragraphs: [
          'Modern web browsers ship hardware-accelerated engines capable of performing heavy math directly on your CPU and GPU:',
        ],
        bullets: [
          'HTML5 Canvas 2D Engine: Powers Target KB compression, passport photo sheets, redaction boxes, background flood-fill cutouts, and pixel-level EXIF stripping without transmitting a single pixel externally.',
          'Client-Side PDF & Office Parsing: Merges, splits, rotates, watermarks, crops, and compiles DOCX/XLSX/PPTX files directly inside isolated tab ArrayBuffers that automatically wipe from RAM when you close the page.',
          'Web Audio API & Ephemeral Media Pipelines: Decodes audio buffers locally for zero-latency waveform scrubbing, while heavier FFmpeg/QPDF tasks transmit over TLS 1.3 encrypted connections and delete immediately after processing.',
        ],
      },
    ],
  },
  {
    slug: 'vertical-video-9-16-shorts-guide',
    title: 'How to Reframe Landscape Video for 9:16 Vertical Shorts & Reels Without Stretching',
    category: 'Video Editing',
    readTime: '4 min read',
    updatedDate: 'December 2026',
    summary:
      'Compare center crop-to-fill, blurred duplicate backgrounds, and letterbox padding when converting 16:9 widescreen clips into vertical 9:16 social video.',
    relatedStudio: 'video',
    relatedStudioLabel: 'Open Video Studio',
    sections: [
      {
        heading: 'Three Clean Ways to Convert 16:9 Footage to 9:16 Vertical',
        paragraphs: [
          'Forcing a 1920×1080 horizontal clip directly into a 1080×1920 frame without aspect logic squashes subjects unnaturally. Our Video Studio provides three distortion-free framing modes:',
        ],
        bullets: [
          'Crop to Fill (Pan X / Y): Extracts a full-height 9:16 vertical window across the horizontal source, letting you pan left or right to keep your subject centered for crisp fullscreen Shorts.',
          'Blurred Backdrop Fit: Preserves the entire widescreen frame horizontally in the center while filling the top and bottom bars with a soft Gaussian-blurred copy of the active video (`boxblur`).',
          'Classic Letterbox Padding: Displays the full horizontal composition framed cleanly against solid black bars.',
        ],
      },
      {
        heading: 'Why Even-Pixel Dimensions Matter for H.264 MP4 Compatibility',
        paragraphs: [
          'Standard H.264 (`yuv420p`) video encoders subsample chroma color channels in 2×2 pixel blocks. Odd widths or heights cause encoder errors or green borders on mobile players. Our reframing pipeline automatically clamps crop coordinates and output resolutions to even integers so exported clips play reliably on iOS, Android, YouTube Shorts, and Instagram.',
        ],
      },
    ],
  },
];
