#!/usr/bin/env node
/**
 * Syncs full-fidelity SSR editorial content from client/src into worker-content.generated.js
 * and regenerates the pruned 52-URL flagship client/public/sitemap.xml.
 *
 * Usage: node scripts/sync-worker-content.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import esbuild from 'esbuild';
import React from 'react';
import ReactDOMServer from 'react-dom/server';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

const CANONICAL_ORIGIN = 'https://rajvarshith.com';
const LASTMOD = new Date().toISOString().slice(0, 10);

const FALLBACK_FLAGSHIP_PDF = [
  'merge',
  'split',
  'compress',
  'pdf-to-word',
  'pdf-to-jpg',
  'jpg-to-pdf',
  'protect',
  'redact',
  'sign',
];

const FALLBACK_FLAGSHIP_IMAGE = [
  'compress-kb',
  'resize-dimensions',
  'passport-photo',
  'format-convert',
  'metadata-cleaner',
  'crop-shape',
  'watermark-text',
];

const FALLBACK_FLAGSHIP_CALC = [
  'mortgage',
  'loan',
  'compound-interest',
  'bmi',
  'calorie',
  'scientific',
  'percentage',
  'unit-converter',
];

const POLICY_TRIGGER_RE =
  /\b(crack|cracks|cracked|cracking|brute[- ]?force|bypass|bypasses|bypassed|bypassing|remove password|password removal|soundcraft studio|decrypt\w*|unlock\w*|owner pdf decryption|remove aes-256 protection)\b|easiest pdf merger available|maximal pdf quality|100%\s*free!/gi;

const RETIRED_PDF_SLUGS = new Set([
  'unlock',
  'compress-image',
  'resize-image',
  'convert-image',
  'watermark-image',
]);

const GUIDE_SEO_TITLES = {
  'target-kb-exam-photos': 'Target KB Compression for Exam Photos | rajvarshith.com',
  'pdf-compression-and-aes-security': 'PDF Compression, Repair & AES-256 | rajvarshith.com',
  'audio-bitrates-and-waveform-editing': 'Audio Bitrates: MP3 vs WAV vs FLAC | rajvarshith.com',
  'mortgage-amortization-and-compound-interest': 'Mortgage Amortization & Loan EMI Math | rajvarshith.com',
  'client-side-wasm-privacy-architecture': 'Browser-Local vs Ephemeral Privacy | rajvarshith.com',
  'vertical-video-9-16-shorts-guide': '9:16 Vertical Shorts Video Reframing | rajvarshith.com',
  'bmi-tdee-health-calculators-guide': 'Adult BMI, BMR & TDEE Energy Math | rajvarshith.com',
  'compound-interest-retirement-math-guide': 'Compound Interest, APY & SIP Math | rajvarshith.com',
  'pdf-redaction-signing-archiving-guide': 'PDF Redaction, Signing & PDF/A Guide | rajvarshith.com',
  'office-pdf-conversion-ocr-guide': 'PDF to Word, Excel & OCR Fidelity | rajvarshith.com',
  'image-dpi-print-passport-guide': 'Image DPI, Pixels & Passport Specs | rajvarshith.com',
  'video-compression-codecs-guide': 'H.264, HEVC, WebM & CRF Video Guide | rajvarshith.com',
  'audio-loudness-podcast-mastering-guide': 'Audio Loudness: EBU R128 & LUFS | rajvarshith.com',
  'math-statistics-percentage-guide': 'Percentages, Std Dev & Unit Precision | rajvarshith.com',
};

const FLAGSHIP_SEO_META = {
  'pdf:merge': {
    title: 'Merge PDF Files Online | rajvarshith.com',
    h1: 'Merge PDF Files Online',
    description:
      'Combine multiple PDF documents in custom order locally in your browser without rasterizing text, fonts, or links.',
  },
  'pdf:split': {
    title: 'Split PDF Pages Online | rajvarshith.com',
    h1: 'Split PDF Pages Online',
    description:
      'Extract exact page ranges or separate individual pages from large PDF documents locally in your browser with zero uploads.',
  },
  'pdf:compress': {
    title: 'Compress PDF Size Online | rajvarshith.com',
    h1: 'Compress PDF Size Online',
    description:
      'Shrink PDF file sizes locally in your browser using Flate object-stream packing while keeping vector text and tables sharp.',
  },
  'pdf:pdf-to-word': {
    title: 'PDF to Word (DOCX) Converter | rajvarshith.com',
    h1: 'PDF to Word (DOCX) Converter',
    description:
      'Convert digital or scanned PDF documents into editable Word (.docx) files locally in your browser with optional Tesseract OCR.',
  },
  'pdf:pdf-to-jpg': {
    title: 'PDF to JPG Image Converter | rajvarshith.com',
    h1: 'PDF to JPG Image Converter',
    description:
      'Render sharp JPEG or PNG images from PDF pages locally via PDF.js and HTML5 Canvas at selectable resolution scales.',
  },
  'pdf:jpg-to-pdf': {
    title: 'JPG to PDF Converter Online | rajvarshith.com',
    h1: 'JPG to PDF Converter Online',
    description:
      'Combine JPG, PNG, and WebP images into a clean A4 or US Letter PDF locally in your browser with custom margins and page order.',
  },
  'pdf:protect': {
    title: 'Protect PDF with AES-256 | rajvarshith.com',
    h1: 'Protect PDF with 256-Bit AES Encryption',
    description:
      'Encrypt sensitive PDF files with ISO 32000-2 256-bit AES protection over TLS 1.3 HTTPS QPDF processing with immediate file deletion.',
  },
  'pdf:redact': {
    title: 'Redact PDF Text Permanently | rajvarshith.com',
    h1: 'Redact PDF Text Permanently',
    description:
      'Permanently flatten and remove confidential numbers, addresses, and text from PDF pages locally in your browser with zero uploads.',
  },
  'pdf:sign': {
    title: 'Sign PDF Documents Online | rajvarshith.com',
    h1: 'Sign PDF Documents Online',
    description:
      'Draw handwritten signatures, type cursive script, or place transparent signature PNGs onto PDF forms locally in your browser.',
  },
  'image:compress-kb': {
    title: 'Compress Image to Target KB | rajvarshith.com',
    h1: 'Compress Image to Exact KB',
    description:
      'Compress JPG, PNG, and WebP photos strictly under 20KB, 50KB, or custom portal ceilings locally using binary-search quantization.',
  },
  'image:resize-dimensions': {
    title: 'Resize Image by Pixels & DPI | rajvarshith.com',
    h1: 'Resize Image by Pixels, Millimeters & DPI',
    description:
      'Resize images to exact pixel dimensions or physical print units (mm, cm, inches at 200 or 300 DPI) locally in your browser.',
  },
  'image:passport-photo': {
    title: 'Passport Size Photo Maker | rajvarshith.com',
    h1: 'Biometric Passport Size Photo Maker',
    description:
      'Create 300 DPI passport and visa photos for India, US, UK, EU, Canada, and Australia locally with biometric guides and print sheets.',
  },
  'image:format-convert': {
    title: 'JPG, PNG & WebP Converter | rajvarshith.com',
    h1: 'Image Format Converter (JPG, PNG, WebP)',
    description:
      'Convert images between JPG, PNG, and WebP locally on HTML5 Canvas with clean white-backdrop flattening or intact alpha transparency.',
  },
  'image:metadata-cleaner': {
    title: 'EXIF Metadata Viewer & Cleaner | rajvarshith.com',
    h1: 'EXIF Metadata Viewer & Stripper',
    description:
      'Inspect hidden camera, timestamp, and GPS EXIF tags inside photographs and strip all metadata cleanly in one click locally.',
  },
  'image:crop-shape': {
    title: 'Crop Image & Aspect Ratios | rajvarshith.com',
    h1: 'Crop Image & Aspect Ratio Tool',
    description:
      'Crop photographs to exact 1:1, 4:5, 16:9, 9:16, 4:3, 3:2, or freehand frames locally on HTML5 Canvas at native resolution.',
  },
  'image:watermark-text': {
    title: 'Add Text Watermark to Image | rajvarshith.com',
    h1: 'Add Text Watermark to Photos',
    description:
      'Stamp single corner, centered, or diagonal tiled copyright and verification text watermarks onto photos locally in your browser.',
  },
  'calc:mortgage': {
    title: 'Mortgage Payment Calculator | rajvarshith.com',
    h1: 'Mortgage Payment & Amortization Calculator',
    description:
      'Estimate monthly mortgage principal, interest, property tax, insurance (PITI), lifetime interest, and annual amortization locally.',
  },
  'calc:loan': {
    title: 'Loan & EMI Calculator | rajvarshith.com',
    h1: 'Loan & Monthly EMI Calculator',
    description:
      'Calculate reducing-balance monthly EMI payments, total interest cost, and payoff schedules locally in your browser.',
  },
  'calc:compound-interest': {
    title: 'Compound Interest Calculator | rajvarshith.com',
    h1: 'Compound Interest & SIP Growth Calculator',
    description:
      'Model lump-sum and recurring monthly savings growth across annual, quarterly, monthly, and daily compounding frequencies locally.',
  },
  'calc:bmi': {
    title: 'Adult BMI Calculator (20+) | rajvarshith.com',
    h1: 'Adult BMI Calculator (Ages 20+)',
    description:
      'Calculate adult Body Mass Index (ages 20+) in Metric or US Imperial units using WHO/CDC screening ranges and healthy weight reference.',
  },
  'calc:calorie': {
    title: 'Calorie & TDEE Calculator | rajvarshith.com',
    h1: 'Calorie & TDEE Maintenance Calculator',
    description:
      'Estimate resting BMR via Mifflin-St Jeor and daily maintenance calories (TDEE) across activity levels locally in your browser.',
  },
  'calc:scientific': {
    title: 'Scientific Calculator Online | rajvarshith.com',
    h1: 'Scientific & Basic Expression Calculator',
    description:
      'Evaluate multi-step algebraic expressions, DEG/RAD trigonometry, logarithms, powers, roots, and factorials locally with session history.',
  },
  'calc:percentage': {
    title: 'Percentage Calculator Online | rajvarshith.com',
    h1: 'Percentage & Percent Change Calculator',
    description:
      'Compute X% of Y, percentage ratios, and relative percentage increases or decreases instantly in your browser.',
  },
  'calc:unit-converter': {
    title: 'Universal Unit Converter | rajvarshith.com',
    h1: 'Universal Unit Converter',
    description:
      'Convert length, mass, temperature, area, volume, speed, and digital storage units locally using exact NIST SI conversion factors.',
  },
};

function clampMetaDescription(text, maxLen = 155) {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  const sliced = normalized.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = (lastSpace > 90 ? sliced.slice(0, lastSpace) : sliced).replace(/[,;:\-—\s]+$/, '');
  return `${trimmed}.`;
}

/**
 * Bundles a TS/TSX file in-memory with esbuild (keeping react/lucide-react external) and executes it in CJS.
 */
