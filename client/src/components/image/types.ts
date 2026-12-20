export type ImageToolKey =
  | 'compress-kb'
  | 'increase-kb'
  | 'resize-dimensions'
  | 'passport-photo'
  | 'signature-resizer'
  | 'name-date-stamp'
  | 'photo-signature-merge'
  | 'dpi-converter'
  | 'crop-shape'
  | 'circle-crop'
  | 'round-corners'
  | 'image-splitter'
  | 'rotate-flip'
  | 'photo-effects'
  | 'blur-censor'
  | 'watermark-text'
  | 'color-picker'
  | 'metadata-cleaner'
  | 'image-joiner'
  | 'format-convert'
  | 'remove-bg'
  | 'png-maker';

export type ImageCategory = 'compress' | 'resize' | 'official' | 'crop' | 'edit' | 'utility';

export interface ImageToolMeta {
  key: ImageToolKey;
  title: string;
  shortDesc: string;
  category: ImageCategory;
  badge?: string;
  icon: string;
}

export const IMAGE_TOOLS: ImageToolMeta[] = [
  // 1. Compression
  {
    key: 'compress-kb',
    title: 'Compress Image to KB / MB',
    shortDesc: 'Run binary-search JPEG quantization in your browser to hit exact 20KB, 50KB, 100KB, or custom portal ceilings.',
    category: 'compress',
    badge: 'Popular',
    icon: 'Minimize2',
  },
  {
    key: 'increase-kb',
    title: 'Increase Image Size in KB',
    shortDesc: 'Pad JPEG COM segments or PNG metadata chunks to meet minimum portal KB floors without re-compressing pixels.',
    category: 'compress',
    badge: 'Utility',
    icon: 'Maximize2',
  },

  // 2. Official Forms & Exams
  {
    key: 'passport-photo',
    title: 'Passport Size Photo Maker',
    shortDesc: 'Compose 300 DPI biometric portraits for India, US, UK, EU, and Canada with ICAO oval guides and 4×6 print sheets.',
    category: 'official',
    badge: 'Biometric',
    icon: 'UserCheck',
  },
  {
    key: 'signature-resizer',
    title: 'Signature Resizer & Cleaner',
    shortDesc: 'Crop handwritten signatures, whiten gray paper backgrounds, and compress strictly under 10KB–20KB for exam portals.',
    category: 'official',
    badge: 'Exam Prep',
    icon: 'PenTool',
  },
  {
    key: 'name-date-stamp',
    title: 'Name & Date on Photo (DoP)',
    shortDesc: 'Append a crisp white candidate name and Date of Photograph (DoP) footer strip for SSC, UPSC, and NEET uploads.',
    category: 'official',
    badge: 'Govt Exams',
    icon: 'Calendar',
  },
  {
    key: 'photo-signature-merge',
    title: 'Merge Photo & Signature',
    shortDesc: 'Stack a candidate portrait and cleaned signature onto one calibrated card sized below 50KB.',
    category: 'official',
    badge: 'Official',
    icon: 'Contact',
  },

  // 3. Resize & Dimensions
  {
    key: 'resize-dimensions',
    title: 'Resize by Dimensions & DPI',
    shortDesc: 'Resample images to exact pixel, millimeter, centimeter, or inch dimensions with embedded 200 or 300 DPI headers.',
    category: 'resize',
    badge: 'Precision',
    icon: 'Scaling',
  },
  {
    key: 'dpi-converter',
    title: 'Convert Image DPI',
    shortDesc: 'Write 200, 300, or 600 DPI physical print density tags into JFIF APP0 or PNG pHYs headers locally.',
    category: 'resize',
    icon: 'Printer',
  },
  {
    key: 'image-splitter',
    title: 'Image Splitter & Grid Maker',
    shortDesc: 'Slice wide or square photos into uniform rows, columns, or 3×3 grids and export every tile in a ZIP archive.',
    category: 'resize',
    badge: 'Grid',
    icon: 'Grid',
  },

  // 4. Crop & Shapes
  {
    key: 'crop-shape',
    title: 'Crop Image & Aspect Ratio',
    shortDesc: 'Trim framing to locked aspect ratios (1:1, 4:5, 16:9, 9:16, or custom) without distorting proportions.',
    category: 'crop',
    icon: 'Crop',
  },
  {
    key: 'circle-crop',
    title: 'Circle Crop / Avatar Maker',
    shortDesc: 'Mask portraits into circular avatars with alpha transparency or configurable solid border rings.',
    category: 'crop',
    badge: 'Avatar',
    icon: 'Circle',
  },
  {
    key: 'round-corners',
    title: 'Round Image Corners',
    shortDesc: 'Apply configurable pixel or percentage corner radius clipping with transparent PNG output.',
    category: 'crop',
    icon: 'Square',
  },

  // 5. Creative & Filters
  {
    key: 'photo-effects',
    title: 'Photo Effects & Filters',
    shortDesc: 'Adjust brightness, contrast, grayscale, sepia, tonal inversion, and print-style borders on an HTML5 canvas.',
    category: 'edit',
    icon: 'Sliders',
  },
  {
    key: 'blur-censor',
    title: 'Blur & Censor Private Info',
    shortDesc: 'Obscure faces, license plates, phone numbers, and document IDs using Gaussian blur or block pixelation masks.',
    category: 'edit',
    badge: 'Privacy',
    icon: 'ShieldAlert',
  },
  {
    key: 'watermark-text',
    title: 'Add Watermark & Text',
    shortDesc: 'Apply single or tiled diagonal text and logo overlays with adjustable opacity, spacing, and angle.',
    category: 'edit',
    icon: 'Type',
  },
  {
    key: 'rotate-flip',
    title: 'Rotate & Flip Image',
    shortDesc: 'Rotate images by 90°, 180°, or arbitrary fine angles, or mirror frames horizontally and vertically.',
    category: 'edit',
    icon: 'RotateCw',
  },
  {
    key: 'image-joiner',
    title: 'Join & Merge Multiple Images',
    shortDesc: 'Concatenate multiple photos horizontally or vertically with configurable gutter spacing and backdrop fill.',
    category: 'edit',
    icon: 'Combine',
  },
  {
    key: 'remove-bg',
    title: 'Remove Background from Image',
    shortDesc: 'Isolate foreground subjects using tolerance flood-fill and manual refine brushes over transparent or solid backdrops.',
    category: 'edit',
    badge: 'Cutout',
    icon: 'Eraser',
  },

  // 6. Utility & Conversions
  {
    key: 'png-maker',
    title: 'Transparent PNG Maker',
    shortDesc: 'Key out white, black, or sampled solid backgrounds with edge feathering to export alpha-transparent PNG assets.',
    category: 'utility',
    badge: 'Popular',
    icon: 'Sparkles',
  },
  {
    key: 'format-convert',
    title: 'Image Format Converter',
    shortDesc: 'Re-encode raster images between baseline sRGB JPEG, lossless PNG, and WebP locally inside browser memory.',
    category: 'utility',
    icon: 'RefreshCw',
  },
  {
    key: 'color-picker',
    title: 'Image Color Picker (Eyedropper)',
    shortDesc: 'Sample exact pixel colors with a magnified canvas loupe and copy calibrated HEX, RGB, and HSL values.',
    category: 'utility',
    badge: 'Eyedropper',
    icon: 'Pipette',
  },
  {
    key: 'metadata-cleaner',
    title: 'EXIF Metadata Viewer & Stripper',
    shortDesc: 'Inspect embedded camera, timestamp, and GPS EXIF fields and strip APP1 metadata blocks via clean canvas re-encoding.',
    category: 'utility',
    icon: 'FileSearch',
  },
];
