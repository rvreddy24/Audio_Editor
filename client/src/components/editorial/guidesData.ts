export interface GuideTable {
  headers: string[];
  rows: string[][];
}

export interface GuideCallout {
  tone: 'info' | 'warning';
  title: string;
  body: string;
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: GuideTable;
  callout?: GuideCallout;
}

export interface GuideFaq {
  q: string;
  a: string;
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
  faqs: GuideFaq[];
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: 'target-kb-exam-photos',
    title: 'How Biometric Passport Photos & Target KB Compression Work (20KB, 50KB & 300 DPI Explained)',
    category: 'Image & Exam Prep',
    readTime: '6 min read',
    updatedDate: 'December 2026',
    summary:
      'Learn why government recruitment portals, passport applications, and university forms enforce strict 20KB/50KB limits and 300 DPI rules, how binary-search canvas compression preserves clarity, and how to fix common upload rejections.',
    relatedStudio: 'image',
    relatedStudioLabel: 'Open Image Studio',
    sections: [
      {
        heading: 'Why Exam, Job & Visa Portals Reject Valid Photographs',
        paragraphs: [
          'Online submission portals—including UPSC, SSC, IBPS, GATE, NEET, passport renewal offices, and Schengen or US visa portals—validate uploaded JPG and PNG files against four strict automated checks: maximum and minimum file size in kilobytes (typically 20KB to 50KB for portraits and 10KB to 20KB for signatures), exact pixel dimensions or physical aspect ratios, embedded print DPI headers, and color-space/format rules (standard baseline sRGB JPEG rather than HEIC or CMYK).',
          'Modern smartphone cameras capture portraits at 12 to 48 megapixels, producing 3 MB to 8 MB files at 4000 x 3000 pixels. When candidates try to shrink a 5 MB file down to 20KB using a basic slider or messaging app screenshot, two problems appear immediately: extreme JPEG quantization turns eyes and handwritten signature strokes into blocky artifacts, or the dimensions shrink so far that the portal rejects the file for falling below minimum pixel width.',
          'Preparing a compliant photo on the first attempt requires balancing pixel dimensions, JPEG compression quality, lighting contrast, and file-header metadata together rather than adjusting one slider blindly.',
        ],
      },
      {
        heading: 'Official Dimensions & KB Reference Table (300 DPI Standards)',
        paragraphs: [
          'Different countries and recruitment boards specify distinct physical millimeter or inch ratios. At 300 DPI (Dots Per Inch), every inch of printed photo equals 300 digital pixels. Use the reference table below to verify target sizes before uploading:',
        ],
        table: {
          headers: ['Application / Country', 'Physical Size', 'Pixels at 300 DPI', 'Typical Portal KB Limit'],
          rows: [
            ['India Passport / Visa / UPSC / SSC', '35 x 45 mm', '413 x 531 px', '20 KB – 50 KB (JPG)'],
            ['US Passport / Visa (DS-160)', '2 x 2 inches (51 x 51 mm)', '600 x 600 px', 'Under 240 KB (JPG)'],
            ['UK & EU Schengen Passport', '35 x 45 mm', '413 x 531 px', '50 KB – 500 KB (JPG)'],
            ['Canada Passport / PR Card', '50 x 70 mm', '591 x 827 px', '60 KB – 240 KB (JPG)'],
            ['Exam Handwritten Signature', '35 x 15 mm (approx.)', '140 x 60 to 300 x 100 px', '10 KB – 20 KB (JPG)'],
            ['Combined Photo + Signature Card', 'Vertical or Side-by-Side', '413 x 680 px (approx.)', 'Under 50 KB (JPG)'],
          ],
        },
      },
      {
        heading: 'How Binary-Search Target KB Compression Works Inside Your Browser',
        paragraphs: [
          'Instead of making you guess a JPEG quality number ten times in a row, our Target KB Compressor runs a deterministic binary-search loop locally inside your browser using the HTML5 Canvas engine. Your portrait or ID photo never leaves your device.',
        ],
        bullets: [
          'Step 1 — Strip Non-Essential Metadata: Smartphone photos routinely carry 30KB to 120KB of invisible EXIF camera data, embedded thumbnails, and GPS coordinates. Re-encoding on an HTML5 canvas drops bloated headers immediately, saving kilobytes before touching image quality.',
          'Step 2 — Binary-Search Quantization: The algorithm tests JPEG quality factors inside a balanced perceptual range (0.45 to 0.95) in log2 iterations, locking onto the highest visual sharpness that stays strictly below your requested KB ceiling (for example, 48.7 KB for a 50 KB cap).',
          'Step 3 — Adaptive Bicubic Downscaling & Edge Sharpening: If a high-resolution image cannot reach a tight limit like 20KB through quality alone, the engine proportionally scales dimensions down in controlled steps and applies a subtle 3 x 3 unsharp convolution kernel so pupils, collar lines, and ink strokes remain clear.',
          'Step 4 — Lossless Minimum-KB Padding: When a portal rejects a clean 14KB signature because its validator demands a minimum of 20KB, our Increase KB utility inserts standards-compliant JPEG COM comment segments or PNG tEXt chunks. File size rises to the exact target with zero additional pixel re-compression.',
        ],
      },
      {
        heading: 'Worked Example: Preparing an SSC / UPSC Portrait + Signature Under 50KB',
        paragraphs: [
          'Suppose your phone portrait is 4.2 MB (3024 x 4032 px) and the exam form requires a 35 x 45 mm portrait with your Name and Date of Photograph (DoP) stamped at the bottom, sized between 20KB and 50KB, plus a separate signature between 10KB and 20KB.',
          'First, open the Passport Photo Maker, pick the 35 x 45 mm (300 DPI) preset, align your head inside the biometric oval so 70% to 80% of the vertical frame covers chin to crown, and choose a plain light background. Next, if required by the notice, add the white Name & DoP strip in the Name & Date on Photo tool so text sits crisply at the bottom without overlapping your chin. Finally, run Target KB Compressor with a 45KB target (giving a safe margin under 50KB).',
          'For your signature, write with dark blue or black gel ink on unlined white paper under even daylight to avoid phone shadows. Open Signature Resizer, crop tightly around the ink, enable shadow whitening to turn gray paper pure white, and compress to 15KB. Both files are ready in under two minutes with zero server uploads.',
        ],
      },
      {
        heading: 'Troubleshooting Checklist for Stubborn Portal Rejections',
        paragraphs: [
          'If a government or university portal still rejects your file after hitting the right KB size, verify these five frequently overlooked causes:',
        ],
        bullets: [
          'File Extension Case & Spaces: Rename files to simple alphanumeric names such as candidate_photo.jpg with lowercase .jpg instead of .jpeg, .webp, or filenames containing spaces or special symbols.',
          'Decimal vs. Binary Kilobytes: Some validators measure 1 KB as 1,024 bytes while others use 1,000 bytes. Setting your compression target 2KB to 3KB below the strict maximum (for example, 47KB for a 50KB cap) prevents boundary rejections.',
          'Missing 300 DPI Header: If a form specifically inspects print resolution metadata, run your finished file through Convert Image DPI at 300 DPI to write explicit JFIF APP0 density markers without blurring pixels.',
          'Eyeglass Glare & Heavy Shadows: Biometric automated checks flag bright reflections on lenses, tilted heads, or uneven shadows behind ears. Stand facing a window with a plain wall one meter behind you.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Does changing DPI from 72 to 300 make a blurry low-resolution photo sharp?',
        a: 'No. DPI is a print-density instruction stored in the file header telling printers how many pixels to pack into each physical inch. To print sharply at 35 x 45 mm and 300 DPI, the image needs at least 413 x 531 actual pixels before setting the 300 DPI header.',
      },
      {
        q: 'Are my passport photos and handwritten signatures uploaded to a server?',
        a: 'No. All 22 tools in Image Studio run 100% locally inside your browser canvas memory. Your identity photographs and signatures never leave your device.',
      },
      {
        q: 'How can I print multiple passport photos cheaply at a local photo shop?',
        a: 'Use the 4 x 6 inch or A4 printable sheet export inside Passport Photo Maker. It tiles 8 compliant photos at exact 300 DPI physical dimensions with clean cut lines so you can print an entire sheet for the cost of a single standard postcard print.',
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
      'A practical engineering guide to shrinking bloated PDFs without blurring vector text, repairing damaged cross-reference tables, understanding OCR vs. native text conversion, and securing sensitive files with AES-256.',
    relatedStudio: 'pdf',
    relatedStudioLabel: 'Open PDF & Office Studio',
    sections: [
      {
        heading: 'Why PDF Files Become Bloated & How Vector-Preserving Compression Works',
        paragraphs: [
          'A Portable Document Format (PDF) file is an object container that mixes vector drawing instructions, embedded TrueType or OpenType font subsets, XML metadata streams, interactive form annotations, and raster bitmap images. When Microsoft Word, web browsers, or flatbed scanner apps export a PDF, they frequently leave uncompressed object dictionaries, redundant font tables repeated across merged sections, hidden revision histories, and oversized 300+ DPI embedded photographs.',
          'Many online "extreme" PDF compressors take a destructive shortcut: they rasterize every page into a low-quality JPEG picture. While that shrinks file size, it destroys selectable text, breaks hyperlinks, ruins accessibility screen readers, and leaves legal clauses or financial numbers visibly fuzzy when zoomed or printed.',
          'Our browser-local PDF Compressor takes a structure-first approach. Using Flate object stream packing (combining indirect objects into compressed streams) and stripping redundant metadata fields, it reduces structural overhead while keeping every vector glyph, hairline chart, and table border razor-sharp at 400% zoom.',
        ],
      },
      {
        heading: 'Choosing the Right PDF Processing Method (Quick Reference)',
        paragraphs: [
          'Different PDF workflows require different internal techniques and privacy models. The table below outlines how each major PDF operation behaves on rajvarshith.com:',
        ],
        table: {
          headers: ['Workflow', 'How It Works Internally', 'Execution Location', 'Best Use Case'],
          rows: [
            ['Compress / Merge / Split / Rotate', 'PDF object graph & Flate stream repackaging', '100% Browser-Local', 'Resumes, contracts, reports, bank forms'],
            ['Repair PDF', 'Re-parses surviving page objects & rebuilds xref index', '100% Browser-Local', 'Interrupted downloads, legacy app corruption'],
            ['PDF to Word / Excel (Digital)', 'Reads native text coordinates & table alignment', '100% Browser-Local', 'Editable documents exported from Office/Docs'],
            ['OCR PDF (Scanned Pages)', 'Renders bitmap pages & runs local Tesseract OCR', '100% Browser-Local', 'Flatbed scans, printed receipts, phone photos'],
            ['Protect PDF (AES-256)', 'QPDF 256-bit AES encryption over TLS 1.3 HTTPS', 'Encrypted Server (Deleted Immediately)', 'Tax filings, paystubs, legal disclosures'],
            ['Unlock PDF (Authorized)', 'QPDF decryption using your known existing password', 'Encrypted Server (Deleted Immediately)', 'Removing password on documents you own'],
          ],
        },
      },
      {
        heading: 'How Corrupted PDF Cross-Reference (Xref) Tables Break Documents',
        paragraphs: [
          'Every PDF viewer relies on a byte-offset directory near the end of the file called the Cross-Reference (xref) table. Instead of reading a 50-page manual sequentially from byte zero, the viewer jumps straight to the trailer dictionary, reads the xref table, and looks up exact byte offsets for Page 1, Font 3, or Image 12.',
          'If a browser download terminates 2 KB early, an email attachment gets truncated, or a legacy ERP system writes mismatched byte counts after an incremental save, standard readers display "Failed to load PDF document" or blank pages even though 99% of the actual page data is still intact inside the file.',
          'Our Repair PDF tool parses the raw document in browser memory with tolerant object scanning, recovers intact page streams, and writes a fresh, specification-compliant xref index and trailer dictionary so the document opens and prints normally again.',
        ],
      },
      {
        heading: 'Native Digital Text Extraction vs. Optical Character Recognition (OCR)',
        paragraphs: [
          'A common point of confusion when converting a PDF into editable Word (DOCX), Excel (XLSX/CSV), or Markdown is why some files convert instantaneously with perfect spelling while others appear empty until OCR runs. PDFs fall into two distinct categories:',
        ],
        bullets: [
          'Native Digital PDFs: Exported directly from Word, Google Docs, LaTeX, or browser Print-to-PDF. Every letter is stored as a Unicode character code paired with exact X/Y page coordinates. Converting these to DOCX, Excel tables, or Markdown runs in milliseconds locally with virtually 100% character accuracy.',
          'Scanned or Image-Only PDFs: Produced by physical office scanners or smartphone camera apps. Every page is simply an embedded JPEG or TIFF photograph with no hidden text layer. To extract editable text, our OCR PDF workspace renders each page cleanly and runs Tesseract optical character recognition locally inside your browser.',
          'Practical Tip for Higher OCR Accuracy: Straighten tilted pages first using Rotate PDF and ensure high dark-on-white contrast. Multi-column newspapers or handwritten cursive notes will still require light manual proofreading after recognition.',
        ],
      },
      {
        heading: '256-Bit AES Encryption, Redaction & Authorized Decryption Best Practices',
        paragraphs: [
          'Not all PDF security features protect data the same way. Drawing a black rectangle on top of a Social Security or bank account number in a basic PDF editor often leaves the underlying selectable text completely intact—anyone can copy-paste right through the black box. True privacy requires flattening or permanently removing the covered region, which our Redact PDF tool handles by rasterizing sanitized areas so hidden text cannot be extracted.',
          'When you need to transmit sensitive records—such as tax returns, loan applications, or employment contracts—Protect PDF wraps the file in modern 256-bit AES encryption using QPDF over TLS 1.3 HTTPS. Temporary input and output files are unlinked from server disk immediately once your encrypted download finishes, and your password is never logged.',
          'Similarly, Authorized PDF Unlock removes encryption from a PDF document you own or are legally authorized to modify by verifying the existing document password. It never attempts to crack or bypass unknown passwords.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Why did my already-compressed scanned PDF barely shrink after lossless compression?',
        a: 'Scanned PDFs consist mostly of embedded JPEG images that are already compressed. Object-stream compression removes structural overhead while preserving full resolution. To shrink heavy image scans further, convert pages or downscale embedded images carefully while checking legibility.',
      },
      {
        q: 'Which PDF tools upload files to the server vs. staying in my browser?',
        a: '31 of our 33 PDF & Office tools (including Merge, Split, Compress, OCR, Redact, Sign, Repair, and Word/Excel/PPT conversions) execute 100% locally in your browser. Only Protect PDF (AES-256 encryption) and Authorized Unlock PDF transmit over encrypted HTTPS to QPDF (up to 95 MB) and delete temporary files immediately upon response.',
      },
      {
        q: 'Can I unlock a PDF if I forgot its password?',
        a: 'No. For security and legal compliance, our Unlock PDF tool strictly requires you to enter the document’s current valid password to export an unencrypted copy of a file you are authorized to access.',
      },
    ],
  },
  {
    slug: 'audio-bitrates-and-waveform-editing',
    title: 'Audio Bitrates, Waveform Trimming & Loudness Normalization (320 kbps MP3 vs WAV vs FLAC)',
    category: 'Audio & Mastering',
    readTime: '6 min read',
    updatedDate: 'December 2026',
    summary:
      'Compare 320 kbps MP3, uncompressed WAV PCM, FLAC, AAC, and OPUS formats, learn when to use 44.1 kHz vs 48 kHz sample rates, avoid digital clipping during gain boosts, and master clean waveform cuts.',
    relatedStudio: 'audio',
    relatedStudioLabel: 'Open Audio Studio',
    sections: [
      {
        heading: 'Lossy vs. Lossless Audio Formats: Choosing the Right Codec & Bitrate',
        paragraphs: [
          'Every digital audio file represents continuous sound pressure waves as discrete numerical samples measured thousands of times per second. How those samples are stored determines whether your export sounds pristine across studio headphones, car stereos, and smartphone speakers—or thin and metallic with audible pre-echo around cymbals and sibilant speech.',
          'Choosing the right format depends on whether the file is an archival master, an intermediate track for video editing, or a final release for streaming and sharing. Use this codec comparison to pick the optimal target format in Audio Studio:',
        ],
        table: {
          headers: ['Format', 'Compression Type', 'Typical Size (3 min Stereo)', 'Best Practical Use Case'],
          rows: [
            ['WAV (16-bit PCM)', 'Uncompressed Lossless', '~31 MB', 'Video timelines, DAW mastering, raw voiceovers'],
            ['FLAC', 'Compressed Lossless', '~16 – 20 MB', 'Archival masters, audiophile libraries (exact bit-for-bit WAV equivalent)'],
            ['MP3 (320 kbps CBR)', 'High-Bitrate Lossy (LAME)', '~7.2 MB', 'Universal compatibility across phones, cars, podcasts, and players'],
            ['AAC / M4A (192–256k)', 'Modern Lossy', '~4.5 – 5.8 MB', 'Apple ecosystem, mobile sharing, YouTube/social uploads'],
            ['OPUS (96–160k)', 'Ultra-Efficient Lossy', '~2.2 – 3.6 MB', 'Voice recordings, web embeds, low-bandwidth speech & music'],
          ],
        },
      },
      {
        heading: 'Sample Rates Explained: Why 44.1 kHz and 48 kHz Both Exist',
        paragraphs: [
          'By the Nyquist-Shannon sampling theorem, capturing the upper limit of human hearing (roughly 20 kHz) requires sampling at more than twice that frequency. Compact Discs standardized on 44,100 Hz (44.1 kHz), which remains the baseline for standalone music distribution and podcasts.',
          'Film, television, YouTube, and DSLR/smartphone cameras standardized on 48,000 Hz (48 kHz) because 48,000 divides evenly across standard video frame rates such as 24 fps, 25 fps, 30 fps, and 60 fps. When you extract an audio track from an MP4 or MOV recording to edit and re-import into a video project, keeping the export at 48 kHz avoids audio-video synchronization drift and unnecessary sample-rate conversion.',
          'Important rule of thumb: never convert a low-bitrate 96 kbps MP3 into a 320 kbps MP3 or 96 kHz WAV expecting missing frequencies to magically return. Upsampling increases file size without recovering detail discarded during earlier lossy compression—always edit from the highest-quality source file you possess.',
        ],
      },
      {
        heading: 'Millisecond Waveform Trimming, Zero-Crossings & Smooth Fades',
        paragraphs: [
          'Cutting an audio track cleanly is more subtle than picking rough second marks. If a cut slices abruptly through the middle of a loud bass note or spoken consonant, the waveform amplitude drops instantaneously from a high value to zero, producing an audible "click" or "pop" at the splice boundary.',
        ],
        bullets: [
          'Zoom Before Placing Markers: Use up to 5x waveform zoom in Audio Studio to locate natural breath pauses or quiet valleys between beats before setting your In and Out handles.',
          'Apply Short Micro-Fades: Even a tiny 0.05-second to 0.25-second fade-in and fade-out completely eliminates boundary clicks when trimming voiceovers, ringtones, or background loops.',
          'Keep vs. Remove Middle Section: Use Keep mode to isolate a highlight clip, or switch to Remove mode to excise a cough, long silence, or mistaken take right out of the middle of a recording while keeping both outer halves stitched smoothly.',
          'Crossfade Multi-Track Merges: When joining two songs or podcast segments in Merge Audio, a 1-second to 3-second crossfade blends transitions smoothly without jarring dead air.',
        ],
      },
      {
        heading: 'Loudness Normalization (-14 LUFS) & Preventing Digital Clipping',
        paragraphs: [
          'Digital audio has an absolute ceiling called 0 dBFS (decibels relative to full scale). When a quiet voice memo is amplified blindly by 250% or 300%, soft speech becomes audible, but loud peaks—like laughter, claps, or plosive "P" sounds—slam straight past 0 dBFS. The waveform tops get sheared flat, producing harsh, irreversible crackling distortion called digital clipping.',
          'Professional mastering solves this with two complementary tools built into our Effects & Quality tab: EBU R128 loudness normalization and lookahead soft limiting. EBU R128 measures perceived human loudness over time (targeting -14 LUFS, the standard reference for YouTube and Spotify) rather than chasing a single brief spike. Whenever you push volume gain above 100%, our FFmpeg pipeline automatically inserts a lookahead soft limiter (alimiter) to smoothly tame transients right below 0 dBFS so recordings sound full, warm, and loud without crackling.',
        ],
      },
      {
        heading: 'Privacy, File Limits & Ephemeral Server Processing',
        paragraphs: [
          'Because native FFmpeg codecs (LAME MP3, libopus, FLAC, EBU R128 loudnorm, and multi-track crossfade filtergraphs) outperform browser-only encoders in speed and reliability, Audio Studio uploads tracks over TLS 1.3 encrypted HTTPS to our isolated processing backend (supporting files up to 95 MB). Uploaded sources and rendered exports remain available temporarily so you can stream previews and download results, and are automatically purged from server disk within 30 minutes.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Is 320 kbps MP3 noticeably worse than WAV for everyday listening?',
        a: 'In blind listening tests, 320 kbps CBR MP3 encoded with LAME is acoustically transparent to the vast majority of listeners on consumer headphones and speakers. Use WAV or FLAC when you plan to edit, pitch-shift, or re-encode the track again later.',
      },
      {
        q: 'What is the maximum audio or video file size supported in Audio Studio?',
        a: 'Audio Studio accepts audio and video files up to 95 MB per upload over encrypted HTTPS, and temporary files are automatically purged from our processing server within 30 minutes.',
      },
      {
        q: 'Why does my extracted video soundtrack sound quieter than commercial music?',
        a: 'Camera microphones record with generous headroom (often around -24 LUFS) to avoid sudden distortion outdoors. Enabling EBU R128 normalization (-14 LUFS) or applying a moderate volume boost with automatic soft limiting brings dialogue to crisp, broadcast-ready levels.',
      },
    ],
  },
  {
    slug: 'mortgage-amortization-and-compound-interest',
    title: 'Mortgage Amortization Schedules, Loan EMIs & Compound Interest Math Explained',
    category: 'Financial Math',
    readTime: '7 min read',
    updatedDate: 'December 2026',
    summary:
      'Understand the fixed-rate French amortization equation with worked examples, learn why early mortgage payments go mostly toward interest, calculate auto loan trade-in tax credits, and compare compounding frequencies and retirement withdrawal rules.',
    relatedStudio: 'calc',
    relatedStudioLabel: 'Open Calculator Studio',
    sections: [
      {
        heading: 'How Fixed-Rate Mortgage & Loan EMI Payments Are Calculated',
        paragraphs: [
          'Whether you are evaluating a 30-year fixed home mortgage, a 5-year personal loan, or an equated monthly installment (EMI) plan, lenders compute your fixed monthly Principal & Interest (P&I) payment using the standard French annuity formula: M = P x [r(1 + r)^n] / [(1 + r)^n - 1]. Here, P is the financed loan principal (purchase price minus down payment), r is the periodic monthly interest rate (annual nominal APR divided by 12 and by 100), and n is the total number of monthly payments (loan term in years multiplied by 12). When the interest rate is 0%, the equation simplifies cleanly to P / n.',
          'Each month, interest accrues strictly on the unpaid principal balance remaining from the prior month. Because your remaining balance is highest on Day 1, interest consumes the majority of every early monthly payment. Over time, as each installment chips away at principal, slightly less interest accrues the following month, accelerating principal reduction toward the end of the term.',
        ],
        callout: {
          tone: 'warning',
          title: 'Educational & Financial Disclaimer',
          body: 'All formulas, worked examples, and calculator outputs on rajvarshith.com are provided strictly for educational and estimation purposes. They do not constitute financial, investment, mortgage, legal, or tax advice. Actual lender APRs, closing costs, private mortgage insurance (PMI), origination fees, local property taxes, and tax deductions vary widely. Always consult a licensed financial advisor, mortgage officer, or CPA before making borrowing or investment commitments.',
        },
      },
      {
        heading: 'Worked Example: $320,000 Mortgage at 6.5% APR (30-Year vs. 15-Year)',
        paragraphs: [
          'Consider a $400,000 home purchase with a 20% down payment ($80,000), leaving a $320,000 loan principal at 6.5% annual interest (monthly rate r = 0.065 / 12 = 0.0054167). Comparing a 30-year term (360 months) against a 15-year term (180 months) illustrates why loan duration dramatically alters lifetime interest cost:',
          'Notice that on the 30-year loan, nearly 86% of your first monthly payment goes purely to interest ($1,733.33), leaving only $289.29 to reduce your balance. Even making one extra principal payment per year—or reviewing our year-by-year amortization table before choosing a term—can shave years off repayment and tens of thousands of dollars off lifetime interest.',
          'Also remember that Principal & Interest is only part of monthly housing cost (PITI). Our Mortgage Calculator lets you include annual property taxes and homeowners insurance alongside P&I so your budget reflects realistic monthly cash flow.',
        ],
        table: {
          headers: ['Metric', '30-Year Fixed (6.5%)', '15-Year Fixed (6.5%)', 'Difference'],
          rows: [
            ['Monthly P&I Payment', '$2,022.62', '$2,787.54', '+$764.92 / month'],
            ['Month 1 Interest Portion', '$1,733.33 (85.7%)', '$1,733.33 (62.2%)', 'Same Month-1 interest'],
            ['Month 1 Principal Portion', '$289.29 (14.3%)', '$1,054.21 (37.8%)', '+$764.92 faster equity'],
            ['Total Interest Paid Over Term', '$408,142.36', '$181,757.87', 'Saves $226,384.49'],
            ['Total P&I Repaid', '$728,142.36', '$501,757.87', '31% lower total cost'],
          ],
        },
      },
      {
        heading: 'Auto Loan Financing & Trade-In Sales Tax Credits',
        paragraphs: [
          'Vehicle financing includes a subtle regional rule that many simple loan calculators overlook: trade-in sales tax credits. In a majority of US states and several other jurisdictions, trading in your current car to the dealership reduces the taxable purchase price before sales tax is calculated:',
        ],
        bullets: [
          'Taxable Basis = max(0, Vehicle Price - Trade-In Value). On a $32,000 car with an $8,000 trade-in and 7% sales tax, tax applies to $24,000 ($1,680) instead of $32,000 ($2,240)—saving $560 immediately.',
          'Total Financed Loan = Vehicle Price + Sales Tax - Trade-In Equity - Cash Down Payment.',
          'Because vehicle values depreciate rapidly in Years 1 to 3, stretching an auto loan to 72 or 84 months lowers the monthly bill but increases total interest and raises the risk of negative equity ("being upside down" on the loan).',
        ],
      },
      {
        heading: 'Compounding Frequency & Retirement Safe Withdrawal Math',
        paragraphs: [
          'Compound interest works in the opposite direction of loan amortization: time becomes your strongest ally because previously earned interest begins generating its own returns. For an initial lump sum P invested at nominal annual rate r compounded m times per year over t years, future value equals P x (1 + r / m)^(m x t).',
          'For example, $10,000 growing at 8% nominal return for 20 years reaches $46,609.57 with annual compounding (m = 1), $49,268.03 with monthly compounding (m = 12), and $49,521.64 with daily compounding (m = 365). When paired with consistent monthly deposits (such as $500 per month modeled in our Compound Interest Simulator), regular contributions often outpace the initial deposit by more than 4 to 1 over two decades.',
          'For retirement planning, our Retirement Calculator projects nominal portfolio growth to your target retirement age and estimates annual and monthly sustainable income using a customizable withdrawal rate (defaulting to the classic 4% Bengen study benchmark, adjusted for your own risk tolerance). Because inflation erodes future purchasing power, many planners test conservative real returns (for example, 5% to 6% real return rather than 8% to 10% nominal return) to inspect results in today’s dollars.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Why does my lender’s quoted APR differ slightly from the interest rate?',
        a: 'The nominal interest rate calculates your base monthly P&I payment, whereas Annual Percentage Rate (APR) rolls lender origination fees, discount points, and certain closing charges into an effective annualized borrowing cost for apples-to-apples comparison.',
      },
      {
        q: 'Are my salary, loan figures, or retirement savings sent to any server?',
        a: 'No. All 22 calculators execute 100% locally in client-side JavaScript inside your browser. No financial or health inputs are ever transmitted or stored.',
      },
      {
        q: 'Should I pay off my mortgage early or invest extra cash?',
        a: 'Paying extra mortgage principal guarantees a risk-free return equal to your loan interest rate (before tax considerations), whereas market investing carries higher historical average returns alongside volatility risk. Discuss your tax bracket, emergency fund, and goals with a licensed financial advisor.',
      },
    ],
  },
  {
    slug: 'client-side-wasm-privacy-architecture',
    title: 'How Browser-Local Processing & Encrypted Ephemeral Pipelines Protect Your Files',
    category: 'Privacy & Security',
    readTime: '5 min read',
    updatedDate: 'December 2026',
    summary:
      'Learn how HTML5 Canvas, WebAssembly, and client-side JavaScript process 75 PDF, image, and calculator tools locally on your device—and how encrypted HTTPS pipelines handle heavy media and AES-256 PDF crypto with strict auto-purge rules.',
    relatedStudio: 'pdf',
    relatedStudioLabel: 'Explore Privacy-First Tools',
    sections: [
      {
        heading: 'The Hidden Privacy Risk of Traditional Cloud File Converters',
        paragraphs: [
          'For more than a decade, most online file utilities worked identically: regardless of whether you only wanted to rotate a single PDF page, crop a passport photograph, or compute a loan schedule, the site uploaded your file to remote cloud storage, queued it on shared worker servers, stored outputs in public or obscure bucket URLs, and asked you to trust vague retention promises.',
          'Even reputable cloud converters create unnecessary exposure when handling sensitive records—such as Aadhaar or passport scans, tax returns, signed employment contracts, medical invoices, or handwritten signatures. Once a document leaves your device, its confidentiality depends entirely on remote server logging, third-party storage retention, and breach prevention.',
        ],
      },
      {
        heading: 'A Transparent Hybrid Architecture: What Runs Locally vs. On Server',
        paragraphs: [
          'Modern web browsers now ship fast, sandboxed execution engines capable of doing almost all everyday document, graphic, and math processing right on your own CPU and GPU. At rajvarshith.com, we follow a strict data-minimization principle: run everything locally whenever browser APIs can deliver desktop-grade quality, and be 100% transparent about the exact four workflows that require native server binaries.',
        ],
        table: {
          headers: ['Suite / Tool Group', 'Execution Engine', 'Leaves Device?', 'Retention Policy'],
          rows: [
            ['31 PDF & Office Tools (Merge, Split, Compress, OCR, Redact, Sign, Office)', 'Browser JS / PDF-lib / PDF.js / Tesseract.js', 'No (100% Local)', 'Wiped when browser tab closes'],
            ['All 22 Image Studio Tools (KB Compress, Passport, BG Remove, EXIF Strip)', 'Browser HTML5 Canvas 2D', 'No (100% Local)', 'Wiped when browser tab closes'],
            ['All 22 Calculators (Mortgage, EMI, BMI, BMR, Scientific, Units)', 'Browser JavaScript & Web Crypto', 'No (100% Local)', 'Never stored or transmitted'],
            ['PDF AES-256 Protect & Authorized PDF Unlock', 'Encrypted HTTPS -> QPDF Server', 'Yes (up to 95 MB)', 'Deleted immediately upon download response'],
            ['Audio Studio & Video Studio (Waveform Cut, 320k, 9:16 Shorts, GIF)', 'Encrypted HTTPS -> FFmpeg Server', 'Yes (up to 95 MB)', 'Temporary disk files auto-purged within 30 minutes'],
          ],
        },
      },
      {
        heading: 'How Browser Sandbox Isolation Protects Confidential Files',
        paragraphs: [
          'When you open a bank PDF or biometric passport photo in one of our 75 client-side utilities, your browser reads the file via the local FileReader or ArrayBuffer API directly into that single tab’s isolated memory sandbox:',
        ],
        bullets: [
          'Zero Upload Traffic: You can inspect your browser’s Network tab in Developer Tools while merging PDFs, censoring an ID card, stripping GPS EXIF metadata, or compressing a portrait to 20KB—zero file bytes leave your machine.',
          'Automatic Volatile RAM Cleanup: Generated Blob downloads live strictly in temporary browser memory and are released automatically when you click Reset, refresh, or close the tab.',
          'Pixel-Level EXIF & Redaction Sanitization: Redrawing an image onto an HTML5 Canvas inherently discards embedded APP1 camera serial numbers, timestamps, and GPS coordinates, preventing accidental location leaks when sharing photos online.',
          'Local Web Crypto Randomness: Tools like our Random Number Generator rely on window.crypto.getRandomValues inside your browser rather than predictable Math.random sequences or server endpoints.',
        ],
      },
      {
        heading: 'How Our Encrypted Ephemeral Server Pipeline Secures Audio, Video & AES-256 PDFs',
        paragraphs: [
          'Why do four workflows still use a backend server? Full-featured FFmpeg video/audio transcoding (such as multi-pass H.264 9:16 reframing, palette-dithered GIF generation, and EBU R128 loudness mastering) and standards-compliant QPDF 256-bit AES PDF encryption require native binaries that either exceed mobile browser RAM limits or lack complete native JS equivalents.',
          'To keep those four server-backed workflows safe without permanent storage, every request travels exclusively over TLS 1.3 HTTPS via Cloudflare’s edge network with a strict 95 MB per-file cap and randomized UUID filenames. PDF Protect and Authorized PDF Unlock unlink both the temporary input and output files from server disk immediately inside the response completion callback, and passwords are never logged. Audio and Video uploads and exports reside on isolated ephemeral server disk solely long enough for preview streaming and download, and an automated cleanup process purges temporary files within 30 minutes.',
        ],
      },
      {
        heading: 'How You Can Verify Privacy Yourself in 30 Seconds',
        paragraphs: [
          'You never need to take any website’s privacy claim purely on faith. Press F12 (or Option + Command + I on macOS) to open Developer Tools, switch to the Network tab, and process a test document in Merge PDF or Target KB Compressor: you will see zero file POST requests leave your browser. Conversely, when using Audio Studio, Video Studio, PDF Protect, or PDF Unlock, you will clearly see HTTPS requests routed exclusively to our own /api/ endpoints with no third-party file-sharing trackers.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Why does the Network tab show downloads from cdnjs, unpkg, or Tesseract when I first open OCR?',
        a: 'Some heavy client-side libraries load static read-only program assets (such as PDF.js character maps or Tesseract English trained language weights) into your browser cache so OCR and PDF rendering can run locally on your CPU. Your actual PDF document is never sent to those CDNs.',
      },
      {
        q: 'Does rajvarshith.com require accounts, logins, or store my history?',
        a: 'No. We do not offer user accounts, do not store processing history, and only save your Light/Dark appearance toggle locally in browser localStorage.',
      },
      {
        q: 'Is my password saved when I use Protect PDF or Unlock PDF?',
        a: 'Never. Your password is transmitted solely over encrypted TLS 1.3 HTTPS to run the single QPDF encrypt or decrypt command and is immediately discarded from memory without logging.',
      },
    ],
  },
  {
    slug: 'vertical-video-9-16-shorts-guide',
    title: 'How to Reframe Landscape Video for 9:16 Vertical Shorts & Reels Without Stretching',
    category: 'Video Editing',
    readTime: '6 min read',
    updatedDate: 'December 2026',
    summary:
      'Compare center crop-to-fill panning, Gaussian-blurred duplicate backdrops, and classic letterbox padding when converting 16:9 widescreen clips into crisp 9:16 vertical YouTube Shorts, Instagram Reels, and TikTok videos.',
    relatedStudio: 'video',
    relatedStudioLabel: 'Open Video Studio',
    sections: [
      {
        heading: 'Why Naive Resizing Ruins Horizontal Video on Vertical Feeds',
        paragraphs: [
          'Most desktop screen recordings, DSLR interviews, gaming highlights, and YouTube videos are shot in 16:9 widescreen (1920 x 1080 or 1280 x 720). Mobile short-form platforms—YouTube Shorts, Instagram Reels, and TikTok—display natively in 9:16 vertical orientation (1080 x 1920 or 720 x 1280).',
          'Forcing a 1920 x 1080 video directly into a 1080 x 1920 container without aspect-ratio logic squashes people horizontally to less than one-third of their natural width, producing distorted faces and unreadable text. Conversely, uploading raw unedited 16:9 footage onto a vertical feed leaves over 65% of the viewer’s phone screen blank, hurting viewer retention.',
          'Reframing widescreen footage cleanly requires choosing one of three distortion-free framing modes based on what sits inside your shot.',
        ],
      },
      {
        heading: 'Comparing the 3 Distortion-Free 9:16 Framing Modes',
        paragraphs: [
          'Our Video Studio includes all three industry-standard framing pipelines so you can match the visual style to your footage:',
        ],
        table: {
          headers: ['Framing Mode', 'How It Transforms 16:9 -> 9:16', 'Pros', 'Best Footage Types'],
          rows: [
            ['Crop to Fill (Pan X / Y)', 'Extracts a full-height vertical 9:16 slice and lets you pan left/right', '100% fullscreen immersion; zero bars', 'Single-speaker vlogs, talking heads, centered action'],
            ['Blurred Backdrop Fit', 'Keeps full 16:9 width centered over a soft Gaussian-blurred video backdrop', 'Preserves wide text, UI, & two speakers while filling the screen', 'Podcasts, coding tutorials, gaming HUDs, slides'],
            ['Classic Letterbox Pad', 'Fits full 16:9 frame horizontally against clean solid black bars', 'Zero cropping; space above/below for captions or titles', 'Cinematic trailers, wide landscapes, subtitled clips'],
          ],
        },
      },
      {
        heading: 'Worked Example: Reframing a 1920 x 1080 Clip Step-by-Step',
        paragraphs: [
          'Suppose you have a 45-second 1920 x 1080 horizontal clip (under 95 MB) where the speaker stands slightly to the right of center, and you want a punchy 20-second vertical Short.',
        ],
        bullets: [
          '1. Trim First to Save Export Time: Drop the MP4/MOV/WebM clip into Video Studio, step frame-by-frame with the -0.1s / +0.1s buttons to dial in your exact start and end timestamps, and choose Precise Re-encode so cuts land on the exact syllable instead of snapping several seconds away to the nearest keyframe.',
          '2. Select 9:16 Aspect Ratio & Framing Mode: Pick 9:16 Vertical in the Crop/Reframe tab. For a single speaker, choose Crop to Fill and slide the Horizontal Pan control toward 65%–75% so the speaker stays centered inside the live preview frame. For a 1080p source, the 9:16 slice measures 608 x 1080 pixels (even-aligned) before scaling cleanly.',
          '3. Check Safe Zones for Social UI Overlays: YouTube Shorts and Reels overlay channel handles, captions, and like/comment icons along the bottom 20% and right 15% of the screen. Avoid placing crucial subtitles or logos in the extreme lower-right corner.',
          '4. Export H.264 MP4 or Palette-Dithered GIF: Render as H.264 MP4 for maximum mobile compatibility, or export a short 3-to-8-second reaction loop as an optimized animated GIF.',
        ],
      },
      {
        heading: 'Why Even-Pixel Dimensions (Mod-2) Matter for H.264 Mobile Playback',
        paragraphs: [
          'Standard web and mobile H.264 video uses 4:2:0 chroma subsampling (yuv420p), which compresses color information in 2 x 2 pixel blocks. Because each color block spans two pixels horizontally and two pixels vertically, H.264 encoders reject odd pixel widths or heights (such as 607 x 1080), or legacy mobile decoders display green edge artifacts and refuse playback.',
          'When cropping 1920 x 1080 to exact 9:16 math, 1080 x (9 / 16) equals 607.5 pixels—an invalid half-pixel width. Video Studio automatically clamps every crop offset and scaled output dimension to even integers (mod-2 alignment, such as 608 x 1080 or 720 x 1280) and enforces yuv420p compatibility so exported clips play reliably on iOS Safari, Android, WhatsApp, YouTube Shorts, and Instagram Reels.',
        ],
      },
      {
        heading: 'Fast Keyframe Copy vs. Precise Re-Encode Trimming',
        paragraphs: [
          'Video files compress footage using keyframes (complete pictures spaced every 1 to 5 seconds) and delta frames (which store only what changed since the previous keyframe). Fast Keyframe Trim copies the compressed video stream untouched in less than a second, but can only cut on existing keyframe boundaries. Precise Re-encode decodes and re-encodes cleanly around your exact Start and End markers—and is required whenever you apply 9:16 reframing, speed changes, color filters, rotation, or custom text overlays.',
          'All Video Studio server renders transmit over TLS 1.3 HTTPS (up to 95 MB per file), never add unwanted brand watermarks, and are automatically purged from temporary server storage within 30 minutes.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Why does Blurred Backdrop mode look better than black bars on Reels and Shorts?',
        a: 'Social media viewers scroll rapidly on bright edge-to-edge OLED phones. Filling the upper and lower margins with a soft Gaussian-blurred (boxblur) mirror of the active scene keeps visual motion across the full screen without slicing off wide on-screen text or a second speaker.',
      },
      {
        q: 'How big can my video upload be, and how long is it kept on the server?',
        a: 'Video Studio supports uploads up to 95 MB per clip over encrypted HTTPS. Temporary uploaded clips and rendered exports are automatically purged from isolated server storage within 30 minutes.',
      },
      {
        q: 'Can I extract a crisp high-resolution thumbnail image from my video while editing?',
        a: 'Yes. Pause or step frame-by-frame to the exact moment you want and use the Capture Frame snapshot action to download a full-resolution PNG still directly in your browser.',
      },
    ],
  },
];