async function loadTsModule(relPath) {
  const absPath = path.resolve(ROOT, relPath);
  const result = await esbuild.build({
    entryPoints: [absPath],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    jsx: 'automatic',
    target: 'node20',
    external: ['react', 'react-dom', 'react-dom/server', 'lucide-react'],
    logLevel: 'silent',
  });
  const code = result.outputFiles[0].text;
  const mod = { exports: {} };
  const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', code);
  fn(mod.exports, require, mod, absPath, path.dirname(absPath));
  return mod.exports;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTagsToWords(html) {
  const text = String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text ? text.split(' ').length : 0;
}

/**
 * Cleans React SSR markup into lean, semantic, style-safe HTML for Cloudflare Worker HTMLRewriter.
 */
function sanitizeReactHtml(rawHtml, { extractArticle = false, stripForms = true } = {}) {
  let html = String(rawHtml || '');

  if (extractArticle) {
    const match = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
    if (match) {
      html = match[1];
    }
  }

  // Remove decorative SVG icons
  html = html.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '');

  // Optionally remove interactive form controls (e.g. client-only message composer on /contact)
  if (stripForms) {
    html = html.replace(/<form\b[^>]*>[\s\S]*?<\/form>/gi, '');
  }

  // Remove empty buttons left over from client interactions
  html = html.replace(/<button\b[^>]*>[\s\S]*?<\/button>/gi, '');

  // Demote h1 -> h2 inside <main> so page keeps a single <h1> in <header>
  html = html.replace(/<h1\b[^>]*>/gi, '<h2>').replace(/<\/h1>/gi, '</h2>');

  // Strip bulky Tailwind classes and transient attributes while keeping href, id, target, rel, open
  html = html.replace(/\s+class="[^"]*"/gi, '');
  html = html.replace(/\s+aria-hidden="[^"]*"/gi, '');
  html = html.replace(/\s+tabindex="[^"]*"/gi, '');

  // Ensure <details> elements are open in SSR so answers are immediately visible
  html = html.replace(/<details(?![^>]*\bopen\b)([^>]*)>/gi, '<details open$1>');

  // Add clean readable link/table/list styling
  html = html.replace(/<a\s+/gi, '<a style="color:#f97316;font-weight:600;" ');
  html = html.replace(/<table([^>]*)>/gi, '<table$1 style="width:100%;border-collapse:collapse;margin:1rem 0;font-size:0.9rem;">');
  html = html.replace(/<th([^>]*)>/gi, '<th$1 style="text-align:left;padding:0.5rem;border-bottom:1px solid #cbd5e1;">');
  html = html.replace(/<td([^>]*)>/gi, '<td$1 style="padding:0.5rem;border-bottom:1px solid #e2e8f0;">');
  html = html.replace(/<ul([^>]*)>/gi, '<ul$1 style="padding-left:1.25rem;margin:0.75rem 0;">');
  html = html.replace(/<ol([^>]*)>/gi, '<ol$1 style="padding-left:1.25rem;margin:0.75rem 0;">');

  // Collapse excessive whitespace
  html = html.replace(/>\s+</g, '><').trim();

  return html;
}

const GUIDE_FLAGSHIP_TOOLS = {
  'target-kb-exam-photos': [
    '/image/compress-kb',
    '/image/passport-photo',
    '/image/resize-dimensions',
    '/image/format-convert',
  ],
  'pdf-compression-and-aes-security': [
    '/pdf/compress',
    '/pdf/protect',
    '/pdf/merge',
    '/pdf/split',
  ],
  'audio-bitrates-and-waveform-editing': ['/audio', '/media', '/video'],
  'mortgage-amortization-and-compound-interest': [
    '/calc/mortgage',
    '/calc/loan',
    '/calc/compound-interest',
  ],
  'client-side-wasm-privacy-architecture': [
    '/pdf/merge',
    '/pdf/redact',
    '/image/metadata-cleaner',
    '/image/compress-kb',
    '/calc/mortgage',
  ],
  'vertical-video-9-16-shorts-guide': ['/video', '/media', '/audio'],
  'bmi-tdee-health-calculators-guide': [
    '/calc/bmi',
    '/calc/calorie',
    '/calc/unit-converter',
  ],
  'compound-interest-retirement-math-guide': [
    '/calc/compound-interest',
    '/calc/mortgage',
    '/calc/loan',
    '/calc/percentage',
  ],
  'pdf-redaction-signing-archiving-guide': [
    '/pdf/redact',
    '/pdf/sign',
    '/pdf/protect',
    '/pdf/merge',
  ],
  'office-pdf-conversion-ocr-guide': [
    '/pdf/pdf-to-word',
    '/pdf/pdf-to-jpg',
    '/pdf/jpg-to-pdf',
    '/pdf/compress',
  ],
  'image-dpi-print-passport-guide': [
    '/image/passport-photo',
    '/image/resize-dimensions',
    '/image/crop-shape',
    '/image/watermark-text',
    '/image/compress-kb',
  ],
  'video-compression-codecs-guide': ['/video', '/media', '/audio'],
  'audio-loudness-podcast-mastering-guide': ['/audio', '/media', '/video'],
  'math-statistics-percentage-guide': [
    '/calc/percentage',
    '/calc/scientific',
    '/calc/unit-converter',
  ],
};

function getToolLabel(toolMaps, href) {
  if (href === '/audio') return 'Audio Studio';
  if (href === '/video') return 'Video Studio';
  if (href === '/media') return 'Audio & Video Media Studio';
  const m = href.match(/^\/(pdf|image|calc)\/([a-z0-9-]+)$/);
  if (!m) return href;
  const [, studio, slug] = m;
  if (studio === 'calc' && slug === 'unit-converter') return 'Unit Converter';
  const meta = toolMaps[studio]?.[slug];
  return meta?.title || meta?.name || slug;
}

/**
 * Renders a full GuideArticle from guidesData.ts into rich semantic HTML (zero truncation).
 */
