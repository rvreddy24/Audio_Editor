export type PdfToolKey =
  | 'home'
  | 'merge'
  | 'split'
  | 'compress'
  | 'pdf-to-word'
  | 'word-to-pdf'
  | 'edit-pdf'
  | 'pdf-to-jpg'
  | 'jpg-to-pdf'
  | 'sign'
  | 'watermark'
  | 'rotate'
  | 'html-to-pdf'
  | 'protect'
  | 'organize'
  | 'pdf-to-pdfa'
  | 'repair-pdf'
  | 'page-numbers'
  | 'scan-pdf'
  | 'ocr-pdf'
  | 'compare'
  | 'redact'
  | 'crop'
  | 'pdf-to-excel'
  | 'pdf-to-markdown'
  | 'excel-to-pdf'
  | 'pdf-to-excel-xlsx'
  | 'pptx-to-pdf'
  | 'pdf-to-pptx';

export interface ToolMeta {
  key: PdfToolKey;
  title: string;
  shortDesc: string;
  category: 'organize' | 'optimize' | 'convert' | 'security' | 'edit' | 'office';
  badgeColor: string;
  iconName: string;
  popular?: boolean;
}

export const PDF_TOOLS: ToolMeta[] = [
  // 1. Organize
  {
    key: 'merge',
    title: 'Merge PDF',
    shortDesc: 'Concatenate multiple PDF files into a single ordered document directly in browser memory using pdf-lib.',
    category: 'organize',
    badgeColor: 'bg-red-500',
    iconName: 'Copy',
    popular: true,
  },
  {
    key: 'split',
    title: 'Split PDF',
    shortDesc: 'Extract specific page ranges or break a multi-page PDF into individual standalone documents locally.',
    category: 'organize',
    badgeColor: 'bg-amber-500',
    iconName: 'Scissors',
    popular: true,
  },
  {
    key: 'organize',
    title: 'Organize PDF',
    shortDesc: 'Reorder, insert, or delete pages using interactive page thumbnails before exporting a rebuilt PDF.',
    category: 'organize',
    badgeColor: 'bg-purple-600',
    iconName: 'LayoutGrid',
    popular: true,
  },
  {
    key: 'rotate',
    title: 'Rotate PDF',
    shortDesc: 'Apply 90°, 180°, or 270° clockwise rotation to selected pages or an entire PDF without re-encoding text.',
    category: 'organize',
    badgeColor: 'bg-indigo-600',
    iconName: 'RotateCw',
  },

  // 2. Optimize
  {
    key: 'compress',
    title: 'Compress PDF',
    shortDesc: 'Repackage PDF object streams with Flate compression and strip redundant metadata while preserving vector text.',
    category: 'optimize',
    badgeColor: 'bg-emerald-500',
    iconName: 'Minimize2',
    popular: true,
  },
  {
    key: 'repair-pdf',
    title: 'Repair PDF',
    shortDesc: 'Re-parse intact page dictionaries from malformed PDFs and rebuild a clean cross-reference (xref) table locally.',
    category: 'optimize',
    badgeColor: 'bg-orange-500',
    iconName: 'Wrench',
  },
  {
    key: 'crop',
    title: 'Crop PDF',
    shortDesc: 'Adjust CropBox and MediaBox page margins to trim whitespace or standardize printed document borders.',
    category: 'optimize',
    badgeColor: 'bg-lime-600',
    iconName: 'Crop',
  },

  // 3. Convert to PDF
  {
    key: 'jpg-to-pdf',
    title: 'JPG to PDF',
    shortDesc: 'Embed JPG and PNG images into calibrated PDF pages with selectable page size, orientation, and margin presets.',
    category: 'convert',
    badgeColor: 'bg-sky-500',
    iconName: 'FileImage',
    popular: true,
  },
  {
    key: 'word-to-pdf',
    title: 'Word to PDF',
    shortDesc: 'Parse Word (.docx) OOXML structure in browser memory and paginate text and tables into a printable PDF.',
    category: 'convert',
    badgeColor: 'bg-blue-600',
    iconName: 'FileType',
    popular: true,
  },
  {
    key: 'html-to-pdf',
    title: 'HTML to PDF',
    shortDesc: 'Render sanitized HTML markup and CSS layouts into paginated A4 or Letter PDF documents locally.',
    category: 'convert',
    badgeColor: 'bg-teal-600',
    iconName: 'Globe',
  },
  {
    key: 'scan-pdf',
    title: 'Scan to PDF',
    shortDesc: 'Capture paper sheets through your device camera, apply perspective cleanup, and assemble them into one PDF.',
    category: 'convert',
    badgeColor: 'bg-cyan-600',
    iconName: 'Camera',
  },

  // 4. Office & Convert from PDF
  {
    key: 'excel-to-pdf',
    title: 'Excel to PDF',
    shortDesc: 'Convert .xlsx, .xls, and .csv worksheets into formatted multi-column PDF tables inside your browser.',
    category: 'office',
    badgeColor: 'bg-emerald-600',
    iconName: 'Sheet',
    popular: true,
  },
  {
    key: 'pdf-to-excel-xlsx',
    title: 'PDF to Excel (.xlsx)',
    shortDesc: 'Parse coordinate-aligned tabular text from digital PDFs and export structured .xlsx workbook sheets.',
    category: 'office',
    badgeColor: 'bg-emerald-600',
    iconName: 'Sheet',
    popular: true,
  },
  {
    key: 'pptx-to-pdf',
    title: 'PowerPoint to PDF',
    shortDesc: 'Parse PowerPoint (.pptx) OOXML slide decks in browser memory and export them as widescreen PDF pages.',
    category: 'office',
    badgeColor: 'bg-orange-600',
    iconName: 'Presentation',
    popular: true,
  },
  {
    key: 'pdf-to-pptx',
    title: 'PDF to PowerPoint (.pptx)',
    shortDesc: 'Render PDF pages into sequential widescreen slide frames packaged as an editable .pptx presentation.',
    category: 'office',
    badgeColor: 'bg-orange-500',
    iconName: 'Presentation',
    popular: true,
  },
  {
    key: 'pdf-to-jpg',
    title: 'PDF to JPG',
    shortDesc: 'Render PDF pages onto an HTML5 canvas and export individual pages or embedded figures as sRGB JPEG images.',
    category: 'convert',
    badgeColor: 'bg-yellow-500',
    iconName: 'Image',
    popular: true,
  },
  {
    key: 'pdf-to-word',
    title: 'PDF to Word',
    shortDesc: 'Extract Unicode text runs, headings, and paragraph spacing from digital PDFs into an editable .docx file.',
    category: 'convert',
    badgeColor: 'bg-blue-500',
    iconName: 'FileText',
    popular: true,
  },
  {
    key: 'pdf-to-excel',
    title: 'PDF to Excel / CSV',
    shortDesc: 'Extract row- and column-aligned figures from digital PDF statements into downloadable CSV or spreadsheet files.',
    category: 'convert',
    badgeColor: 'bg-emerald-600',
    iconName: 'Sheet',
  },
  {
    key: 'pdf-to-markdown',
    title: 'PDF to Markdown',
    shortDesc: 'Extract headings, lists, and body copy from native text PDFs into clean, version-controllable Markdown.',
    category: 'convert',
    badgeColor: 'bg-slate-800',
    iconName: 'FileCode',
  },
  {
    key: 'pdf-to-pdfa',
    title: 'PDF to PDF/A',
    shortDesc: 'Normalize document structure and embed XMP archival metadata locally (verify strict ISO 19005 conformance with veraPDF).',
    category: 'convert',
    badgeColor: 'bg-stone-600',
    iconName: 'Archive',
  },

  // 5. Edit & Security
  {
    key: 'edit-pdf',
    title: 'Edit PDF',
    shortDesc: 'Place custom text blocks, vector shapes, highlights, and review notes onto PDF pages before saving locally.',
    category: 'edit',
    badgeColor: 'bg-violet-600',
    iconName: 'Pencil',
    popular: true,
  },
  {
    key: 'sign',
    title: 'Sign PDF',
    shortDesc: 'Draw, type, or upload a transparent signature mark and stamp it onto PDF forms locally in your browser.',
    category: 'security',
    badgeColor: 'bg-teal-600',
    iconName: 'PenTool',
    popular: true,
  },
  {
    key: 'watermark',
    title: 'Watermark',
    shortDesc: 'Overlay configurable text or image stamps across PDF pages with custom rotation, opacity, font size, and placement.',
    category: 'security',
    badgeColor: 'bg-rose-500',
    iconName: 'Stamp',
  },
  {
    key: 'page-numbers',
    title: 'Page numbers',
    shortDesc: 'Stamp sequential page numbering onto headers or footers with custom start index, margins, and typography.',
    category: 'organize',
    badgeColor: 'bg-blue-600',
    iconName: 'Hash',
  },
  {
    key: 'redact',
    title: 'Redact PDF',
    shortDesc: 'Flatten and rasterize selected confidential regions so underlying text cannot be copied, searched, or extracted.',
    category: 'security',
    badgeColor: 'bg-zinc-800',
    iconName: 'ShieldAlert',
  },
  {
    key: 'compare',
    title: 'Compare PDF',
    shortDesc: 'Inspect two PDF versions side by side with synchronized scrolling to spot text, figure, or layout revisions.',
    category: 'edit',
    badgeColor: 'bg-indigo-500',
    iconName: 'SplitSquareVertical',
  },
  {
    key: 'ocr-pdf',
    title: 'OCR PDF',
    shortDesc: 'Run browser-local Tesseract WebAssembly optical character recognition to extract text from scanned PDFs.',
    category: 'convert',
    badgeColor: 'bg-amber-600',
    iconName: 'ScanText',
  },
  {
    key: 'protect',
    title: 'Protect PDF',
    shortDesc: 'Apply ISO 32000-2 256-bit AES password encryption via QPDF over TLS 1.3 HTTPS with immediate file deletion.',
    category: 'security',
    badgeColor: 'bg-slate-700',
    iconName: 'Lock',
  },
];
