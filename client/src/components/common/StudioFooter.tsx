import React from 'react';
import { PdfToolKey } from '../pdf/types';
import { CalculatorKey } from '../calculator/types';
import { ImageToolKey } from '../image/types';
import { LegalPageKey, parseRouteFromLocation, isAdAllowedRoute } from '../../utils/router';

interface StudioFooterProps {
  onSelectPdfTool: (tool: PdfToolKey) => void;
  onOpenAudio: (tab?: string) => void;
  onOpenCalc?: (tool?: CalculatorKey) => void;
  onOpenImage?: (tool?: ImageToolKey) => void;
  onOpenVideo?: () => void;
  onOpenMedia?: () => void;
  onNavigateHome?: () => void;
  onOpenGuides?: (slug?: string) => void;
  onOpenLegal?: (page: LegalPageKey, hash?: string) => void;
}

const CURRENT_YEAR = new Date().getFullYear();

export const StudioFooter: React.FC<StudioFooterProps> = ({
  onSelectPdfTool,
  onOpenAudio,
  onOpenCalc,
  onOpenImage,
  onOpenVideo,
  onNavigateHome,
  onOpenGuides,
  onOpenLegal,
}) => {
  const handleSpaLink = (e: React.MouseEvent<HTMLAnchorElement>, action?: () => void) => {
    if (action && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      action();
    }
  };

  const navigateToCookieSettings = () => {
    if (typeof window === 'undefined') return;
    const currentRoute = parseRouteFromLocation();
    const targetRoute = {
      viewMode: 'legal' as const,
      pdfTool: 'home' as const,
      calcTool: 'home' as const,
      legalPage: 'privacy-policy' as const,
    };

    if (currentRoute.viewMode === 'legal' && currentRoute.legalPage === 'privacy-policy') {
      window.history.replaceState(null, '', '/privacy-policy#cookie-settings');
      document.getElementById('cookie-settings')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (!onOpenLegal || isAdAllowedRoute(currentRoute) !== isAdAllowedRoute(targetRoute)) {
      window.location.assign('/privacy-policy#cookie-settings');
      return;
    }

    onOpenLegal('privacy-policy', '#cookie-settings');
  };

  const handleOpenCookieSettings = () => {
    if (typeof window === 'undefined') return;
    const win = window as Window & {
      googlefc?: { callbackQueue?: Array<() => void>; showRevocationMessage?: () => void };
    };
    if (win.googlefc && typeof win.googlefc.showRevocationMessage === 'function') {
      win.googlefc.showRevocationMessage();
      return;
    }
    if (win.googlefc && Array.isArray(win.googlefc.callbackQueue)) {
      let opened = false;
      win.googlefc.callbackQueue.push(() => {
        if (typeof win.googlefc?.showRevocationMessage === 'function') {
          opened = true;
          win.googlefc.showRevocationMessage();
        }
      });
      window.setTimeout(() => {
        if (!opened) navigateToCookieSettings();
      }, 150);
      return;
    }
    navigateToCookieSettings();
  };

  return (
    <footer className="bg-slate-900 text-slate-400 text-xs py-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-10">
          {/* Column 1: PDF Tools */}
          <div>
            <h4 className="text-white font-bold text-xs mb-4 uppercase tracking-wider">
              PDF Utilities (33 Tools)
            </h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="/pdf/merge"
                  onClick={(e) => handleSpaLink(e, () => onSelectPdfTool('merge'))}
                  className="hover:text-white transition-colors"
                >
                  Merge PDF
                </a>
              </li>
              <li>
                <a
                  href="/pdf/split"
                  onClick={(e) => handleSpaLink(e, () => onSelectPdfTool('split'))}
                  className="hover:text-white transition-colors"
                >
                  Split PDF
                </a>
              </li>
              <li>
                <a
                  href="/pdf/compress"
                  onClick={(e) => handleSpaLink(e, () => onSelectPdfTool('compress'))}
                  className="hover:text-white transition-colors"
                >
                  Compress PDF
                </a>
              </li>
              <li>
                <a
                  href="/pdf/pdf-to-word"
                  onClick={(e) => handleSpaLink(e, () => onSelectPdfTool('pdf-to-word'))}
                  className="hover:text-white transition-colors"
                >
                  PDF to Word (OCR)
                </a>
              </li>
              <li>
                <a
                  href="/pdf/pdf-to-jpg"
                  onClick={(e) => handleSpaLink(e, () => onSelectPdfTool('pdf-to-jpg'))}
                  className="hover:text-white transition-colors"
                >
                  PDF to JPG
                </a>
              </li>
              <li>
                <a
                  href="/pdf/jpg-to-pdf"
                  onClick={(e) => handleSpaLink(e, () => onSelectPdfTool('jpg-to-pdf'))}
                  className="hover:text-white transition-colors"
                >
                  JPG to PDF
                </a>
              </li>
              <li>
                <a
                  href="/pdf/protect"
                  onClick={(e) => handleSpaLink(e, () => onSelectPdfTool('protect'))}
                  className="hover:text-white transition-colors"
                >
                  Protect PDF (AES-256)
                </a>
              </li>
              <li>
                <a
                  href="/pdf/redact"
                  onClick={(e) => handleSpaLink(e, () => onSelectPdfTool('redact'))}
                  className="hover:text-white transition-colors"
                >
                  Redact PDF
                </a>
              </li>
              <li>
                <a
                  href="/pdf/sign"
                  onClick={(e) => handleSpaLink(e, () => onSelectPdfTool('sign'))}
                  className="hover:text-white transition-colors"
                >
                  Sign PDF
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: Image Studio */}
          <div>
            <h4 className="text-white font-bold text-xs mb-4 uppercase tracking-wider">
              Image Studio (22 Tools)
            </h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="/image/compress-kb"
                  onClick={(e) => handleSpaLink(e, () => onOpenImage?.('compress-kb'))}
                  className="hover:text-white transition-colors"
                >
                  Exact KB Compression
                </a>
              </li>
              <li>
                <a
                  href="/image/resize-dimensions"
                  onClick={(e) => handleSpaLink(e, () => onOpenImage?.('resize-dimensions'))}
                  className="hover:text-white transition-colors"
                >
                  Resize Image (px / mm / cm)
                </a>
              </li>
              <li>
                <a
                  href="/image/passport-photo"
                  onClick={(e) => handleSpaLink(e, () => onOpenImage?.('passport-photo'))}
                  className="hover:text-white transition-colors"
                >
                  Passport Photo &amp; 4x6 Sheets
                </a>
              </li>
              <li>
                <a
                  href="/image/format-convert"
                  onClick={(e) => handleSpaLink(e, () => onOpenImage?.('format-convert'))}
                  className="hover:text-white transition-colors"
                >
                  Image Format Converter
                </a>
              </li>
              <li>
                <a
                  href="/image/metadata-cleaner"
                  onClick={(e) => handleSpaLink(e, () => onOpenImage?.('metadata-cleaner'))}
                  className="hover:text-white transition-colors"
                >
                  EXIF Metadata Cleaner
                </a>
              </li>
              <li>
                <a
                  href="/image/crop-shape"
                  onClick={(e) => handleSpaLink(e, () => onOpenImage?.('crop-shape'))}
                  className="hover:text-white transition-colors"
                >
                  Crop &amp; Aspect Ratio Tool
                </a>
              </li>
              <li>
                <a
                  href="/image/watermark-text"
                  onClick={(e) => handleSpaLink(e, () => onOpenImage?.('watermark-text'))}
                  className="hover:text-white transition-colors"
                >
                  Add Text Watermark
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Audio & Video Studio */}
          <div>
            <h4 className="text-white font-bold text-xs mb-4 uppercase tracking-wider">
              Audio &amp; Video Studio
            </h4>

            <div className="text-white font-semibold text-xs mb-2">
              Video Editor &amp; Shorts
            </div>
            <ul className="space-y-2 mb-4">
              <li>
                <a
                  href="/video"
                  onClick={(e) => handleSpaLink(e, onOpenVideo)}
                  className="hover:text-white transition-colors"
                >
                  Trim &amp; Cut Video
                </a>
              </li>
              <li>
                <a
                  href="/video"
                  onClick={(e) => handleSpaLink(e, onOpenVideo)}
                  className="hover:text-white transition-colors"
                >
                  9:16 Shorts / Reels Crop
                </a>
              </li>
              <li>
                <a
                  href="/video"
                  onClick={(e) => handleSpaLink(e, onOpenVideo)}
                  className="hover:text-white transition-colors"
                >
                  Video to Animated GIF
                </a>
              </li>
            </ul>

            <div className="pt-3 border-t border-slate-800">
              <div className="text-white font-semibold text-xs mb-2">
                Audio Editor &amp; Tools
              </div>
              <ul className="space-y-2">
                <li>
                  <a
                    href="/audio"
                    onClick={(e) => handleSpaLink(e, () => onOpenAudio('trim'))}
                    className="hover:text-white transition-colors"
                  >
                    Waveform Trimmer
                  </a>
                </li>
                <li>
                  <a
                    href="/audio#convert"
                    onClick={(e) => handleSpaLink(e, () => onOpenAudio('convert'))}
                    className="hover:text-white transition-colors"
                  >
                    Audio Format Converter
                  </a>
                </li>
                <li>
                  <a
                    href="/audio#video"
                    onClick={(e) => handleSpaLink(e, () => onOpenAudio('video'))}
                    className="hover:text-white transition-colors"
                  >
                    Extract Video Audio
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Column 4: Calculator Studio */}
          <div>
            <h4 className="text-white font-bold text-xs mb-4 uppercase tracking-wider">
              Calculator Studio (22)
            </h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="/calc/scientific"
                  onClick={(e) => handleSpaLink(e, () => onOpenCalc?.('scientific'))}
                  className="hover:text-white transition-colors"
                >
                  Scientific Calculator
                </a>
              </li>
              <li>
                <a
                  href="/calc/mortgage"
                  onClick={(e) => handleSpaLink(e, () => onOpenCalc?.('mortgage'))}
                  className="hover:text-white transition-colors"
                >
                  Mortgage Calculator
                </a>
              </li>
              <li>
                <a
                  href="/calc/loan"
                  onClick={(e) => handleSpaLink(e, () => onOpenCalc?.('loan'))}
                  className="hover:text-white transition-colors"
                >
                  Loan EMI Calculator
                </a>
              </li>
              <li>
                <a
                  href="/calc/compound-interest"
                  onClick={(e) => handleSpaLink(e, () => onOpenCalc?.('compound-interest'))}
                  className="hover:text-white transition-colors"
                >
                  Compound Interest
                </a>
              </li>
              <li>
                <a
                  href="/calc/bmi"
                  onClick={(e) => handleSpaLink(e, () => onOpenCalc?.('bmi'))}
                  className="hover:text-white transition-colors"
                >
                  BMI Calculator
                </a>
              </li>
              <li>
                <a
                  href="/calc/calorie"
                  onClick={(e) => handleSpaLink(e, () => onOpenCalc?.('calorie'))}
                  className="hover:text-white transition-colors"
                >
                  Calorie &amp; TDEE Calculator
                </a>
              </li>
              <li>
                <a
                  href="/calc/percentage"
                  onClick={(e) => handleSpaLink(e, () => onOpenCalc?.('percentage'))}
                  className="hover:text-white transition-colors"
                >
                  Percentage Calculator
                </a>
              </li>
              <li>
                <a
                  href="/calc/unit-converter"
                  onClick={(e) => handleSpaLink(e, () => onOpenCalc?.('unit-converter'))}
                  className="hover:text-white transition-colors"
                >
                  Universal Unit Converter
                </a>
              </li>
            </ul>
          </div>

          {/* Column 5: Platform */}
          <div>
            <div className="mb-3">
              <a
                href="/"
                onClick={(e) => handleSpaLink(e, onNavigateHome)}
                className="inline-block hover:opacity-90 transition-opacity cursor-pointer focus:outline-none"
              >
                <img
                  src="/rv-banner-dark.png"
                  alt="rajvarshith.com"
                  className="h-8 w-auto object-contain"
                />
              </a>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed mb-4">
              A privacy-focused, fast, and 100% free web workstation suite for PDF manipulation, client image processing, audio/video editing, and calculators.
            </p>
            <div className="text-[11px] text-slate-400">
              Browser-local Canvas/PDF/Math engines + encrypted HTTPS media processing.
            </div>
          </div>
        </div>

        {/* Bottom copyright & legal */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <a
              href="/"
              onClick={(e) => handleSpaLink(e, onNavigateHome)}
              className="w-6 h-6 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer focus:outline-none"
            >
              <img src="/rv-logo-dark.png" alt="rajvarshith.com logo" className="w-full h-full object-contain" />
            </a>
            <span>© {CURRENT_YEAR} rajvarshith.com. All rights reserved.</span>
          </div>
          <nav className="flex flex-wrap items-center justify-center gap-4 sm:gap-6" aria-label="Footer Links">
            <a
              href="/guides"
              onClick={(e) => handleSpaLink(e, () => onOpenGuides?.())}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Guides
            </a>
            <a
              href="/about"
              onClick={(e) => handleSpaLink(e, () => onOpenLegal?.('about'))}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              About Us
            </a>
            <a
              href="/contact"
              onClick={(e) => handleSpaLink(e, () => onOpenLegal?.('contact'))}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Contact Us
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => handleSpaLink(e, () => onOpenLegal?.('privacy-policy'))}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </a>
            <a
              href="/terms"
              onClick={(e) => handleSpaLink(e, () => onOpenLegal?.('terms'))}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Terms of Service
            </a>
            <a
              href="/security"
              onClick={(e) => handleSpaLink(e, () => onOpenLegal?.('security'))}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Security
            </a>
            <a
              href="/disclaimer"
              onClick={(e) => handleSpaLink(e, () => onOpenLegal?.('disclaimer'))}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Disclaimer
            </a>
            <button
              type="button"
              onClick={handleOpenCookieSettings}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer underline-offset-2 hover:underline"
            >
              Privacy &amp; Cookie Settings
            </button>
          </nav>
        </div>
      </div>
    </footer>
  );
};