function renderGuideArticleHtml(guide, { flagshipHrefSet, toolMaps }) {
  const parts = [];

  parts.push(`<article class="seo-card">`);
  parts.push(
    `<p style="font-size:0.85rem;margin-top:0;"><strong>Category:</strong> ${escapeHtml(guide.category)} &bull; <strong>Read time:</strong> ${escapeHtml(guide.readTime)} &bull; <strong>Published:</strong> ${escapeHtml(guide.publishedAt || '2026-11-15')} &bull; <strong>Updated:</strong> ${escapeHtml(guide.updatedDate)} &bull; <strong>Author:</strong> <a href="/about" style="color:#f97316;">Raj Varshith Reddy Malgireddy</a></p>`
  );
  parts.push(`<p>${escapeHtml(guide.summary)}</p>`);
  if (typeof guide.diagramSvg === 'string' && guide.diagramSvg.trim().startsWith('<svg')) {
    const captionHtml = guide.diagramCaption
      ? `<figcaption style="font-size:0.8rem;margin-top:0.5rem;opacity:0.85;">${escapeHtml(guide.diagramCaption)}</figcaption>`
      : '';
    parts.push(
      `<figure style="margin:1.25rem 0;padding:1rem;border:1px solid #e2e8f0;border-radius:0.75rem;overflow-x:auto;">${guide.diagramSvg.trim()}${captionHtml}</figure>`
    );
  }

  for (const sec of guide.sections || []) {
    parts.push(`<h2>${escapeHtml(sec.heading)}</h2>`);
    for (const p of sec.paragraphs || []) {
      parts.push(`<p>${escapeHtml(p)}</p>`);
    }
    if (sec.bullets && sec.bullets.length > 0) {
      parts.push(
        `<ul style="padding-left:1.25rem;">${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
      );
    }
    if (sec.table && sec.table.headers && sec.table.rows) {
      const ths = sec.table.headers
        .map((h) => `<th style="text-align:left;padding:0.5rem;border-bottom:1px solid #cbd5e1;">${escapeHtml(h)}</th>`)
        .join('');
      const trs = sec.table.rows
        .map(
          (row) =>
            `<tr>${row
              .map((cell) => `<td style="padding:0.5rem;border-bottom:1px solid #e2e8f0;">${escapeHtml(cell)}</td>`)
              .join('')}</tr>`
        )
        .join('');
      parts.push(
        `<table style="width:100%;border-collapse:collapse;margin:1rem 0;font-size:0.9rem;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`
      );
    }
    if (sec.callout) {
      const border = sec.callout.tone === 'warning' ? '#f97316' : '#3b82f6';
      parts.push(
        `<blockquote style="margin:1rem 0;padding:0.75rem 1rem;border-left:3px solid ${border};"><strong>${escapeHtml(sec.callout.title)}:</strong> ${escapeHtml(sec.callout.body)}</blockquote>`
      );
    }
  }

  if (guide.faqs && guide.faqs.length > 0) {
    parts.push(`<h2>Frequently Asked Questions</h2>`);
    for (const faq of guide.faqs) {
      parts.push(
        `<details open style="margin-bottom:0.75rem;"><summary style="font-weight:700;cursor:pointer;">${escapeHtml(faq.q)}</summary><p style="margin:0.4rem 0 0;">${escapeHtml(faq.a)}</p></details>`
      );
    }
  }

  if (guide.references && guide.references.length > 0) {
    parts.push(`<h2>Standards &amp; Authoritative References</h2>`);
    parts.push(
      `<ul style="padding-left:1.25rem;">${guide.references
        .map(
          (ref) =>
            `<li><a href="${escapeHtml(ref.url)}" rel="noopener noreferrer" style="color:#f97316;">${escapeHtml(ref.label)}</a></li>`
        )
        .join('')}</ul>`
    );
  }

  const allowedHubHrefs = new Set(['/audio', '/video', '/media', '/pdf', '/image', '/calc']);
  const sourceTools =
    Array.isArray(guide.relatedTools) && guide.relatedTools.length > 0
      ? guide.relatedTools
          .filter((t) => t && (allowedHubHrefs.has(t.href) || flagshipHrefSet.has(t.href)))
          .map((t) => ({ href: t.href, label: t.label || getToolLabel(toolMaps, t.href) }))
      : (GUIDE_FLAGSHIP_TOOLS[guide.slug] || [])
          .filter((href) => allowedHubHrefs.has(href) || flagshipHrefSet.has(href))
          .map((href) => ({ href, label: getToolLabel(toolMaps, href) }));
  if (sourceTools.length > 0) {
    parts.push(
      `<section style="margin-top:1.5rem;padding-top:1rem;border-top:1px solid #e2e8f0;">` +
        `<h2>Recommended Flagship Tools</h2>` +
        `<ul style="padding-left:1.25rem;">${sourceTools
          .map(
            (t) =>
              `<li><a href="${escapeHtml(t.href)}" style="color:#f97316;font-weight:700;">${escapeHtml(t.label)}</a></li>`
          )
          .join('')}</ul>` +
        `</section>`
    );
  }

  parts.push(
    `<section style="margin-top:1.5rem;padding-top:1rem;border-top:1px solid #e2e8f0;">` +
      `<h2>About the Author</h2>` +
      `<p>Written and technically verified by <strong>Raj Varshith Reddy Malgireddy</strong>, independent software engineer and creator of rajvarshith.com. Read our <a href="/about" style="color:#f97316;">About &amp; Editorial Verification Policy</a> or review our <a href="/disclaimer" style="color:#f97316;">Disclaimer</a>.</p>` +
      `<p><a href="/${escapeHtml(guide.relatedStudio)}" style="color:#f97316;font-weight:700;">${escapeHtml(guide.relatedStudioLabel)}</a> &bull; <a href="/guides" style="color:#f97316;">Browse All Technical Guides</a></p>` +
      `</section>`
  );
  parts.push(`</article>`);

  return parts.join('');
}

function renderGuidesIndexHtml(articles) {
  const items = articles
    .map(
      (g) =>
        `<li style="margin-bottom:1rem;">` +
        `<a href="/guides/${escapeHtml(g.slug)}" style="color:#f97316;font-weight:700;font-size:1.05rem;">${escapeHtml(g.title)}</a>` +
        `<div style="font-size:0.8rem;opacity:0.85;margin-top:0.15rem;">${escapeHtml(g.category)} &bull; ${escapeHtml(g.readTime)} &bull; Updated ${escapeHtml(g.updatedDate)}</div>` +
        `<p style="margin:0.35rem 0 0;">${escapeHtml(g.summary)}</p>` +
        `</li>`
    )
    .join('');

  return (
    `<article class="seo-card">` +
    `<h2>Engineering Documentation Library (${articles.length} Technical Guides)</h2>` +
    `<p>Original, practical technical documentation authored by <a href="/about" style="color:#f97316;">Raj Varshith Reddy Malgireddy</a> covering PDF object architecture, biometric passport photography, high-bitrate audio mastering, 9:16 vertical video framing, financial amortization math, clinical health equations, and hybrid browser privacy engineering.</p>` +
    `<ul style="padding-left:1.25rem;">${items}</ul>` +
    `<p>Explore related studios: <a href="/pdf" style="color:#f97316;">PDF &amp; Office Studio</a> &bull; <a href="/image" style="color:#f97316;">Image Studio</a> &bull; <a href="/audio" style="color:#f97316;">Audio Studio</a> &bull; <a href="/video" style="color:#f97316;">Video Studio</a> &bull; <a href="/calc" style="color:#f97316;">Calculator Studio</a></p>` +
    `</article>`
  );
}

const HOME_FEATURED_GUIDES = [
  {
    slug: 'target-kb-exam-photos',
    teaser: 'Portal 20KB/50KB binary-search compression, signature sizing, and common upload fixes.',
  },
  {
    slug: 'pdf-compression-and-aes-security',
    teaser: 'Flate object-stream shrinking, xref repair, and ISO 32000 AES-256 PDF protection.',
  },
  {
    slug: 'bmi-tdee-health-calculators-guide',
    teaser: 'WHO adult BMI screening brackets, Mifflin-St Jeor BMR, and TDEE activity multipliers.',
  },
  {
    slug: 'compound-interest-retirement-math-guide',
    teaser: 'Recurring SIP/401(k) growth, Rule of 72, Fisher real returns, and safe withdrawal math.',
  },
  {
    slug: 'client-side-wasm-privacy-architecture',
    teaser: 'How 71 browser-local tools compare with ephemeral TLS 1.3 FFmpeg and QPDF pipelines.',
  },
];

