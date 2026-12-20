export interface SecondaryToolEditorialEntry {
  summary: string;
  overview: string[];
  workedExample: { title: string; body: string };
  steps: string[];
  tips: string[];
  faqs: { q: string; a: string }[];
  guideSlug: string;
  guideTitle: string;
}

export const SECONDARY_IMAGE_EDITORIAL: Record<string, SecondaryToolEditorialEntry> = {
  'increase-kb': {
    summary:
      'Increase JPG or PNG image file size cleanly above strict minimum kilobyte thresholds (50KB, 100KB, 200KB, or custom targets) locally in your browser without re-encoding pixels, inflating dimensions, or softening crisp photographic detail.',
    overview: [
      'Many government scholarship forms, university admissions portals, and recruitment uploaders reject files that fall below a strict minimum byte floor—such as requiring photographs between 50KB and 100KB or signatures between 10KB and 20KB. Naively re-saving a small JPEG at 100% quality or upscaling pixel dimensions on a canvas frequently blurs edges, introduces new chroma artifacts, or still lands short of the required kilobyte threshold.',
      'Our browser-local Increase Image Size in KB utility inspects your original ArrayBuffer directly in client memory without touching a single pixel of the decoded bitmap. For JPEG uploads, it appends standards-compliant JFIF comment (COM) marker segments right before the End-of-Image marker; for PNG files, it inserts non-rendering ancillary tEXt metadata chunks immediately before the IEND terminator. Every image viewer, browser, and portal validator reads the exact original visual raster while registering your requested kilobyte size.',
    ],
    workedExample: {
      title: 'Practical Workflow: Raising a Crisp 28KB Passport Scan to 65KB for a 50KB–100KB Portal',
      body: 'Suppose a studio exported your 35 x 45 mm passport photograph at 28KB, and an online university application rejects any upload under 50KB. Drop the file into Increase Image Size in KB, enter 65KB (sitting comfortably in the middle of the 50KB–100KB window), and let the browser append standards-compliant comment bytes in milliseconds. Download the 65.0KB JPEG with identical sharpness, pixel dimensions, and color accuracy.',
    },
    steps: [
      'Select or drop your undersized JPG or PNG photograph or signature directly from your device.',
      'Pick a preset ceiling (50KB, 100KB, 200KB, 500KB, or higher) or type your custom KB target.',
      'Verify the live output readout confirming the exact padded kilobyte size and unchanged visual preview.',
      'Download the portal-ready file locally with zero server upload or image quality degradation.',
    ],
    tips: [
      'Choose a target comfortably inside the portal window—such as 65KB for a 50KB–100KB requirement—so 1,000 vs. 1,024 byte validator rounding never triggers a false rejection.',
      'If your source image is already larger than the target KB you typed, the tool preserves the original bytes intact; switch to Compress Image to KB when you need to shrink a file downward.',
      'Because pixel streams remain completely untouched, previously embedded DPI headers and portrait aspect ratios remain intact.',
    ],
    faqs: [
      {
        q: 'Does increasing a photo file size in KB degrade sharpness or change pixel dimensions?',
        a: 'No. Unlike upscaling or re-saving at inflated quality, standards-compliant JPEG COM and PNG tEXt padding leaves the compressed image scanlines bit-for-bit identical.',
      },
      {
        q: 'Will government and exam portals accept padded JPEG or PNG files?',
        a: 'Yes. Comment markers and ancillary text chunks are part of the official ISO/IEC 10918-1 JPEG and PNG specifications, so standard server validators and image libraries decode them normally.',
      },
      {
        q: 'Are my photos uploaded to a remote server when increasing KB size?',
        a: 'Never. All ArrayBuffer inspection and marker injection runs 100% locally in your browser memory.',
      },
    ],
    guideSlug: 'target-kb-exam-photos',
    guideTitle: 'How Target KB Compression Works for 20KB & 50KB Portal Photo Uploads',
  },

  'signature-resizer': {
    summary:
      'Resize handwritten signatures to exact exam dimensions (140 x 60 px, 300 x 80 px, or custom), neutralize grey paper shadows into pure white, deepen ink strokes, and lock file size under 10KB–20KB locally in your browser.',
    overview: [
      'Mobile phone photos of handwritten signatures on notebook or printer paper almost always fail automated recruitment checks because overhead room lighting casts a muddy grey vignette across the sheet, blurring faint ballpoint strokes once compressed below 20KB. Uploading a raw 3 MB camera snapshot also fails strict pixel boxes such as 140 x 60 px for UPSC, SSC, and IBPS or 300 x 80 px for GATE and JEE.',
      'Signature Resizer & Cleaner runs a dedicated two-stage HTML5 Canvas pipeline directly on your device. First, it fits your signature proportionally onto a pure #FFFFFF canvas at your chosen width and height without stretching handwriting strokes. Next, when paper cleanup is enabled, a per-pixel luminance pass (0.299R + 0.587G + 0.114B) snaps light paper pixels above threshold 185 to clean white while darkening ink strokes below threshold for crisp legibility, before binary-search JPEG quantization hits your exact KB cap.',
    ],
    workedExample: {
      title: 'Practical Workflow: Turning a Phone Snapshot into a 140 x 60 px Sub-20KB Exam Signature',
      body: 'Sign with black or dark blue ink on plain unruled white paper, snap a horizontal close-up in even daylight, and open it in Signature Resizer & Cleaner. Select the 140 x 60 px preset with a 15KB ceiling and keep Clean Paper Background enabled. The grey mobile shadow clears instantly to pure white, ink contrast sharpens, and you download a clean ~14.5KB JPEG ready for SSC or UPSC upload.',
    },
    steps: [
      'Upload a crisp camera photo or scan of your handwritten signature on white paper.',
      'Choose an official exam preset (UPSC/SSC, IBPS, GATE/JEE) or type exact pixel width and height values.',
      'Toggle automatic paper background whitening and select your maximum kilobyte cap (10KB, 15KB, 20KB, or 30KB).',
      'Inspect the cleaned white-background preview and download your portal-ready JPEG locally.',
    ],
    tips: [
      'Write with a dark black gel or rollerball pen on plain unruled A4 paper rather than ruled notebook sheets so no stray grid lines compete with your signature.',
      'Crop tightly around the signature before resizing if wide empty margins make your handwriting look tiny inside a 140 x 60 px box.',
      'Always verify the minimum KB floor alongside the maximum ceiling; if a portal rejects under 10KB, raise the target to 15KB or 18KB.',
    ],
    faqs: [
      {
        q: 'Why do exam portals reject raw phone photos of signatures?',
        a: 'Phone snapshots typically exceed 2,000 px wide and 1–3 MB in size, whereas recruitment forms require tight pixel boxes like 140 x 60 px and file sizes between 10KB and 20KB.',
      },
      {
        q: 'How does paper shadow removal avoid erasing thin pen strokes?',
        a: 'The luminance threshold converts only bright paper pixels above 185 into pure white while proportionally deepening darker ink pixels so fine loops remain readable.',
      },
      {
        q: 'Is my handwritten signature stored or sent to any server?',
        a: 'No. Your signature never leaves your device; all pixel thresholding and compression execute locally inside your browser Canvas.',
      },
    ],
    guideSlug: 'target-kb-exam-photos',
    guideTitle: 'How Target KB Compression Works for 20KB & 50KB Portal Photo Uploads',
  },

  'name-date-stamp': {
    summary:
      'Add a crisp white bottom slate displaying your candidate name in uppercase and Date of Photograph (DoP) directly onto your passport portrait in browser memory—formatted for SSC, UPSC, NEET, and state recruitment uploads.',
    overview: [
      'Competitive examination boards including SSC, UPSC, NEET, and state public service commissions routinely mandate that a candidate’s full name and exact Date of Photograph (DoP) appear clearly inside a clean white strip along the lower edge of the uploaded portrait. Manually pasting text boxes in desktop photo editors often covers chin or collar lines, chooses low-contrast fonts, or exports oversized files.',
      'Our browser-local Name & Date on Photo tool draws your source photograph onto an HTML5 Canvas at full native resolution, places a structured white banner occupying the bottom 18% of the frame separated by a subtle hairline rule, and centers your candidate name in bold uppercase typography directly above the formatted DoP date line. Because everything renders locally in sRGB JPEG at 94% quality, facial skin tones remain crisp and clean.',
    ],
    workedExample: {
      title: 'Practical Workflow: Preparing an SSC Portrait with Uppercase Name and Recent Capture Date',
      body: 'Take your finished 35 x 45 mm passport photo and open it in Name & Date on Photo (DoP Stamp). Type your full application name exactly as printed on your ID (for example, ANANYA VERMA) and pick your recent capture date from the calendar selector—confirming the photo was taken within the typical 3-month validity window. Download the stamped JPEG and optionally run it through Target KB Compressor at 47KB if a 50KB ceiling applies.',
    },
    steps: [
      'Load your trimmed passport-style portrait (JPG or PNG) into the DoP stamp workspace.',
      'Type the candidate’s full name as registered on the exam form (automatically formatted in bold uppercase).',
      'Select the exact Date of Photograph using the date picker so the DoP line renders cleanly below the name.',
      'Review the live stamped portrait preview and download the finished JPEG file locally.',
    ],
    tips: [
      'Leave slightly extra chest/collar headroom at the bottom of your original portrait before stamping so the 18% white footer never clips your chin.',
      'Check your official exam notification carefully to confirm whether the date must fall within the past 3 months of the application deadline.',
      'If the stamped JPEG exceeds your portal’s 50KB maximum limit, pass the downloaded file directly into Compress Image to KB afterward.',
    ],
    faqs: [
      {
        q: 'Should the candidate name on the photo be uppercase or title case?',
        a: 'Most Indian recruitment notifications specify uppercase lettering for legibility; the workspace automatically formats your entered name in bold uppercase.',
      },
      {
        q: 'Does adding the DoP banner shrink or blur the original portrait resolution?',
        a: 'No. The tool preserves your image’s native pixel width and height on the Canvas and exports at high 94% JPEG quality.',
      },
      {
        q: 'Are candidate photos and names logged or uploaded anywhere?',
        a: 'Never. Text rendering and JPEG encoding take place exclusively inside your browser tab memory.',
      },
    ],
    guideSlug: 'target-kb-exam-photos',
    guideTitle: 'How Target KB Compression Works for 20KB & 50KB Portal Photo Uploads',
  },

  'photo-signature-merge': {
    summary:
      'Combine an applicant’s passport photograph and handwritten signature into one clean, bordered candidate verification card—complete with optional Name and DoP header and strict target-KB compression under 50KB locally in your browser.',
    overview: [
      'Several state recruitment boards, medical entrance tests, and university admit-card systems require applicants to upload a single composite image containing both their passport portrait and handwritten signature rather than two separate files. Aligning mismatched photo and signature resolutions manually in general graphics tools often squashes faces, clips signature edges, or exceeds strict 50KB–100KB composite limits.',
      'Merge Photo & Signature builds a structured white candidate card on an HTML5 Canvas supporting both Vertical (portrait stacked above signature with optional footer label) and Horizontal (680 x 340 px side-by-side split with subtle slate divider) layouts. Center-crop aspect normalization keeps your passport portrait proportional without distortion, optional Name and Date of Photograph fields label the card clearly, and binary-search JPEG quantization fits the entire composite image safely beneath your chosen KB target.',
    ],
    workedExample: {
      title: 'Practical Workflow: Building a 48KB Composite Photo + Signature Card for an Exam Form',
      body: 'Upload your front-facing passport photo in the left slot and your cleaned signature in the right slot. Choose Vertical layout if the portal expects a tall admit-card strip or Horizontal for a wide 680 x 340 px ID panel, enter your candidate name and recent capture date, and set Target File Size to 48KB (safe margin under a 50KB cap). Download the unified candidate card in one click.',
    },
    steps: [
      'Select your Passport Photo and your handwritten Signature image in the two upload slots.',
      'Choose Vertical (Stacked) or Horizontal (Side-by-Side) candidate card layout.',
      'Optionally enter Candidate Name and Date of Photograph (DoP) and choose your maximum KB ceiling.',
      'Verify the unified card preview and output byte readout, then download the composite JPEG locally.',
    ],
    tips: [
      'Clean grey paper shadows out of your signature first with Signature Resizer & Cleaner so the signature panel blends seamlessly onto the white card.',
      'Use a 47KB–48KB target when a portal states "maximum 50KB" so kilobyte rounding differences never trigger an upload error.',
      'Keep your face centered vertically in the uploaded portrait because horizontal card mode center-crops the photo box cleanly.',
    ],
    faqs: [
      {
        q: 'What is the difference between Vertical and Horizontal card layouts?',
        a: 'Vertical stacks the passport portrait above the signature in a tall card, while Horizontal places a 270 x 320 px portrait on the left and candidate details plus signature on the right.',
      },
      {
        q: 'Can I leave the Name and DoP fields blank if my exam form forbids text on the card?',
        a: 'Yes. Simply clear both text inputs to render a clean photo-and-signature composite with zero extra text labels.',
      },
      {
        q: 'Does merging my photo and signature require uploading identity documents to a server?',
        a: 'No. Both images are composited and compressed 100% locally inside your browser HTML5 Canvas.',
      },
    ],
    guideSlug: 'target-kb-exam-photos',
    guideTitle: 'How Target KB Compression Works for 20KB & 50KB Portal Photo Uploads',
  },

  'dpi-converter': {
    summary:
      'Convert images to exact print density targets (200, 300, or 600 DPI) and physical inch, centimeter, or millimeter sizes directly in your browser—writing authentic JFIF APP0 DPI headers for print shops and strict document portals.',
    overview: [
      'Many print kiosks, passport offices, and government document portals inspect embedded DPI metadata rather than pixel counts alone—rejecting crisp camera photos that carry a default 72 DPI or 96 DPI screen tag even when resolution is ample. Simply renaming a file or changing a setting without updating the binary header leaves automated validators reading the wrong physical print dimensions.',
      'Convert Image DPI pairs physical unit conversion (inches, centimeters, or millimeters multiplied by 200, 300, or custom DPI) with direct binary header injection inside your browser. After resampling the bitmap onto an HTML5 Canvas at exact pixel dimensions, it writes big-endian X-density and Y-density fields (with unit flag 1 for dots per inch) directly into the JPEG JFIF APP0 marker—or pHYs pixels-per-meter chunks for PNG—so desktop editors, print labs, and portal validators agree to the millimeter.',
    ],
    workedExample: {
      title: 'Practical Workflow: Converting a 2 x 2 Inch Portrait to 300 DPI for Print & Visa Portals',
      body: 'Open your portrait in Convert Image DPI, choose Inches as the unit, enter 2 x 2 inches, and set DPI density to 300. The workspace computes the exact 600 x 600 px grid, resamples smoothly on Canvas, and injects the 300 DPI JFIF APP0 binary header into the exported JPEG. Both Photoshop/Preview print dialogs and automated e-visa validators immediately read exact 2.00 x 2.00 inch physical dimensions at 300 DPI.',
    },
    steps: [
      'Upload your JPG, PNG, or WebP photograph into Convert Image DPI.',
      'Select physical measurement units (Inches, Centimeters, Millimeters, or Pixels) and set your target DPI (200, 300, or 600).',
      'Keep Aspect Ratio locked or select a standard print preset (such as 2 x 2 in US Visa or 4 x 6 in print).',
      'Export and download the DPI-tagged JPEG locally for immediate printing or portal submission.',
    ],
    tips: [
      'Wait until after cropping to the target aspect ratio before locking final physical inches or millimeters so portraits never stretch horizontally or vertically.',
      'Remember that 300 DPI equals roughly 118.11 pixels per centimeter (or 11,811 pixels per meter in PNG pHYs headers).',
      'If a portal enforces both 200/300 DPI and a strict kilobyte ceiling, note that re-encoding in another compressor that strips APP0 headers can reset DPI back to 72.',
    ],
    faqs: [
      {
        q: 'Does changing DPI alone make a low-resolution screenshot print sharper?',
        a: 'No. Raising DPI increases pixel density per inch; to keep physical print size crisp at 300 DPI, the image needs sufficient source pixels (for example, 600 x 600 px for a 2 x 2 inch print).',
      },
      {
        q: 'How can I confirm my exported JPEG actually carries the 300 DPI tag?',
        a: 'Inspect the downloaded file in Windows Properties (Details tab), macOS Preview Inspector, or our local EXIF Metadata Viewer to see 300 dpi X/Y resolution.',
      },
      {
        q: 'Are print photos or scanned IDs sent to any server during DPI conversion?',
        a: 'Never. Canvas resampling and JFIF APP0 binary header writing run 100% locally in your browser.',
      },
    ],
    guideSlug: 'image-dpi-print-passport-guide',
    guideTitle: 'Image DPI vs Pixel Dimensions, ICAO 9303 Passport Geometry & Print Sheets',
  },

  'circle-crop': {
    summary:
      'Crop square or rectangular portraits, logos, and team headshots into razor-sharp circular avatars with genuine alpha transparency outside the circle and optional custom-colored ring borders—exported cleanly as lossless PNG in your browser.',
    overview: [
      'Social networks, Slack workspaces, email signatures, and corporate team directories display profile avatars inside circular frames, yet uploading a raw square photograph leaves awkward corner crops or forces every platform to clip differently. Even worse, exporting a circular cutout to JPEG fills the four outside corners with solid white or black rectangles that clash against dark-mode sidebars and colored hero banners.',
      'Circle Crop / Avatar Maker computes the largest centered square inside your image’s natural dimensions, applies an anti-aliased circular clipping path (ctx.arc) on a transparent HTML5 Canvas, and optionally strokes an inner ring border using your chosen pixel width and hex color. Exporting directly as 32-bit RGBA PNG guarantees smooth edges and 100% transparent outer corners across every website, slide deck, and UI mockup.',
    ],
    workedExample: {
      title: 'Practical Workflow: Creating a Transparent Circular Team Avatar with a Crisp White Ring',
      body: 'Take a 1600 x 1200 px headshot, drop it into Circle Crop / Avatar Maker, set Border Width to 8 px, and keep Border Color at pure white (#FFFFFF) for dark-mode dashboards or match your brand accent hex. The tool automatically centers on the 1200 x 1200 px square core, masks a clean circle with transparent corners, and outputs a ready-to-embed 1200 x 1200 PNG avatar in one click.',
    },
    steps: [
      'Select or drop any portrait, logo, or badge image directly into the Circle Crop workspace.',
      'Verify the centered circular framing on the live checkerboard transparency preview.',
      'Optionally add a ring border by adjusting Border Width (px) and picking a custom Border Color.',
      'Download your crisp circular cutout as a transparent RGBA PNG directly from your browser.',
    ],
    tips: [
      'If your subject is off-center in a wide landscape photo, use Crop Image first with a 1:1 Square ratio around the face before applying Circle Crop.',
      'Always keep the downloaded .png format rather than converting to .jpg if you want the four outer corners to stay invisible on colored backgrounds.',
      'Adding a subtle 4 px to 10 px white or brand-colored ring separates dark hair from dark-mode app headers cleanly.',
    ],
    faqs: [
      {
        q: 'Why does Circle Crop export PNG instead of JPG?',
        a: 'Standard JPEG files do not support an alpha transparency channel, so circular cutouts require PNG to keep the area outside the circle completely transparent.',
      },
      {
        q: 'How does the tool handle rectangular photos that are wider than they are tall?',
        a: 'It automatically extracts the centered square equal to the shorter dimension (width or height) so the circular avatar never stretches or distorts.',
      },
      {
        q: 'Are personal headshots uploaded to a cloud server for circular cropping?',
        a: 'No. The circular Canvas clipping mask and PNG encoding run 100% locally in your browser.',
      },
    ],
    guideSlug: 'image-dpi-print-passport-guide',
    guideTitle: 'Image DPI vs Pixel Dimensions, ICAO 9303 Passport Geometry & Print Sheets',
  },

  'round-corners': {
    summary:
      'Apply smooth rounded corners (custom pixel border radius) to screenshots, product cards, UI mockups, and banners locally inside your browser—preserving true corner transparency via lossless PNG export.',
    overview: [
      'Sharp 90-degree rectangular screenshots and card thumbnails often feel harsh when pasted into pitch decks, blog tutorials, documentation pages, and app store galleries. Relying solely on CSS border-radius works on your own webpage, but fails as soon as an image is embedded into emails, PDFs, Notion embeds, PowerPoint slides, or social feeds that strip outer styling.',
      'Round Image Corners bakes precise, anti-aliased corner curvature directly into the image bitmap using quadratic Bezier corner paths (quadraticCurveTo) on a transparent HTML5 Canvas. Adjusting the Corner Radius slider dynamically updates the arc from subtle 8 px–16 px UI card rounding all the way up to deep pill-like frames—while keeping everything outside the rounded perimeter genuinely transparent in the exported 32-bit PNG.',
    ],
    workedExample: {
      title: 'Practical Workflow: Rounding a 1440 x 900 Dashboard Screenshot for a SaaS Case Study',
      body: 'Capture a full-width product UI screenshot that needs to sit cleanly inside a light-grey presentation slide. Open it in Round Image Corners, slide Corner Radius to 32 px so corners match modern card design language without clipping corner buttons, verify transparency on the checkerboard preview, and download the lossless PNG—ready to paste into Keynote, Figma, or Google Slides with crisp anti-aliased curves.',
    },
    steps: [
      'Upload your PNG, JPG, or WebP screenshot, banner, or card graphic into Round Image Corners.',
      'Adjust the Corner Radius slider (in pixels) while watching the live rounded preview update.',
      'Confirm that key corner UI icons, logos, or captions remain comfortably inside the curved edge.',
      'Download your corner-rounded image as a transparent PNG locally in one click.',
    ],
    tips: [
      'On high-resolution 2x Retina screenshots (such as 2400 px wide), use a larger pixel radius (32 px–64 px) because a 10 px radius looks barely noticeable at full pixel scale.',
      'Avoid converting the final PNG back into JPEG, which replaces transparent outer corners with solid white triangles.',
      'Pair Round Image Corners with Photo Effects afterward if you also want a crisp solid border frame around flat screenshots.',
    ],
    faqs: [
      {
        q: 'Will the four cut-off corner areas stay transparent on colored slides or dark backgrounds?',
        a: 'Yes. The tool exports a true 32-bit RGBA PNG where pixels outside the rounded path have zero alpha opacity.',
      },
      {
        q: 'Does rounding corners re-compress or blur interior text inside UI screenshots?',
        a: 'No. Interior pixels are copied cleanly onto a matching-dimension Canvas and saved in lossless PNG format.',
      },
      {
        q: 'Are internal product screenshots uploaded anywhere during processing?',
        a: 'Never. All Bezier clipping and PNG generation occur 100% client-side in your browser memory.',
      },
    ],
    guideSlug: 'image-dpi-print-passport-guide',
    guideTitle: 'Image DPI vs Pixel Dimensions, ICAO 9303 Passport Geometry & Print Sheets',
  },

  'image-splitter': {
    summary:
      'Split panoramic shots, high-res artwork, or product banners into exact multi-tile grids (3x3, 3x2, 3x1 Instagram carousels, 2x2 squares, or custom rows and columns) locally in your browser and download all slices as a single ZIP archive.',
    overview: [
      'Seamless Instagram profile grids, wide swipeable LinkedIn/Instagram panorama carousels, and multi-panel poster prints require slicing one master image into pixel-aligned tiles with zero overlap or missing seam lines. Cutting tiles manually by hand in desktop editors frequently introduces off-by-one pixel gaps or mismatched aspect boundaries between adjacent frames.',
      'Image Splitter & Grid Maker divides your image’s exact natural pixel width and height evenly across your chosen column and row count (from 1 up to 6 columns and rows), extracts each slice sequentially onto an independent HTML5 Canvas in row-major order, and exports every tile as a high-quality JPEG. You can either inspect and download individual tiles or bundle every numbered slice (_row1_col1.jpg, _row1_col2.jpg, etc.) into one clean client-side JSZip archive.',
    ],
    workedExample: {
      title: 'Practical Workflow: Creating a Seamless 3x1 Swipeable Panorama Carousel for Social Media',
      body: 'Export a wide 3240 x 1350 px landscape design (three 4:5 portrait panels side by side). Open it in Image Splitter & Grid Maker, click the Panorama 3x1 preset (3 columns, 1 row), inspect the three seamless 1080 x 1350 px tiles in the grid preview, and click Download All as ZIP. Upload tiles col1, col2, and col3 in order as a carousel post for an uninterrupted horizontal pan.',
    },
    steps: [
      'Upload your high-resolution banner, landscape panorama, or square artwork into Image Splitter.',
      'Click a quick layout preset (Instagram 3x3, 3x2, Panorama 3x1, Square 2x2, Vertical 1x3) or enter custom Column and Row counts (1–6).',
      'Inspect the numbered tile grid preview to confirm every focal element lands cleanly inside its cell.',
      'Download individual slice JPEGs or click Download All (ZIP) to save the entire labeled grid locally.',
    ],
    tips: [
      'For an Instagram 3x3 profile mosaic, start with a high-resolution 1:1 square master image (such as 3240 x 3240 px) and remember to post the bottom-right tile first (row3_col3) working backward to row1_col1.',
      'For a seamless 3x1 swipeable carousel, prepare your canvas at 3240 x 1080 px (square) or 3240 x 1350 px (4:5 portrait) before splitting.',
      'Avoid placing faces or critical typography directly across a split boundary line when designing multi-tile social grids.',
    ],
    faqs: [
      {
        q: 'In what order are sliced tiles named inside the downloaded ZIP file?',
        a: 'Each tile is labeled systematically by grid coordinate—for example _row1_col1.jpg at the top-left through _row3_col3.jpg at the bottom-right.',
      },
      {
        q: 'Does splitting an image into a 3x3 grid shrink the resolution of each individual tile?',
        a: 'Each tile receives its exact proportional share of the original pixels (e.g. a 3000 x 3000 px photo produces nine 1000 x 1000 px tiles).',
      },
      {
        q: 'Is my artwork or photography sent to a server to generate the ZIP archive?',
        a: 'No. Both Canvas slicing and JSZip archive assembly execute 100% locally inside your browser.',
      },
    ],
    guideSlug: 'image-dpi-print-passport-guide',
    guideTitle: 'Image DPI vs Pixel Dimensions, ICAO 9303 Passport Geometry & Print Sheets',
  },

  'rotate-flip': {
    summary:
      'Rotate photos by exact 90°/180° increments, mirror horizontally or vertically, and dial in precision arbitrary degree angles locally inside your browser—automatically recalculating bounding dimensions so no rotated corners are clipped.',
    overview: [
      'Scanned documents, sideways smartphone portraits, selfie mirror flips, and crooked horizon shots often suffer from EXIF orientation mismatches or subtle 2°–5° camera tilt. Many basic viewers only rotate display metadata rather than pixels, leaving web uploaders showing your portrait sideways again as soon as EXIF headers are stripped.',
      'Rotate & Flip Image bakes every geometric transformation directly into the output pixel grid on an HTML5 Canvas. Quick buttons rotate 90° left, 90° right, or 180°, toggle independent horizontal and vertical mirror flips, and support custom arbitrary angle straightening via Canvas rotation and scale transforms. For non-90° rotations, the engine computes the expanded trigonometric bounding box (|w cos θ| + |h sin θ| by |w sin θ| + |h cos θ|) over a clean white backdrop so corner pixels are never sliced off.',
    ],
    workedExample: {
      title: 'Practical Workflow: Fixing a Mirror-Reversed Selfie ID & Leveling a Tilted Horizon',
      body: 'Suppose your laptop webcam saved an ID verification snapshot horizontally mirrored so text on your badge reads backward, and tilted slightly by 2°. Open the photo in Rotate & Flip Image, click Flip Horizontal to restore true left-to-right orientation, adjust the fine-angle control by -2° to level the frame, verify the updated pixel dimensions, and download a pixel-baked JPEG that displays upright everywhere.',
    },
    steps: [
      'Drop your sideways, mirrored, or tilted JPG, PNG, or WebP image into Rotate & Flip Image.',
      'Click 90° Left, 90° Right, or 180° Flip for right-angle orientation fixes, or dial in a custom degree angle.',
      'Toggle Flip Horizontal or Flip Vertical whenever you need to un-mirror selfies or invert graphics.',
      'Verify the live transformed canvas preview and download your corrected image locally.',
    ],
    tips: [
      'After straightening a tilted photograph by 2° to 5°, follow up with Crop Image to trim away the narrow white wedge corners created by the expanded bounding box.',
      'Unlike EXIF orientation flags that some government uploaders ignore, Canvas-baked rotation guarantees upright pixels in every browser and PDF reader.',
      'Check readable text (such as signs, shirt logos, or document headers) after toggling Flip Horizontal to confirm true non-mirrored direction.',
    ],
    faqs: [
      {
        q: 'Why do image dimensions grow slightly when rotating by a small angle like 3 degrees?',
        a: 'Tilting a rectangle expands its axis-aligned bounding box slightly (|w cos θ| + |h sin θ|) so none of the original corners get clipped off.',
      },
      {
        q: 'Will a rotated photo ever appear sideways again on another computer or portal?',
        a: 'No. Because the rotation is permanently rendered into the pixel bitmap rather than stored as a fragile EXIF orientation flag, every app displays it identically.',
      },
      {
        q: 'Are personal scans or portraits uploaded to a server during rotation?',
        a: 'Never. All Canvas matrix transformations execute 100% locally in your browser memory.',
      },
    ],
    guideSlug: 'image-dpi-print-passport-guide',
    guideTitle: 'Image DPI vs Pixel Dimensions, ICAO 9303 Passport Geometry & Print Sheets',
  },

  'photo-effects': {
    summary:
      'Apply real-time color grading and artistic treatments—including Grayscale, High-Contrast Black & White, Vintage Sepia, Retro Warm, Invert, Gaussian Blur, Pixel Art, Brightness/Contrast/Saturation sliders, and Polaroid-style borders—locally in your browser.',
    overview: [
      'Preparing consistent visual assets—whether turning a color document scan into crisp High-Contrast Black & White, matching warm tones across blog headers, softening backgrounds with Gaussian blur, or adding uniform white borders for editorial galleries—usually requires launching heavy desktop software just to tweak exposure, contrast, and color curves.',
      'Photo Effects & Filters renders live HTML5 Canvas filter pipelines (brightness, contrast, saturation, grayscale, sepia, invert, and blur) alongside custom pixel-level processing for High-Contrast Black & White thresholding, Retro Warm toning, and mosaic Pixel Art downsampling. You can also wrap any graded photograph in a customizable solid border frame with adjustable pixel width and color hex to create clean Polaroid or gallery frames—all rendered immediately inside your browser tab memory without uploading source photos.',
    ],
    workedExample: {
      title: 'Practical Workflow: Enhancing a Dim Document Snapshot into Crisp Monochrome With a Clean Frame',
      body: 'Open a slightly underexposed photograph, receipt, or printed flyer in Photo Effects & Filters. Select the Grayscale or Black & White (High Contrast) preset, raise Brightness to 112% and Contrast to 125% until background paper brightens cleanly without losing fine typography, optionally add a 24 px crisp white border frame for clean visual separation on dark or colored pages, and download your enhanced 94% quality JPEG in seconds.',
    },
    steps: [
      'Select or drop your JPG, PNG, or WebP photograph into Photo Effects & Filters.',
      'Pick a preset look (Original, Grayscale, High-Contrast B&W, Vintage Sepia, Retro Warm, Invert, Blur, or Pixel Art).',
      'Fine-tune Brightness, Contrast, Saturation, effect intensity, and optional Border width and color.',
      'Preview your live graded output side-by-side and download the rendered JPEG locally.',
    ],
    tips: [
      'Use subtle adjustments—keeping Brightness and Contrast within 90%–125%—to avoid clipping bright facial highlights or crushing shadow detail.',
      'Combine Grayscale with modest Contrast (+15% to +25%) to clean up typed text flyers before printing or embedding into reports.',
      'Reset any slider individually or click Reset All at any time to compare cleanly against your untouched original file.',
    ],
    faqs: [
      {
        q: 'Can I stack brightness, contrast, and saturation adjustments on top of a preset filter?',
        a: 'Yes. Filter presets combine seamlessly with the Brightness, Contrast, Saturation, and Border Frame controls in real time.',
      },
      {
        q: 'Does applying filters overwrite my original photograph on disk?',
        a: 'No. Your source file stays untouched; exporting downloads a newly rendered JPEG copy.',
      },
      {
        q: 'Are photos sent to a cloud GPU or external API for filtering?',
        a: 'Never. All Canvas pixel manipulations and filter passes run 100% locally on your device.',
      },
    ],
    guideSlug: 'client-side-wasm-privacy-architecture',
    guideTitle: 'How Browser-Local Processing & Encrypted Ephemeral Pipelines Protect Your Files',
  },

  'blur-censor': {
    summary:
      'Conceal faces, license plates, phone numbers, bank details, and sensitive document fields using permanent Black Redaction Bars, Mosaic Pixelation, or adaptive Gaussian Blur boxes—processed 100% locally in your browser with zero server exposure.',
    overview: [
      'Sharing screenshots, support tickets, invoices, or street photos without concealing personal identifiers leaks sensitive data—yet weak blurs in messaging apps can sometimes leave subtle contours or remain reversible if stored as editable layers. Even worse, uploading private bank statements or ID cards to an unknown cloud censor service exposes the uncensored original before any mask is even applied.',
      'Blur & Censor Private Info keeps your sensitive source image strictly inside your local browser tab memory. Using an interactive high-read-performance HTML5 Canvas, you draw rectangular regions directly via mouse or touch in three selectable modes: solid #000000 Black Bar for irreversible document blackouts, true low-res Mosaic Pixelation (nearest-neighbor sampling with smoothing disabled) for faces and plates, and adaptive Gaussian Blur scaled dynamically to at least 20 px or 35% of box size so dense text cannot be recovered—all permanently flattened into the exported bitmap.',
    ],
    workedExample: {
      title: 'Practical Workflow: Concealing Account Numbers and Signatures Before Posting a Receipt',
      body: 'Before sharing a shipping invoice or troubleshooting screenshot with a vendor, load it into Blur & Censor Private Info. Select Solid Black Bar for exact account numbers and tax IDs, draw boxes tightly over each field, switch to Pixelate to obscure bystander faces, verify every box in the live preview (undoing any misplaced box with one click), and download the flattened censored image with zero metadata.',
    },
    steps: [
      'Load your confidential screenshot, document scan, or photograph locally into Blur & Censor.',
      'Choose your masking style: Solid Black Bar, Mosaic Pixelate, or Adaptive Blur.',
      'Click and drag (or touch-drag on mobile) directly over each sensitive region; undo or clear boxes anytime.',
      'Download your permanently flattened censored image locally without uploading the original.',
    ],
    tips: [
      'For high-sensitivity text fields like Social Security, Aadhaar, credit card, or API keys, always prefer Solid Black Bar over light blur because zero pixel signal remains.',
      'Draw each censor box slightly wider than the edges of characters or faces so ascenders, descenders, and edges cannot peek past the mask.',
      'Remember to delete or archive the uncensored original separately if you only intend to retain the anonymized copy.',
    ],
    faqs: [
      {
        q: 'Can someone undo or peel off the black censor bars or blur after I download the image?',
        a: 'No. Unlike layered annotation files, the exported image flattens all black bars, mosaic tiles, and blurs directly into the flat raster pixels.',
      },
      {
        q: 'Why is Solid Black Bar safer than Blur for censoring text strings?',
        a: 'Solid black replaces every underlying pixel completely with #000000, leaving zero luminance gradients for optical guesswork.',
      },
      {
        q: 'Does my uncensored photo ever leave my device?',
        a: 'Never. Every brushstroke and box mask renders 100% locally inside your browser Canvas memory.',
      },
    ],
    guideSlug: 'client-side-wasm-privacy-architecture',
    guideTitle: 'How Browser-Local Processing & Encrypted Ephemeral Pipelines Protect Your Files',
  },

  'color-picker': {
    summary:
      'Inspect and extract exact HEX, RGB, and HSL color codes from any pixel in an image—plus automatic 8-swatch dominant palette extraction and click history—running 100% locally inside your browser.',
    overview: [
      'Matching exact brand accent colors from a client logo, verifying UI contrast against a design mockup, or sampling palette harmonies from photography should not require booting heavyweight desktop suites or installing browser extensions with broad page-reading permissions.',
      'Image Color Picker draws your loaded image at full native pixel resolution onto an interactive HTML5 Canvas and reads single-pixel RGBA tuples directly via getImageData(x, y, 1, 1) mapped accurately to display coordinates. Hovering previews live HEX values in real time, clicking locks the sampled pixel into HEX, rgb(), and hsl() formats with one-click clipboard copy and a 16-color recent swatch history, and an automatic 64 x 64 quantized pass extracts the top 8 dominant color swatches on load.',
    ],
    workedExample: {
      title: 'Practical Workflow: Extracting Exact Brand HEX & HSL Tokens From a Client Logo PNG',
      body: 'Receive a flat PNG logo from a client with no accompanying style guide. Drop it into Image Color Picker, inspect the automatically generated 8-swatch dominant palette immediately, click the exact primary blue and secondary orange strokes on the full-resolution canvas, and copy #1D4ED8 and hsl(224, 76%, 48%) straight into your Tailwind or CSS custom properties file.',
    },
    steps: [
      'Upload any JPG, PNG, WebP, or SVG-rendered image into Image Color Picker.',
      'Review the auto-extracted 8-color dominant palette or move your cursor/finger across the full-resolution canvas.',
      'Click or tap any pixel to lock its exact color into HEX, RGB, and HSL readouts and save it to your swatch history.',
      'Click the copy button beside HEX, RGB, or HSL—or click any dominant palette swatch—to copy immediately.',
    ],
    tips: [
      'On JPEG logos that have slight compression ringing near edges, sample near the solid interior center of a shape rather than right on an anti-aliased boundary pixel.',
      'Use the HSL readout when creating lighter hover states or dark-mode borders—simply shift the Lightness percentage up or down while keeping Hue and Saturation constant.',
      'Click any swatch in your 16-item click history or dominant palette to reload its exact RGB and HSL conversions instantly.',
    ],
    faqs: [
      {
        q: 'Does Image Color Picker sample the compressed thumbnail or full native resolution?',
        a: 'It scales mouse and touch coordinates against the canvas’s true naturalWidth and naturalHeight, sampling exact source pixels.',
      },
      {
        q: 'How is the 8-color dominant palette generated?',
        a: 'On image load, the tool downsamples to a 64 x 64 grid, quantizes RGB channels into 16-step buckets, and ranks the eight most frequent shades.',
      },
      {
        q: 'Are unreleased brand logos or UI mockups uploaded to a server?',
        a: 'No. Every pixel read and color conversion happens 100% locally inside your browser.',
      },
    ],
    guideSlug: 'client-side-wasm-privacy-architecture',
    guideTitle: 'How Browser-Local Processing & Encrypted Ephemeral Pipelines Protect Your Files',
  },

  'image-joiner': {
    summary:
      'Combine two or more photos side-by-side horizontally or stacked vertically with custom pixel spacing and background color fills locally inside your browser—ideal for before/after comparisons, dual ID scans, and multi-page receipts.',
    overview: [
      'Many upload forms only accept a single image slot even when you need to submit both sides of an ID card, a multi-part shopping receipt, or a crisp before-and-after comparison. Pasting screenshots manually onto an oversized canvas often leaves mismatched widths, ragged stairs along edges, or awkward grey gaps.',
      'Join & Merge Multiple Images normalizes mismatched source resolutions automatically inside your browser HTML5 Canvas. In Vertical mode, every image scales proportionally to match the widest frame (maxWidth) so edges align cleanly top-to-bottom; in Horizontal mode, every image scales to match the tallest frame (maxHeight) left-to-right. You control the exact inter-image gap in pixels and canvas background fill color (white, black, or custom hex), with automatic safe scaling if combined dimensions approach browser 16,384 px canvas limits.',
    ],
    workedExample: {
      title: 'Practical Workflow: Combining Front and Back of an ID Card Vertically onto One Clean Sheet',
      body: 'Load the cropped front scan and cropped back scan of an ID document into Join & Merge Multiple Images. Keep Vertical (Stacked) alignment selected, set Gap Spacing to 24 px with a pure white (#FFFFFF) background, click Join & Merge Images, and download a single seamlessly aligned JPEG ready for one-slot verification portals or printing.',
    },
    steps: [
      'Select two or more JPG, PNG, or WebP images (add or remove files anytime in the queue).',
      'Choose Vertical (Stacked) or Horizontal (Side-by-Side) alignment depending on your layout.',
      'Adjust Gap Spacing (px) and select a clean Background Fill color for borders between panels.',
      'Click Join & Merge Images to render the composite on Canvas and download the JPEG locally.',
    ],
    tips: [
      'Crop individual photos to clean edges before joining so uneven desk backgrounds do not create lopsided margins between panels.',
      'Use Vertical stacking with a 15 px–30 px white gap when joining multi-page smartphone receipts so every line stays readable on mobile screens.',
      'If a combined file exceeds a strict portal KB cap, run the downloaded composite JPEG through Compress Image to KB right afterward.',
    ],
    faqs: [
      {
        q: 'What happens if I join two photos that have completely different pixel widths or heights?',
        a: 'Vertical mode scales each image proportionally to match the widest image’s width, while Horizontal mode scales to match the tallest image’s height, avoiding stretched proportions.',
      },
      {
        q: 'How many images can I combine together at once?',
        a: 'You can add multiple images sequentially; the tool automatically guards against browser 16,384 px Canvas ceiling limits by scaling proportionally if needed.',
      },
      {
        q: 'Are ID cards or private receipts uploaded to a server when joining images?',
        a: 'Never. All image decoding, scaling, and Canvas compositing stay 100% inside your browser.',
      },
    ],
    guideSlug: 'image-dpi-print-passport-guide',
    guideTitle: 'Image DPI vs Pixel Dimensions, ICAO 9303 Passport Geometry & Print Sheets',
  },

  'remove-bg': {
    summary:
      'Isolate subjects, erase solid or studio backdrops using flood-fill magic wand, eyedropper sampling, edge feathering, defringing, and manual Erase/Restore brushes—and swap in transparency or solid passport colors locally in your browser.',
    overview: [
      'Product listings, presentation cutouts, and visa portraits frequently arrive with off-white shadows, wrinkled backdrops, or distracting studio walls. Cloud background removers often charge credits per HD download, throttle resolution behind paywalls, or require uploading personal family portraits and unreleased product photos to remote GPU servers.',
      'Remove Background from Image executes a full interactive alpha-masking pipeline right inside your browser HTML5 Canvas. Start with Auto flood-fill or click the Eyedropper to sample any exact backdrop color, toggle Contiguous mode to protect matching interior highlights (like white eyes or shirts), tune Tolerance and Edge Feathering, and enable Color Defringing to strip stubborn halo pixels. For intricate hair or studio folds, switch to pixel-accurate Erase and Restore brushes backed by a typed Uint8Array mask with undo history—then export as transparent PNG or swap directly onto White, Passport Sky Blue, Studio Grey, or custom solid backdrops.',
    ],
    workedExample: {
      title: 'Practical Workflow: Swapping a Home Wall Behind a Portrait for Clean White or Passport Blue',
      body: 'Open a front-facing portrait taken against a slightly shadowed light wall. Click the Eyedropper on the wall color beside your shoulder, keep Contiguous enabled so white shirt collars stay untouched, set Tolerance around 24 with Feather at 2 px and Defringe enabled, refine around shoulders with the soft Erase/Restore brush if needed, then pick White (#FFFFFF) or Sky Blue (#93C5FD) from Background Replacement and export a crisp PNG.',
    },
    steps: [
      'Upload your portrait, product shot, or graphic into Remove Background from Image.',
      'Use Auto corner sampling or pick the Eyedropper tool to target the exact background shade, adjusting Tolerance, Feather, and Defringe.',
      'Refine tricky edges with the Erase and Restore brushes (with zoom controls and undo support).',
      'Select Transparent or a solid color backdrop (White, Sky Blue, Studio Grey, or custom hex) and download as lossless PNG.',
    ],
    tips: [
      'Keep Contiguous checked when working with portraits so white teeth, eyeballs, and light clothing never get keyed out alongside a white wall.',
      'Use Zoom In alongside a smaller Brush Size when cleaning tight areas between arms, collars, or product handles.',
      'Hold Show Original anytime to double-check that fine hair contours or jewelry edges were not accidentally over-erased.',
    ],
    faqs: [
      {
        q: 'What is the difference between Contiguous and Global background removal?',
        a: 'Contiguous flood-fills only connected pixels touching the sampled edge or seed point, whereas Global keys out every matching color across the entire image.',
      },
      {
        q: 'Why does Defringe help cutouts look cleaner on dark backgrounds?',
        a: 'Defringing neutralizes residual background color bleed along semi-transparent perimeter pixels, preventing bright white halos when placed on dark slides.',
      },
      {
        q: 'Are personal portraits or unreleased product photos sent to any cloud AI server?',
        a: 'No. Color-distance segmentation, flood fill, brush masks, and PNG encoding execute 100% locally in your browser.',
      },
    ],
    guideSlug: 'client-side-wasm-privacy-architecture',
    guideTitle: 'How Browser-Local Processing & Encrypted Ephemeral Pipelines Protect Your Files',
  },

  'png-maker': {
    summary:
      'Convert logos, scanned signatures, stamps, and graphics into crisp transparent PNGs locally in your browser—supporting White, Black, Signature Ink Extraction, and Custom Eyedropper color keying with edge feathering and multi-backdrop testing.',
    overview: [
      'Company logos, official rubber stamps, and handwritten signatures are frequently saved inside flat white or black JPEG boxes that look awkward whenever pasted onto colored PDFs, dark-mode websites, or presentation slides. Simply changing a file extension from .jpg to .png leaves the solid background intact because no alpha channel mask was ever computed.',
      'Transparent PNG Maker solves this cleanly inside your browser HTML5 Canvas with four purpose-built modes: Remove White Background for flat logos and stickers, Remove Black Background for dark-mode icons and light overlays, Signature Ink Mode to isolate pen strokes while clearing paper grain cleanly, and Custom Color Key via interactive canvas eyedropper. With Contiguous Flood Fill, Tolerance, Edge Feathering, Color Defringing, and instant Checkerboard/Dark/Light/Yellow/Chroma Green preview backdrops, you can verify clean edges before exporting true 32-bit RGBA PNG.',
    ],
    workedExample: {
      title: 'Practical Workflow: Turning a Scanned JPEG Signature or Logo into a Clean Transparent PNG Overlay',
      body: 'Drop a JPEG of your company logo or handwritten signature on white paper into Transparent PNG Maker. Pick White BG or Signature Mode, keep Defringe enabled so grey anti-aliased edge pixels turn clean, toggle the Preview Backdrop between Dark Mode and Checkerboard to spot any stray specks, nudge Tolerance slightly until specks vanish, and download a crisp transparent PNG ready to drop onto contracts or slide headers.',
    },
    steps: [
      'Select or drop your flat logo, stamp, signature, or sticker image into Transparent PNG Maker.',
      'Choose a keying mode: White BG, Black BG, Signature Mode, or click Eyedropper for any Custom Color.',
      'Tune Tolerance, Edge Feather, Contiguous toggle, and Defringe while inspecting Dark, Light, and Checkerboard preview backdrops.',
      'Download the true 32-bit alpha-transparent PNG locally with zero watermarks or resolution limits.',
    ],
    tips: [
      'Always test transparent logos against both Dark Mode and Yellow Contrast preview backdrops before downloading to catch faint leftover fringe halos.',
      'Disable Contiguous when converting logos with enclosed loops (inside letters like O, A, B, or P) so enclosed white islands also become transparent.',
      'Use Signature Mode rather than plain White BG on mobile camera photos of ink signatures for cleaner paper shadow separation.',
    ],
    faqs: [
      {
        q: 'How do I remove white trapped inside closed letters like O, A, or R in a logo?',
        a: 'Uncheck Contiguous Flood Fill so the color-keying pass clears matching background pixels both outside and inside enclosed letter counters.',
      },
      {
        q: 'What file format does Transparent PNG Maker output?',
        a: 'It exports a lossless 32-bit RGBA .png file with full alpha transparency—compatible with Figma, Canva, Word, PDFs, and web browsers.',
      },
      {
        q: 'Are proprietary company logos or handwritten signatures uploaded to any server?',
        a: 'Never. Every pixel transparency computation and preview backdrop check happens 100% locally in your browser.',
      },
    ],
    guideSlug: 'client-side-wasm-privacy-architecture',
    guideTitle: 'How Browser-Local Processing & Encrypted Ephemeral Pipelines Protect Your Files',
  },
};