function renderHomeMainHtml(editorialHtml, articles, { flagshipPdf, flagshipImage, flagshipCalc, toolMaps }) {
  const articleBySlug = Object.fromEntries(articles.map((g) => [g.slug, g]));
  const guideLinks = HOME_FEATURED_GUIDES
    .filter((fg) => articleBySlug[fg.slug])
    .map((fg) => {
      const g = articleBySlug[fg.slug];
      return `<li style="margin-bottom:0.5rem;"><a href="/guides/${escapeHtml(g.slug)}" style="color:#f97316;font-weight:600;">${escapeHtml(g.title)}</a> &mdash; ${escapeHtml(fg.teaser)}</li>`;
    })
    .join('');

  const renderGroupLinks = (studio, slugs) =>
    slugs
      .map((slug) => {
        const href = `/${studio}/${slug}`;
        const label = getToolLabel(toolMaps, href);
        return `<a href="${escapeHtml(href)}" style="color:#f97316;font-weight:600;">${escapeHtml(label)}</a>`;
      })
      .join(' &bull; ');

  const flagshipDirectoryHtml =
    `<div class="seo-card">` +
    `<h2>Featured Flagship Tools Directory (${flagshipPdf.length + flagshipImage.length + flagshipCalc.length} Indexable Tools)</h2>` +
    `<p><strong>PDF &amp; Office Flagship Tools (${flagshipPdf.length}):</strong> ${renderGroupLinks('pdf', flagshipPdf)}</p>` +
    `<p><strong>Image Studio Flagship Tools (${flagshipImage.length}):</strong> ${renderGroupLinks('image', flagshipImage)}</p>` +
    `<p><strong>Calculator Studio Flagship Tools (${flagshipCalc.length}):</strong> ${renderGroupLinks('calc', flagshipCalc)}</p>` +
    `<p style="margin-top:0.75rem;"><strong>Trust &amp; Legal:</strong> <a href="/about" style="color:#f97316;">About Us</a> &bull; <a href="/contact" style="color:#f97316;">Contact</a> &bull; <a href="/privacy-policy" style="color:#f97316;">Privacy Policy</a> &bull; <a href="/terms" style="color:#f97316;">Terms of Service</a> &bull; <a href="/security" style="color:#f97316;">Security Architecture</a> &bull; <a href="/disclaimer" style="color:#f97316;">Disclaimer</a></p>` +
    `</div>`;

  return (
    `<section style="margin-bottom:1.5rem;">` +
    `<div class="seo-card">` +
    `<h2>Featured Technical Guides (${HOME_FEATURED_GUIDES.length} of ${articles.length} Guides)</h2>` +
    `<p>Original engineering walkthroughs authored by <a href="/about" style="color:#f97316;">Raj Varshith Reddy Malgireddy</a> covering target-KB exam photo compression, ISO 32000 PDF internals, EBU R128 loudness mastering, financial amortization math, and browser privacy architecture.</p>` +
    `<ul style="padding-left:1.25rem;">${guideLinks}</ul>` +
    `<p><a href="/guides" style="color:#f97316;font-weight:700;">Browse All ${articles.length} Technical Guides</a></p>` +
    `</div>` +
    `<div class="seo-card">${editorialHtml}</div>` +
    `<div class="seo-card">` +
    `<h2>Specialized Digital Workstations</h2>` +
    `<p>Privacy-focused online utilities across five dedicated studios—engineered by <a href="/about" style="color:#f97316;">Raj Varshith Reddy Malgireddy</a> with transparent browser-local and encrypted ephemeral cloud execution.</p>` +
    `<ul style="padding-left:1.25rem;">` +
    `<li><a href="/pdf" style="color:#f97316;font-weight:700;">PDF &amp; Office Workstation (28 Tools)</a>: Merge, split, compress, redact, sign, OCR, and convert PDF, Word, Excel, and PowerPoint documents.</li>` +
    `<li><a href="/image" style="color:#f97316;font-weight:700;">Image Studio (22 Tools)</a>: Compress photos to exact 20KB/50KB portal targets, format 300 DPI biometric passport photos, strip EXIF metadata, crop, and watermark locally.</li>` +
    `<li><a href="/audio" style="color:#f97316;font-weight:700;">Audio Studio</a> &amp; <a href="/video" style="color:#f97316;font-weight:700;">Video Studio</a> (<a href="/media" style="color:#f97316;">Media Hub</a>): Millisecond waveform trimming, 320 kbps MP3/WAV/FLAC conversion, EBU R128 loudness normalization, and 9:16 vertical Shorts reframing.</li>` +
    `<li><a href="/calc" style="color:#f97316;font-weight:700;">Calculator Studio (22 Calculators)</a>: Mortgage amortization, loan EMI, compound interest, adult BMI (20+), calorie/TDEE, scientific math, percentages, and unit conversion.</li>` +
    `</ul>` +
    `</div>` +
    flagshipDirectoryHtml +
    `</section>`
  );
}

function buildSitemapXml({ guideSlugs, flagshipPdf, flagshipImage, flagshipCalc }) {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <!-- Core Hubs (7) -->',
    `  <url><loc>${CANONICAL_ORIGIN}/</loc><lastmod>${LASTMOD}</lastmod><priority>1.0</priority></url>`,
    `  <url><loc>${CANONICAL_ORIGIN}/pdf</loc><lastmod>${LASTMOD}</lastmod><priority>0.9</priority></url>`,
    `  <url><loc>${CANONICAL_ORIGIN}/image</loc><lastmod>${LASTMOD}</lastmod><priority>0.9</priority></url>`,
    `  <url><loc>${CANONICAL_ORIGIN}/audio</loc><lastmod>${LASTMOD}</lastmod><priority>0.9</priority></url>`,
    `  <url><loc>${CANONICAL_ORIGIN}/video</loc><lastmod>${LASTMOD}</lastmod><priority>0.9</priority></url>`,
    `  <url><loc>${CANONICAL_ORIGIN}/media</loc><lastmod>${LASTMOD}</lastmod><priority>0.85</priority></url>`,
    `  <url><loc>${CANONICAL_ORIGIN}/calc</loc><lastmod>${LASTMOD}</lastmod><priority>0.9</priority></url>`,
    '',
    `  <!-- Technical Guides Index + ${guideSlugs.length} Articles (${1 + guideSlugs.length}) -->`,
    `  <url><loc>${CANONICAL_ORIGIN}/guides</loc><lastmod>${LASTMOD}</lastmod><priority>0.9</priority></url>`,
    ...guideSlugs.map(
      (slug) => `  <url><loc>${CANONICAL_ORIGIN}/guides/${slug}</loc><lastmod>${LASTMOD}</lastmod><priority>0.85</priority></url>`
    ),
    '',
    '  <!-- Legal & Trust Pages (6) -->',
    `  <url><loc>${CANONICAL_ORIGIN}/about</loc><lastmod>${LASTMOD}</lastmod><priority>0.7</priority></url>`,
    `  <url><loc>${CANONICAL_ORIGIN}/contact</loc><lastmod>${LASTMOD}</lastmod><priority>0.6</priority></url>`,
    `  <url><loc>${CANONICAL_ORIGIN}/privacy-policy</loc><lastmod>${LASTMOD}</lastmod><priority>0.5</priority></url>`,
    `  <url><loc>${CANONICAL_ORIGIN}/terms</loc><lastmod>${LASTMOD}</lastmod><priority>0.5</priority></url>`,
    `  <url><loc>${CANONICAL_ORIGIN}/security</loc><lastmod>${LASTMOD}</lastmod><priority>0.5</priority></url>`,
    `  <url><loc>${CANONICAL_ORIGIN}/disclaimer</loc><lastmod>${LASTMOD}</lastmod><priority>0.5</priority></url>`,
    '',
    `  <!-- Flagship PDF & Office Tools (${flagshipPdf.length}) -->`,
    ...flagshipPdf.map(
      (slug) => `  <url><loc>${CANONICAL_ORIGIN}/pdf/${slug}</loc><lastmod>${LASTMOD}</lastmod><priority>0.8</priority></url>`
    ),
    '',
    `  <!-- Flagship Image Studio Tools (${flagshipImage.length}) -->`,
    ...flagshipImage.map(
      (slug) => `  <url><loc>${CANONICAL_ORIGIN}/image/${slug}</loc><lastmod>${LASTMOD}</lastmod><priority>0.8</priority></url>`
    ),
    '',
    `  <!-- Flagship Calculator Studio Tools (${flagshipCalc.length}) -->`,
    ...flagshipCalc.map(
      (slug) => `  <url><loc>${CANONICAL_ORIGIN}/calc/${slug}</loc><lastmod>${LASTMOD}</lastmod><priority>0.8</priority></url>`
    ),
    '</urlset>',
    '',
  ];
  return lines.join('\n');
}

async function main() {
  console.log('Loading client/src modules via esbuild...');

  const guidesMod = await loadTsModule('client/src/components/editorial/guidesData.ts');
  const studioGuideMod = await loadTsModule('client/src/components/editorial/StudioEditorialGuide.tsx');
  const legalMod = await loadTsModule('client/src/components/editorial/LegalPages.tsx');
  const editorialHomeMod = await loadTsModule('client/src/components/home/EditorialContent.tsx');
  const pdfTypesMod = await loadTsModule('client/src/components/pdf/types.ts');
  const imageTypesMod = await loadTsModule('client/src/components/image/types.ts');
  const calcTypesMod = await loadTsModule('client/src/components/calculator/types.ts');

  const GUIDE_ARTICLES = guidesMod.GUIDE_ARTICLES || [];
  const StudioEditorialGuide = studioGuideMod.StudioEditorialGuide;
  const ToolEditorialCard = studioGuideMod.ToolEditorialCard;
  const LegalPages = legalMod.LegalPages;
  const EditorialContent = editorialHomeMod.EditorialContent;

  const FLAGSHIP_PDF_TOOLS = Array.isArray(studioGuideMod.FLAGSHIP_PDF_TOOLS)
    ? studioGuideMod.FLAGSHIP_PDF_TOOLS
    : FALLBACK_FLAGSHIP_PDF;
  const FLAGSHIP_IMAGE_TOOLS = Array.isArray(studioGuideMod.FLAGSHIP_IMAGE_TOOLS)
    ? studioGuideMod.FLAGSHIP_IMAGE_TOOLS
    : FALLBACK_FLAGSHIP_IMAGE;
  const FLAGSHIP_CALC_TOOLS = Array.isArray(studioGuideMod.FLAGSHIP_CALC_TOOLS)
    ? studioGuideMod.FLAGSHIP_CALC_TOOLS
    : FALLBACK_FLAGSHIP_CALC;

  const pdfToolMap = Object.fromEntries((pdfTypesMod.PDF_TOOLS || []).map((t) => [t.key || t.id, t]));
  const imageToolMap = Object.fromEntries((imageTypesMod.IMAGE_TOOLS || []).map((t) => [t.key, t]));
  const calcToolMap = Object.fromEntries((calcTypesMod.ALL_CALCULATORS || []).map((t) => [t.key, t]));

  const toolMaps = { pdf: pdfToolMap, image: imageToolMap, calc: calcToolMap };
  const flagshipByStudio = {
    pdf: FLAGSHIP_PDF_TOOLS,
    image: FLAGSHIP_IMAGE_TOOLS,
    calc: FLAGSHIP_CALC_TOOLS,
  };
  const flagshipHrefSet = new Set([
    ...FLAGSHIP_PDF_TOOLS.map((s) => `/pdf/${s}`),
    ...FLAGSHIP_IMAGE_TOOLS.map((s) => `/image/${s}`),
    ...FLAGSHIP_CALC_TOOLS.map((s) => `/calc/${s}`),
  ]);

  // 1. Guides SSR (all 14 articles)
  const GUIDE_ARTICLES_SSR = {};
  for (const g of GUIDE_ARTICLES) {
    GUIDE_ARTICLES_SSR[g.slug] = {
      slug: g.slug,
      title: g.title,
      seoTitle: GUIDE_SEO_TITLES[g.slug] || `${g.title.slice(0, 40).trim()} | rajvarshith.com`,
      seoDescription: clampMetaDescription(g.summary, 155),
      category: g.category,
      readTime: g.readTime,
      publishedAt: g.publishedAt || '2026-11-15',
      updatedAt: g.updatedAt || LASTMOD,
      updatedDate: g.updatedDate,
      summary: g.summary,
      relatedStudio: g.relatedStudio,
      relatedStudioLabel: g.relatedStudioLabel,
      mainHtml: renderGuideArticleHtml(g, { flagshipHrefSet, toolMaps }),
    };
  }

  const GUIDES_INDEX_SSR = {
    title: 'Technical Guides & Documentation | rajvarshith.com',
    h1: 'Technical Guides, Tutorials & Engineering Documentation',
    description: `${GUIDE_ARTICLES.length} original engineering guides covering PDF internals, biometric passport photos, audio mastering, 9:16 video, financial math, and browser privacy.`,
    mainHtml: renderGuidesIndexHtml(GUIDE_ARTICLES),
  };

  // 2. Homepage SSR (EditorialContent rendered via ReactDOMServer + studio cards + 24 flagship tools + featured guides + 6 legal links)
  const rawEditorialHome = ReactDOMServer.renderToStaticMarkup(
    React.createElement(EditorialContent, { onOpenGuide: () => {} })
  );
  const cleanEditorialHome = sanitizeReactHtml(rawEditorialHome, { extractArticle: false, stripForms: true });
  const HOME_SSR = {
    mainHtml: renderHomeMainHtml(cleanEditorialHome, GUIDE_ARTICLES, {
      flagshipPdf: FLAGSHIP_PDF_TOOLS,
      flagshipImage: FLAGSHIP_IMAGE_TOOLS,
      flagshipCalc: FLAGSHIP_CALC_TOOLS,
      toolMaps,
    }),
  };

  // 3. Legal & Trust Pages SSR (6 routes — all allowAds: false)
  const LEGAL_META = {
    about: {
      title: 'About Us | rajvarshith.com',
      h1: 'About rajvarshith.com: Independent Privacy-First Web Engineering',
      description:
        'Meet engineer Raj Varshith Reddy Malgireddy and learn about our hybrid browser-local architecture, editorial standards, and formula verification.',
      allowAds: false,
    },
    contact: {
      title: 'Contact Engineering Support | rajvarshith.com',
      h1: 'Contact Us & Engineering Support',
      description:
        'Contact rajvarshith.com for bug reports, technical feedback, accessibility questions, or privacy and publisher inquiries.',
      allowAds: false,
    },
    'privacy-policy': {
      title: 'Privacy Policy | rajvarshith.com',
      h1: 'Privacy Policy | rajvarshith.com',
      description:
        'Privacy Policy covering browser-local execution, ephemeral encrypted HTTPS processing, local storage, cookies, Google AdSense, GDPR, and CCPA.',
      allowAds: false,
    },
    terms: {
      title: 'Terms of Service | rajvarshith.com',
      h1: 'Terms of Service | rajvarshith.com',
      description:
        'Terms of Service covering acceptable use, user file ownership, authorized document handling, and educational calculator disclaimers.',
      allowAds: false,
    },
    security: {
      title: 'Security & Data Protection | rajvarshith.com',
      h1: 'Security & Data Protection Architecture',
      description:
        'How browser sandbox isolation, TLS 1.3 HTTPS transport, QPDF 256-bit AES encryption, and 30-minute auto-purging protect user files.',
      allowAds: false,
    },
    disclaimer: {
      title: 'Disclaimer — Health, Finance & Tools | rajvarshith.com',
      h1: 'Disclaimer: Health, Financial & Technical Utilities',
      description:
        'Educational disclaimers for adult BMI and health calculators, mortgage and loan estimators, and document or media utilities.',
      allowAds: false,
    },
  };

  const LEGAL_PAGES_SSR = {};
  for (const [key, meta] of Object.entries(LEGAL_META)) {
    const rawLegal = ReactDOMServer.renderToStaticMarkup(
      React.createElement(LegalPages, {
        page: key,
        onSelectPage: () => {},
        onBackHome: () => {},
      })
    );
    const cleanLegal = sanitizeReactHtml(rawLegal, { extractArticle: true, stripForms: true });
    LEGAL_PAGES_SSR[key] = {
      ...meta,
      mainHtml:
        `<article class="seo-card">${cleanLegal}` +
        `<p style="margin-top:1.25rem;padding-top:0.75rem;border-top:1px solid #e2e8f0;">` +
        `<strong>Related Trust Pages:</strong> ` +
        `<a href="/about" style="color:#f97316;">About</a> &bull; ` +
        `<a href="/contact" style="color:#f97316;">Contact</a> &bull; ` +
        `<a href="/privacy-policy" style="color:#f97316;">Privacy Policy</a> &bull; ` +
        `<a href="/terms" style="color:#f97316;">Terms</a> &bull; ` +
        `<a href="/security" style="color:#f97316;">Security</a> &bull; ` +
        `<a href="/disclaimer" style="color:#f97316;">Disclaimer</a></p>` +
        `</article>`,
    };
  }

  // 4. Studio Hubs SSR (6 hubs — all allowAds: false)
  const HUB_SPECS = {
    pdf: {
      title: 'PDF & Office Studio — 28 Online Tools | rajvarshith.com',
      h1: 'PDF & Office Workstation',
      description:
        'Merge, split, compress, OCR, sign, redact, and convert PDF, Word, Excel, and PowerPoint files locally, plus HTTPS AES-256 protection.',
      appCategory: 'BusinessApplication',
      flagshipSlugs: FLAGSHIP_PDF_TOOLS,
      toolMap: pdfToolMap,
      prefix: '/pdf',
    },
    image: {
      title: 'Image Studio — Browser Photo & Exam Tools | rajvarshith.com',
      h1: 'Image Studio & Document Preparation (22 Tools)',
      description:
        '22 browser-local image tools: target-KB compression, 300 DPI biometric passport photos, DPI resizing, EXIF stripping, cropping, and watermarks.',
      appCategory: 'MultimediaApplication',
      flagshipSlugs: FLAGSHIP_IMAGE_TOOLS,
      toolMap: imageToolMap,
      prefix: '/image',
    },
    audio: {
      title: 'Audio Studio — Trimmer & Format Converter | rajvarshith.com',
      h1: 'Audio Studio & Format Converter',
      description:
        'Trim audio waveforms, convert MP3, WAV, FLAC, AAC, and OPUS up to 320 kbps, normalize EBU R128 loudness, and merge clips over encrypted HTTPS.',
      appCategory: 'MultimediaApplication',
      flagshipSlugs: [],
      toolMap: {},
      prefix: '/audio',
    },
    video: {
      title: 'Video Studio — Trimmer & 9:16 Shorts Crop | rajvarshith.com',
      h1: 'Video Studio: Trimmer, Reframer & GIF Converter',
      description:
        'Trim video clips, reframe widescreen footage into 9:16 vertical Shorts, convert to MP4/WebM/GIF, and grab PNG frames over encrypted HTTPS.',
      appCategory: 'MultimediaApplication',
      flagshipSlugs: [],
      toolMap: {},
      prefix: '/video',
    },
    media: {
      title: 'Audio & Video Media Studio | rajvarshith.com',
      h1: 'Audio & Video Media Production Suite',
      description:
        'Unified browser audio and video suite for waveform trimming, 320 kbps conversion, frame-accurate video cutting, and 9:16 vertical Shorts.',
      appCategory: 'MultimediaApplication',
      flagshipSlugs: [],
      toolMap: {},
      prefix: '/media',
    },
    calc: {
      title: 'Calculator Studio — Finance, Health & Math | rajvarshith.com',
      h1: 'Financial, Health & Scientific Calculator Studio',
      description:
        '22 browser-local calculators for mortgages, loan EMIs, compound interest, adult BMI, TDEE calories, scientific math, percentages, and units.',
      appCategory: 'UtilitiesApplication',
      flagshipSlugs: FLAGSHIP_CALC_TOOLS,
      toolMap: calcToolMap,
      prefix: '/calc',
    },
  };

  const STUDIO_HUBS_SSR = {};
  for (const [studioKey, spec] of Object.entries(HUB_SPECS)) {
    const rawHub = ReactDOMServer.renderToStaticMarkup(
      React.createElement(StudioEditorialGuide, {
        studio: studioKey,
        onOpenGuide: () => {},
      })
    );
    const cleanHub = sanitizeReactHtml(rawHub, { extractArticle: false, stripForms: true });

    let toolDirectoryHtml = '';
    if (spec.flagshipSlugs.length > 0) {
      const links = spec.flagshipSlugs
        .map((slug) => {
          const meta = spec.toolMap[slug];
          const label = meta?.title || meta?.name || slug;
          const desc = meta?.shortDesc || meta?.description || '';
          return `<li><a href="${spec.prefix}/${slug}" style="color:#f97316;font-weight:700;">${escapeHtml(label)}</a>${desc ? `: ${escapeHtml(desc)}` : ''}</li>`;
        })
        .join('');
      toolDirectoryHtml =
        `<section class="seo-card"><h2>Featured Flagship Tools</h2>` +
        `<ul style="padding-left:1.25rem;">${links}</ul></section>`;
    } else if (studioKey === 'media') {
      toolDirectoryHtml =
        `<section class="seo-card"><h2>Audio &amp; Video Workstations</h2>` +
        `<ul style="padding-left:1.25rem;">` +
        `<li><a href="/audio" style="color:#f97316;font-weight:700;">Audio Studio</a>: Zoomable waveform trimmer, 320 kbps MP3/WAV/FLAC converter, EBU R128 loudness normalization, multi-track crossfade merger, and video soundtrack extractor.</li>` +
        `<li><a href="/video" style="color:#f97316;font-weight:700;">Video Studio</a>: Frame-accurate MP4/MOV/WebM trimmer, 9:16 vertical Shorts reframer (Crop-to-Fill, Gaussian Blur backdrop, Letterbox), palette-dithered GIF exporter, and PNG frame capture.</li>` +
        `</ul>` +
        `<p>Related guides: <a href="/guides/audio-bitrates-and-waveform-editing" style="color:#f97316;">Audio Bitrates &amp; Waveform Editing</a> &bull; <a href="/guides/vertical-video-9-16-shorts-guide" style="color:#f97316;">9:16 Vertical Shorts Reframing</a></p>` +
        `</section>`;
    }

    const relatedGuides = GUIDE_ARTICLES.filter(
      (g) => g.relatedStudio === studioKey || (studioKey === 'media' && (g.relatedStudio === 'audio' || g.relatedStudio === 'video'))
    );
    const relatedGuidesHtml =
      relatedGuides.length > 0
        ? `<section class="seo-card"><h2>In-Depth Technical Guides</h2><ul style="padding-left:1.25rem;">${relatedGuides
            .map(
              (g) =>
                `<li><a href="/guides/${escapeHtml(g.slug)}" style="color:#f97316;font-weight:600;">${escapeHtml(g.title)}</a> &mdash; ${escapeHtml(g.summary)}</li>`
            )
            .join('')}</ul></section>`
        : '';

    STUDIO_HUBS_SSR[studioKey] = {
      title: spec.title,
      h1: spec.h1,
      description: spec.description,
      appCategory: spec.appCategory,
      mainHtml: `<article class="seo-card">${cleanHub}</article>${toolDirectoryHtml}${relatedGuidesHtml}`,
    };
  }

  // 5. Flagship Bespoke Tools SSR (24 tools: 9 PDF + 7 Image + 8 Calc)
  function renderFlagshipTool(studio, slug, metaObj) {
    const toolName =
      slug === 'unit-converter'
        ? 'Unit Converter'
        : metaObj?.title || metaObj?.name || slug;
    const toolDesc = metaObj?.shortDesc || metaObj?.description || '';

    let rawCard = '';
    if (ToolEditorialCard) {
      rawCard = ReactDOMServer.renderToStaticMarkup(
        React.createElement(ToolEditorialCard, {
          studio,
          toolId: slug,
          toolName,
          toolDescription: toolDesc,
          onNavigateGuides: () => {},
          onOpenGuide: () => {},
        })
      );
    }
    const cleanCard = sanitizeReactHtml(rawCard, { extractArticle: false, stripForms: true });

    const override = FLAGSHIP_SEO_META[`${studio}:${slug}`];
    let title = override?.title || `${toolName} | rajvarshith.com`;
    let h1 = override?.h1 || toolName;
    let appCategory;
    if (studio === 'pdf') {
      appCategory = 'BusinessApplication';
    } else if (studio === 'image') {
      appCategory = 'MultimediaApplication';
    } else {
      appCategory = ['mortgage', 'loan', 'compound-interest'].includes(slug)
        ? 'FinanceApplication'
        : ['bmi', 'calorie'].includes(slug)
          ? 'HealthApplication'
          : 'UtilitiesApplication';
    }

    const description = clampMetaDescription(
      override?.description ||
        toolDesc ||
        `Use ${toolName} on rajvarshith.com with transparent privacy-first execution and instant results.`,
      155
    );

    const studioFlagships = flagshipByStudio[studio] || [];
    const curIdx = studioFlagships.indexOf(slug);
    const orderedSiblings = [];
    for (let offset = 1; offset < studioFlagships.length && orderedSiblings.length < 5; offset++) {
      orderedSiblings.push(studioFlagships[(curIdx + offset) % studioFlagships.length]);
    }
    const existingHrefs = new Set(
      [...cleanCard.matchAll(/href=["']([^"']+)["']/gi)].map((m) => m[1])
    );
    const missingSiblingSlugs = orderedSiblings.filter((s) => !existingHrefs.has(`/${studio}/${s}`));
    const siblingLinksHtml =
      missingSiblingSlugs.length > 0
        ? `<section style="margin-top:1.25rem;padding-top:0.75rem;border-top:1px solid #e2e8f0;">` +
          `<h2>Related ${studio === 'pdf' ? 'PDF &amp; Office' : studio === 'image' ? 'Image Studio' : 'Calculator'} Tools</h2>` +
          `<ul style="padding-left:1.25rem;">${missingSiblingSlugs
            .map((s) => {
              const href = `/${studio}/${s}`;
              return `<li><a href="${escapeHtml(href)}" style="color:#f97316;font-weight:600;">${escapeHtml(getToolLabel(toolMaps, href))}</a></li>`;
            })
            .join('')}</ul></section>`
        : '';

    const matchingGuides = GUIDE_ARTICLES.filter((g) => {
      const guideToolHrefs =
        Array.isArray(g.relatedTools) && g.relatedTools.length > 0
          ? g.relatedTools.map((t) => t.href)
          : GUIDE_FLAGSHIP_TOOLS[g.slug] || [];
      return guideToolHrefs.includes(`/${studio}/${slug}`) || g.relatedStudio === studio;
    })
      .filter((g) => !existingHrefs.has(`/guides/${g.slug}`))
      .slice(0, 3);
    const guideCrossLinksHtml =
      matchingGuides.length > 0
        ? `<section style="margin-top:1rem;padding-top:0.75rem;border-top:1px solid #e2e8f0;">` +
          `<h2>Related Technical Guides</h2>` +
          `<ul style="padding-left:1.25rem;">${matchingGuides
            .map(
              (g) =>
                `<li><a href="/guides/${escapeHtml(g.slug)}" style="color:#f97316;font-weight:600;">${escapeHtml(g.title)}</a></li>`
            )
            .join('')}</ul></section>`
        : '';

    return {
      name: toolName,
      title,
      h1,
      description,
      appCategory,
      mainHtml:
        `<article class="seo-card">${cleanCard}${siblingLinksHtml}${guideCrossLinksHtml}` +
        `<p style="margin-top:1rem;padding-top:0.75rem;border-top:1px solid #e2e8f0;">` +
        `<a href="/${studio}" style="color:#f97316;font-weight:700;">Back to ${studio === 'pdf' ? 'PDF &amp; Office Studio' : studio === 'image' ? 'Image Studio' : 'Calculator Studio'}</a> &bull; ` +
        `<a href="/guides" style="color:#f97316;">All Technical Guides</a> &bull; ` +
        `<a href="/disclaimer" style="color:#f97316;">Disclaimer</a></p>` +
        `</article>`,
    };
  }

  const FLAGSHIP_TOOLS_SSR = { pdf: {}, image: {}, calc: {} };
  for (const slug of FLAGSHIP_PDF_TOOLS) {
    FLAGSHIP_TOOLS_SSR.pdf[slug] = renderFlagshipTool('pdf', slug, pdfToolMap[slug]);
  }
  for (const slug of FLAGSHIP_IMAGE_TOOLS) {
    FLAGSHIP_TOOLS_SSR.image[slug] = renderFlagshipTool('image', slug, imageToolMap[slug]);
  }
  for (const slug of FLAGSHIP_CALC_TOOLS) {
    FLAGSHIP_TOOLS_SSR.calc[slug] = renderFlagshipTool('calc', slug, calcToolMap[slug]);
  }

  // 6. Secondary Tool Metadata (for clean titles/descriptions on non-indexable secondary tools)
  const flagshipPdfSet = new Set(FLAGSHIP_PDF_TOOLS);
  const flagshipImageSet = new Set(FLAGSHIP_IMAGE_TOOLS);
  const flagshipCalcSet = new Set(FLAGSHIP_CALC_TOOLS);

  const SECONDARY_TOOL_META = { pdf: {}, image: {}, calc: {} };
  for (const [slug, meta] of Object.entries(pdfToolMap)) {
    if (slug !== 'home' && !RETIRED_PDF_SLUGS.has(slug) && !flagshipPdfSet.has(slug)) {
      SECONDARY_TOOL_META.pdf[slug] = {
        name: meta.title || meta.name || slug,
        description: clampMetaDescription(meta.shortDesc || meta.description || '', 155),
      };
    }
  }
  for (const [slug, meta] of Object.entries(imageToolMap)) {
    if (!flagshipImageSet.has(slug)) {
      SECONDARY_TOOL_META.image[slug] = {
        name: meta.title || meta.name || slug,
        description: clampMetaDescription(meta.shortDesc || meta.description || '', 155),
      };
    }
  }
  for (const [slug, meta] of Object.entries(calcToolMap)) {
    if (slug !== 'home' && !flagshipCalcSet.has(slug)) {
      SECONDARY_TOOL_META.calc[slug] = {
        name: meta.name || meta.title || slug,
        description: clampMetaDescription(meta.shortDesc || meta.description || '', 155),
      };
    }
  }

  const CONTENT_META = {
    generatedDate: LASTMOD,
    lastmod: LASTMOD,
    guideCount: GUIDE_ARTICLES.length,
    flagshipToolCount:
      FLAGSHIP_PDF_TOOLS.length + FLAGSHIP_IMAGE_TOOLS.length + FLAGSHIP_CALC_TOOLS.length,
  };

  // 7. Policy-trigger & raw backtick audit across ALL generated content
  const generatedPayload = {
    CONTENT_META,
    HOME_SSR,
    GUIDE_ARTICLES_SSR,
    GUIDES_INDEX_SSR,
    LEGAL_PAGES_SSR,
    STUDIO_HUBS_SSR,
    FLAGSHIP_TOOLS_SSR,
    SECONDARY_TOOL_META,
  };

  const payloadJson = JSON.stringify(generatedPayload);
  const policyMatches = [...payloadJson.matchAll(POLICY_TRIGGER_RE)];
  const policyHits = policyMatches.map((m) => m[0]);
  if (policyHits.length > 0) {
    console.error('ERROR: POLICY TRIGGER WORDS DETECTED in synced content:', [...new Set(policyHits)]);
    for (const m of policyMatches.slice(0, 10)) {
      const idx = m.index ?? 0;
      const snippet = payloadJson.slice(Math.max(0, idx - 45), idx + m[0].length + 45);
      console.error(`  -> "${m[0]}" in ...${snippet}...`);
    }
    process.exitCode = 1;
  }
  if (payloadJson.includes('`')) {
    console.error('ERROR: Raw Markdown backtick character detected in synced SSR content!');
    process.exitCode = 1;
  }

  // 7b. SEO title (<= 60 chars) & meta description (<= 155 chars) budget audit across all 52 indexable pages
  const indexableSeoRecords = [
    {
      url: '/',
      title: 'rajvarshith.com | PDF, Image, Media & Calculator Studio',
      description:
        'Browser-local PDF, image, and calculator tools paired with ephemeral HTTPS audio/video utilities and technical engineering guides.',
    },
    ...['pdf', 'image', 'audio', 'video', 'media', 'calc'].map((k) => ({
      url: `/${k}`,
      title: STUDIO_HUBS_SSR[k].title,
      description: STUDIO_HUBS_SSR[k].description,
    })),
    {
      url: '/guides',
      title: GUIDES_INDEX_SSR.title,
      description: GUIDES_INDEX_SSR.description,
    },
    ...GUIDE_ARTICLES.map((g) => ({
      url: `/guides/${g.slug}`,
      title: GUIDE_ARTICLES_SSR[g.slug].seoTitle,
      description: GUIDE_ARTICLES_SSR[g.slug].seoDescription,
    })),
    ...['about', 'contact', 'privacy-policy', 'terms', 'security', 'disclaimer'].map((k) => ({
      url: `/${k}`,
      title: LEGAL_PAGES_SSR[k].title,
      description: LEGAL_PAGES_SSR[k].description,
    })),
    ...FLAGSHIP_PDF_TOOLS.map((s) => ({
      url: `/pdf/${s}`,
      title: FLAGSHIP_TOOLS_SSR.pdf[s].title,
      description: FLAGSHIP_TOOLS_SSR.pdf[s].description,
    })),
    ...FLAGSHIP_IMAGE_TOOLS.map((s) => ({
      url: `/image/${s}`,
      title: FLAGSHIP_TOOLS_SSR.image[s].title,
      description: FLAGSHIP_TOOLS_SSR.image[s].description,
    })),
    ...FLAGSHIP_CALC_TOOLS.map((s) => ({
      url: `/calc/${s}`,
      title: FLAGSHIP_TOOLS_SSR.calc[s].title,
      description: FLAGSHIP_TOOLS_SSR.calc[s].description,
    })),
  ];

  const longTitles = indexableSeoRecords.filter((r) => r.title.length > 60);
  const longDescs = indexableSeoRecords.filter((r) => r.description.length > 155);
  if (longTitles.length > 0) {
    console.error('ERROR: Indexable <title> exceeds 60 chars:');
    for (const r of longTitles) console.error(`  - ${r.url} (${r.title.length} chars): ${r.title}`);
    process.exitCode = 1;
  }
  if (longDescs.length > 0) {
    console.error('ERROR: Indexable <meta description> exceeds 155 chars:');
    for (const r of longDescs) console.error(`  - ${r.url} (${r.description.length} chars): ${r.description}`);
    process.exitCode = 1;
  }
  console.log(
    `SEO metadata budget (${indexableSeoRecords.length} indexable routes): maxTitle=${Math.max(...indexableSeoRecords.map((r) => r.title.length))} chars (<=60), maxDesc=${Math.max(...indexableSeoRecords.map((r) => r.description.length))} chars (<=155)`
  );

  // 8. Write worker-content.generated.js
  const outJs =
    `// AUTO-GENERATED by scripts/sync-worker-content.mjs (${CONTENT_META.lastmod})\n` +
    `// Do not edit manually. Run: npm run sync:seo\n\n` +
    `export const CONTENT_META = ${JSON.stringify(CONTENT_META, null, 2)};\n\n` +
    `export const HOME_SSR = ${JSON.stringify(HOME_SSR)};\n\n` +
    `export const GUIDES_INDEX_SSR = ${JSON.stringify(GUIDES_INDEX_SSR)};\n\n` +
    `export const GUIDE_ARTICLES_SSR = ${JSON.stringify(GUIDE_ARTICLES_SSR)};\n\n` +
    `export const LEGAL_PAGES_SSR = ${JSON.stringify(LEGAL_PAGES_SSR)};\n\n` +
    `export const STUDIO_HUBS_SSR = ${JSON.stringify(STUDIO_HUBS_SSR)};\n\n` +
    `export const FLAGSHIP_TOOLS_SSR = ${JSON.stringify(FLAGSHIP_TOOLS_SSR)};\n\n` +
    `export const SECONDARY_TOOL_META = ${JSON.stringify(SECONDARY_TOOL_META)};\n`;

  const generatedPath = path.resolve(ROOT, 'worker-content.generated.js');
  fs.writeFileSync(generatedPath, outJs, 'utf8');

  // 9. Write pruned flagship client/public/sitemap.xml (52 URLs)
  const guideSlugs = GUIDE_ARTICLES.map((g) => g.slug);
  const sitemapXml = buildSitemapXml({
    guideSlugs,
    flagshipPdf: FLAGSHIP_PDF_TOOLS,
    flagshipImage: FLAGSHIP_IMAGE_TOOLS,
    flagshipCalc: FLAGSHIP_CALC_TOOLS,
  });
  const sitemapPath = path.resolve(ROOT, 'client/public/sitemap.xml');
  fs.writeFileSync(sitemapPath, sitemapXml, 'utf8');

  // 10. Print word-count audit for every single URL in sitemap.xml
  const urlStats = [];
  urlStats.push({ url: '/', words: stripTagsToWords(HOME_SSR.mainHtml) });
  for (const k of ['pdf', 'image', 'audio', 'video', 'media', 'calc']) {
    urlStats.push({ url: `/${k}`, words: stripTagsToWords(STUDIO_HUBS_SSR[k].mainHtml) });
  }
  urlStats.push({ url: '/guides', words: stripTagsToWords(GUIDES_INDEX_SSR.mainHtml) });
  for (const slug of guideSlugs) {
    urlStats.push({ url: `/guides/${slug}`, words: stripTagsToWords(GUIDE_ARTICLES_SSR[slug].mainHtml) });
  }
  for (const k of ['about', 'contact', 'privacy-policy', 'terms', 'security', 'disclaimer']) {
    urlStats.push({ url: `/${k}`, words: stripTagsToWords(LEGAL_PAGES_SSR[k].mainHtml) });
  }
  for (const slug of FLAGSHIP_PDF_TOOLS) {
    urlStats.push({ url: `/pdf/${slug}`, words: stripTagsToWords(FLAGSHIP_TOOLS_SSR.pdf[slug].mainHtml) });
  }
  for (const slug of FLAGSHIP_IMAGE_TOOLS) {
    urlStats.push({ url: `/image/${slug}`, words: stripTagsToWords(FLAGSHIP_TOOLS_SSR.image[slug].mainHtml) });
  }
  for (const slug of FLAGSHIP_CALC_TOOLS) {
    urlStats.push({ url: `/calc/${slug}`, words: stripTagsToWords(FLAGSHIP_TOOLS_SSR.calc[slug].mainHtml) });
  }

  const sorted = [...urlStats].sort((a, b) => a.words - b.words);
  const minItem = sorted[0];
  const medianItem = sorted[Math.floor(sorted.length / 2)];
  const maxItem = sorted[sorted.length - 1];
  const under350 = sorted.filter((s) => s.words < 350);

  console.log(`\nGenerated worker-content.generated.js (${(Buffer.byteLength(outJs) / 1024).toFixed(1)} KB)`);
  console.log(`Generated client/public/sitemap.xml (${urlStats.length} URLs)`);
  console.log(
    `SSR <main> word counts: min=${minItem.words} (${minItem.url}), median=${medianItem.words} (${medianItem.url}), max=${maxItem.words} (${maxItem.url})`
  );
  console.log(`Policy trigger hits: ${policyHits.length}`);

  // 11. Internal link graph & zero-noindex-href audit across all 52 SSR pages
  const noindexHrefSet = new Set([
    '/pdf/unlock',
    '/pdf/compress-image',
    '/pdf/resize-image',
    '/pdf/convert-image',
    '/pdf/watermark-image',
    ...Object.keys(SECONDARY_TOOL_META.pdf).map((s) => `/pdf/${s}`),
    ...Object.keys(SECONDARY_TOOL_META.image).map((s) => `/image/${s}`),
    ...Object.keys(SECONDARY_TOOL_META.calc).map((s) => `/calc/${s}`),
    '/audio/convert',
    '/audio/video',
    '/audio/effects',
    '/audio/merge',
    '/audio/tags',
  ]);
  const allSsrPages = [
    ['/', HOME_SSR.mainHtml],
    ...['pdf', 'image', 'audio', 'video', 'media', 'calc'].map((k) => [`/${k}`, STUDIO_HUBS_SSR[k].mainHtml]),
    ['/guides', GUIDES_INDEX_SSR.mainHtml],
    ...guideSlugs.map((slug) => [`/guides/${slug}`, GUIDE_ARTICLES_SSR[slug].mainHtml]),
    ...['about', 'contact', 'privacy-policy', 'terms', 'security', 'disclaimer'].map((k) => [
      `/${k}`,
      LEGAL_PAGES_SSR[k].mainHtml,
    ]),
    ...FLAGSHIP_PDF_TOOLS.map((s) => [`/pdf/${s}`, FLAGSHIP_TOOLS_SSR.pdf[s].mainHtml]),
    ...FLAGSHIP_IMAGE_TOOLS.map((s) => [`/image/${s}`, FLAGSHIP_TOOLS_SSR.image[s].mainHtml]),
    ...FLAGSHIP_CALC_TOOLS.map((s) => [`/calc/${s}`, FLAGSHIP_TOOLS_SSR.calc[s].mainHtml]),
  ];

  const flagshipInlinks = Object.fromEntries([...flagshipHrefSet].map((h) => [h, 0]));
  const noindexLeaks = [];
  for (const [src, html] of allSsrPages) {
    const hrefs = new Set([...String(html || '').matchAll(/href=["']([^"']+)["']/gi)].map((m) => m[1]));
    for (const h of hrefs) {
      if (noindexHrefSet.has(h)) {
        noindexLeaks.push(`${src} -> ${h}`);
      }
      if (h !== src && Object.prototype.hasOwnProperty.call(flagshipInlinks, h)) {
        flagshipInlinks[h] += 1;
      }
    }
  }
  const minInlinks = Math.min(...Object.values(flagshipInlinks));
  const maxInlinks = Math.max(...Object.values(flagshipInlinks));
  console.log(`Flagship tool SSR inbound links: min=${minInlinks}, max=${maxInlinks} (target >= 3)`);
  if (minInlinks < 3) {
    const low = Object.entries(flagshipInlinks).filter(([, c]) => c < 3);
    console.error('ERROR: Flagship tool(s) with < 3 SSR inbound links:', low);
    process.exitCode = 1;
  }
  if (noindexLeaks.length > 0) {
    console.error('ERROR: noindex URL(s) leaked in SSR hrefs:', noindexLeaks);
    process.exitCode = 1;
  } else {
    console.log(`ZERO noindex URLs found in any SSR <a href> across all ${allSsrPages.length} sitemap pages!`);
  }

  if (under350.length > 0) {
    console.error(`ERROR: ${under350.length} sitemap URL(s) under 350 <main> words:`);
    for (const u of under350) {
      console.error(`  - ${u.url}: ${u.words} words`);
    }
    process.exitCode = 1;
  } else {
    console.log('ALL sitemap URLs exceed 350 raw <main> words!');
  }

  // 12. Pairwise cosine & 5-gram similarity audit across guides and / vs /guides
  const toTokens = (html) =>
    String(html || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z#0-9]+;/gi, ' ')
      .toLowerCase()
      .match(/[a-z0-9]+/g) || [];
  const cosineSim = (toksA, toksB) => {
    const tfA = new Map();
    const tfB = new Map();
    for (const t of toksA) tfA.set(t, (tfA.get(t) || 0) + 1);
    for (const t of toksB) tfB.set(t, (tfB.get(t) || 0) + 1);
    let dot = 0;
    let magA = 0;
    let magB = 0;
    for (const [, v] of tfA) magA += v * v;
    for (const [, v] of tfB) magB += v * v;
    for (const [k, v] of tfA) if (tfB.has(k)) dot += v * tfB.get(k);
    return magA && magB ? dot / (Math.sqrt(magA) * Math.sqrt(magB)) : 0;
  };
  const fiveGramOverlap = (toksA, toksB) => {
    const gA = new Set();
    const gB = new Set();
    for (let i = 0; i <= toksA.length - 5; i++) gA.add(toksA.slice(i, i + 5).join(' '));
    for (let i = 0; i <= toksB.length - 5; i++) gB.add(toksB.slice(i, i + 5).join(' '));
    const denom = Math.min(gA.size, gB.size);
    if (!denom) return 0;
    let shared = 0;
    for (const g of gA) if (gB.has(g)) shared++;
    return shared / denom;
  };

  let maxGuideCos = 0;
  let maxGuidePair = '';
  for (let i = 0; i < guideSlugs.length; i++) {
    for (let j = i + 1; j < guideSlugs.length; j++) {
      const a = guideSlugs[i];
      const b = guideSlugs[j];
      const cos = cosineSim(toTokens(GUIDE_ARTICLES_SSR[a].mainHtml), toTokens(GUIDE_ARTICLES_SSR[b].mainHtml));
      if (cos > maxGuideCos) {
        maxGuideCos = cos;
        maxGuidePair = `${a} <-> ${b}`;
      }
    }
  }
  const homeToks = toTokens(HOME_SSR.mainHtml);
  const guidesIdxToks = toTokens(GUIDES_INDEX_SSR.mainHtml);
  const homeGuidesCos = cosineSim(homeToks, guidesIdxToks);
  const homeGuides5g = fiveGramOverlap(homeToks, guidesIdxToks);
  console.log(`Max guide pairwise cosine: ${maxGuideCos.toFixed(3)} (${maxGuidePair})`);
  console.log(`Home (/) vs Guides Index (/guides): cosine=${homeGuidesCos.toFixed(3)}, 5-gram=${homeGuides5g.toFixed(3)}`);
}

main().catch((err) => {
  console.error('sync-worker-content failed:', err);
  process.exit(1);
});
