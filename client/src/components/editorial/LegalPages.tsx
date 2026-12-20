import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Mail,
  Info,
  FileText,
  Lock,
  AlertTriangle,
  MapPin,
  Clock,
  Copy,
  Check,
  Send,
  Settings,
  ExternalLink,
} from 'lucide-react';

export type LegalPageType =
  | 'about'
  | 'contact'
  | 'privacy-policy'
  | 'terms'
  | 'security'
  | 'disclaimer';

export interface LegalPagesProps {
  page: LegalPageType;
  onSelectPage: (page: LegalPageType) => void;
  onBackHome: () => void;
}

const LEGAL_NAV: { key: LegalPageType; label: string }[] = [
  { key: 'about', label: 'About Us' },
  { key: 'contact', label: 'Contact Us' },
  { key: 'privacy-policy', label: 'Privacy Policy' },
  { key: 'terms', label: 'Terms of Service' },
  { key: 'disclaimer', label: 'Disclaimer' },
  { key: 'security', label: 'Security' },
];

type GoogleFcWindow = Window & {
  googlefc?: {
    callbackQueue?: Array<() => void>;
    showRevocationMessage?: () => void;
  };
};

const SUPPORT_EMAIL = 'rajvarshithreddy@gmail.com';

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy fallback
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const LegalPages: React.FC<LegalPagesProps> = ({ page, onSelectPage, onBackHome }) => {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [topic, setTopic] = useState('Bug Report / Tool Issue');
  const [message, setMessage] = useState('');
  const [composedPreview, setComposedPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);
  const [hasGoogleCmp, setHasGoogleCmp] = useState(false);
  const [cmpNotice, setCmpNotice] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || page !== 'privacy-policy') return;

    const checkGoogleCmp = () => {
      const win = window as GoogleFcWindow;
      setHasGoogleCmp(typeof win.googlefc?.showRevocationMessage === 'function');
    };
    checkGoogleCmp();

    const scrollToCookieSettings = () => {
      if (window.location.hash === '#cookie-settings') {
        const el = document.getElementById('cookie-settings');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };

    const rafId = window.requestAnimationFrame(scrollToCookieSettings);
    window.addEventListener('hashchange', scrollToCookieSettings);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('hashchange', scrollToCookieSettings);
    };
  }, [page]);

  const buildDraftPayload = () => {
    const cleanName = senderName.trim() || 'Website Visitor';
    const cleanEmail = senderEmail.trim() || 'Not provided';
    const cleanBody = message.trim() || '(Please describe your inquiry here.)';
    const subject = `[rajvarshith.com] ${topic} — ${cleanName}`;
    const formatted = [
      `To: ${SUPPORT_EMAIL}`,
      `Subject: ${subject}`,
      ``,
      `Name: ${cleanName}`,
      `Reply Email: ${cleanEmail}`,
      `Category: ${topic}`,
      ``,
      `Message:`,
      cleanBody,
    ].join('\n');
    const mailtoUrl = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(
      `Name: ${cleanName}\nReply Email: ${cleanEmail}\nCategory: ${topic}\n\n${cleanBody}`
    )}`;
    return { formatted, mailtoUrl };
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { formatted, mailtoUrl } = buildDraftPayload();

    setComposedPreview(formatted);
    setCopied(false);
    setDraftNotice(
      'Prefilled email draft ready — if your desktop mail app did not open automatically, click "Copy Formatted Draft" below to paste into Gmail, Outlook Web, or any webmail client.'
    );

    window.location.href = mailtoUrl;
  };

  const handleCopyDraftDirectly = async () => {
    const { formatted } = buildDraftPayload();
    setComposedPreview(formatted);
    const ok = await copyTextToClipboard(formatted);
    setCopied(ok);
    setDraftNotice(
      ok
        ? `Formatted email draft copied to your clipboard! Paste it into any webmail client and send to ${SUPPORT_EMAIL}.`
        : 'Draft prepared below — select and copy the text box manually to paste into your webmail client.'
    );
    if (ok) {
      window.setTimeout(() => setCopied(false), 3500);
    }
  };

  const handleCopyMessage = async () => {
    if (!composedPreview) return;
    const ok = await copyTextToClipboard(composedPreview);
    setCopied(ok);
    if (ok) {
      setDraftNotice(`Copied! Paste into Gmail, Outlook, or any mail client and send to ${SUPPORT_EMAIL}.`);
      window.setTimeout(() => setCopied(false), 3500);
    }
  };

  const handleCopyEmail = async () => {
    const ok = await copyTextToClipboard(SUPPORT_EMAIL);
    setEmailCopied(ok);
    if (ok) {
      window.setTimeout(() => setEmailCopied(false), 3000);
    }
  };

  const handleOpenGoogleConsent = () => {
    const win = window as GoogleFcWindow;
    if (typeof win.googlefc?.showRevocationMessage === 'function') {
      win.googlefc.showRevocationMessage();
      setCmpNotice('Opening Google Consent Management Platform preferences...');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <a
          href="/"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onBackHome();
            }
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home Dashboard</span>
        </a>

        <nav className="flex flex-wrap gap-2" aria-label="Legal Navigation">
          {LEGAL_NAV.map((item) => (
            <a
              key={item.key}
              href={`/${item.key}`}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onSelectPage(item.key);
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                page === item.key
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-orange-400'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>

      <article className="bg-white dark:bg-slate-900/95 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-xs space-y-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        {page === 'about' && (
          <>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300 text-xs font-semibold">
              <Info className="w-3.5 h-3.5" />
              <span>About rajvarshith.com</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Independent Web Engineering Dedicated to Transparency, Standards &amp; Privacy
            </h1>
            <p>
              <strong>rajvarshith.com</strong> is an independent online productivity platform and technical reference library created, engineered, and maintained by <strong>Raj Varshith Reddy Malgireddy</strong>, a software engineer based in <strong>India</strong>. The site unites 28 PDF &amp; Office tools, 22 Image &amp; Exam Portal preparation utilities, dedicated Audio &amp; Video editing workstations, 22 Financial, Health, Math &amp; Scientific calculators, and 14 standards-backed technical guides under one clean, free interface.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              Publisher Profile &amp; Engineering Philosophy
            </h2>
            <p>
              Everyday document, image, media, and calculation workflows are too often fragmented across ad-heavy websites that hide essential features behind surprise paywalls, stamp promotional watermarks onto personal resumes and passports, or silently upload confidential records to opaque third-party storage.
            </p>
            <p>
              <strong>rajvarshith.com</strong> was built around three practical software engineering principles: <strong>local-first privacy</strong> wherever browser APIs can match desktop fidelity, <strong>honest architectural disclosure</strong> whenever native cloud binaries are needed, and <strong>verifiable technical documentation</strong> so users understand the exact math, codecs, and specifications behind every output.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              Transparent Hybrid Architecture (Local vs. Ephemeral Cloud)
            </h2>
            <p>
              Rather than making misleading &quot;100% client-side&quot; claims across every feature, we clearly separate browser-local execution from ephemeral encrypted server processing:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>71 Browser-Local Utilities (Zero File Uploads):</strong> 27 of our 28 PDF &amp; Office tools, all 22 Image Studio tools, and all 22 Calculators execute 100% locally inside your web browser using HTML5 Canvas, JavaScript, and WebAssembly (PDF.js, pdf-lib, Tesseract.js). Documents, portraits, and financial or health inputs stay strictly in your device&apos;s RAM.
              </li>
              <li>
                <strong>3 Encrypted Ephemeral Server Workflows (Up to 95 MB):</strong> Audio Studio (FFmpeg), Video Studio (FFmpeg), and PDF AES-256 Protect (QPDF) rely on native backend binaries over TLS 1.3 HTTPS. PDF encryption temp files are deleted immediately upon download response, and Audio/Video temp files are automatically purged within 30 minutes.
              </li>
            </ul>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              Editorial &amp; Formula Verification Policy
            </h2>
            <p>
              Every tutorial in our{' '}
              <a
                href="/guides"
                className="text-orange-600 dark:text-orange-400 hover:underline font-semibold"
              >
                Technical Guides Library
              </a>{' '}
              and every equation powering Calculator Studio is authored directly by Raj Varshith Reddy Malgireddy and cross-checked against primary international specifications before publication:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Health &amp; Clinical Screening Math:</strong> World Health Organization (WHO) &amp; CDC adult BMI (ages 20+) guidelines, Mifflin-St Jeor (1990, NIH/PubMed) &amp; revised Harris-Benedict resting metabolic rate models, and Hodgdon-Beckett US Navy circumference equations—strictly framed for non-medical educational use.
              </li>
              <li>
                <strong>Financial &amp; Quantitative Math:</strong> Standard French annuity mortgage/EMI amortization, CFPB APR/Regulation DD APY definitions, Fisher inflation-adjusted real returns, Bessel-corrected statistics, and NIST SP 811 SI unit definitions.
              </li>
              <li>
                <strong>Document, Image &amp; Media Standards:</strong> ISO 32000-2 (PDF 2.0 &amp; AES-256), ISO 19005 (PDF/A), ICAO Doc 9303 biometric passport geometry, W3C HTML5 Canvas &amp; WebAssembly specs, ITU-T H.264, and EBU Recommendation R128 loudness normalization.
              </li>
            </ul>
            <p>
              If you spot a mathematical edge case, outdated portal specification, or documentation typo, please report it via our{' '}
              <a
                href="/contact"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onSelectPage('contact');
                  }
                }}
                className="text-orange-600 dark:text-orange-400 hover:underline font-semibold"
              >
                Contact Us
              </a>{' '}
              page or email{' '}
              <a
                href="mailto:rajvarshithreddy@gmail.com?subject=Editorial%20Review%20-%20rajvarshith.com"
                className="text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold"
              >
                rajvarshithreddy@gmail.com
              </a>
              . Verified corrections are deployed promptly.
            </p>
          </>
        )}

        {page === 'contact' && (
          <>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300 text-xs font-semibold">
              <Mail className="w-3.5 h-3.5" />
              <span>Contact Us</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Engineering Support, Privacy Requests &amp; Official Inquiries
            </h1>
            <p>
              We welcome technical bug reports, new tool or preset requests, editorial corrections, accessibility feedback, GDPR/CCPA privacy inquiries, copyright notices, and official partnership correspondence from visitors worldwide.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-orange-500" />
                  <span>Direct Support Email</span>
                </div>
                <a
                  href="mailto:rajvarshithreddy@gmail.com?subject=Official%20Inquiry%20-%20rajvarshith.com"
                  className="text-xs text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold break-all block"
                >
                  rajvarshithreddy@gmail.com
                </a>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Official publisher &amp; engineering inbox
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-orange-400 text-[11px] font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0"
                  >
                    {emailCopied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-500" />
                        <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-orange-500" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Publisher &amp; Location</span>
                </div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Raj Varshith Reddy Malgireddy
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Independent Software Engineer • India
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Response SLA</span>
                </div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  24 – 48 Business Hours
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Mon–Sat (IST) • Priority for security &amp; privacy
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Interactive Message Composer
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Fill out the form below to launch a prefilled email in your mail app—or copy the formatted message in one click for Gmail, Outlook Web, or any webmail client. No form data is stored on our servers.
                </p>
              </div>

              <form onSubmit={handleContactSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="e.g. Priya Sharma"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Your Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Inquiry Category
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="Bug Report / Tool Issue">Bug Report / Tool Issue</option>
                    <option value="Privacy / GDPR / CCPA Request">Privacy / GDPR / CCPA Request</option>
                    <option value="Editorial / Formula Correction">Editorial / Formula Correction</option>
                    <option value="Feature / Exam Preset Request">Feature / Exam Preset Request</option>
                    <option value="Security Disclosure">Security Disclosure</option>
                    <option value="Official Business / Legal Inquiry">Official Business / Legal Inquiry</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Message Details
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Include the tool or guide URL, browser/device if reporting a bug, or your question..."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Open Prefilled Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyDraftDirectly}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Draft Copied to Clipboard' : 'Copy Draft for Webmail'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-orange-400 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    {emailCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-orange-500" />}
                    <span>{emailCopied ? 'Email Address Copied' : 'Copy Email Address'}</span>
                  </button>
                </div>
              </form>

              {draftNotice && (
                <div
                  role="status"
                  className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-200 font-medium"
                >
                  {draftNotice}
                </div>
              )}

              {composedPreview && (
                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      Formatted Webmail Draft (Gmail / Outlook / Yahoo):
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-orange-600 text-white text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied to Clipboard' : 'Copy Formatted Draft'}</span>
                    </button>
                  </div>
                  <pre className="text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap text-slate-700 dark:text-slate-300 font-mono">
                    {composedPreview}
                  </pre>
                </div>
              )}
            </div>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              Support Scope, Accessibility &amp; Bug Resolution Workflow
            </h2>
            <p>
              Every inquiry sent to <strong>rajvarshithreddy@gmail.com</strong> is reviewed directly by the platform maintainer rather than an automated ticket bot. When reporting a browser-local PDF, Image, or Calculator defect, we reproduce the scenario locally across Chromium, Firefox, and WebKit engines before pushing a fix directly to production. For server-assisted Audio Studio, Video Studio, or AES-256 PDF Protect errors, please note the approximate file size (within the 95 MB ceiling), container format (such as MP4, MOV, WAV, or PDF), and timestamp so we can diagnose transient worker timeouts cleanly without ever requesting copies of private documents.
            </p>
            <p>
              We also prioritize WCAG accessibility adjustments (keyboard navigation, screen-reader labels, and light/dark contrast), regional privacy requests under GDPR, UK GDPR, or CCPA/CPRA, and factual corrections to any published mathematical formula or ICAO/ISO technical guide. Verified editorial corrections are documented promptly with updated revision dates. If you are a government or university exam candidate requesting a new passport or portal preset, include the official pixel width, height, DPI, and KB limit from the application notice so we can verify and ship the preset cleanly.
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              Frequently Asked Support Questions
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Can I send a sample file if a tool fails?</strong> Please do not email confidential IDs, tax records, or private PDFs unless anonymized. Describe the file type, approximate page count or resolution, and exact error message first so we can investigate safely.
              </li>
              <li>
                <strong>How do I request removal or correction of content?</strong> Send the exact page URL and details to <strong>rajvarshithreddy@gmail.com</strong>; legitimate legal, copyright, or editorial correction notices are prioritized within 24 hours.
              </li>
              <li>
                <strong>Why does the message form open my email client instead of submitting online?</strong> To avoid collecting or storing visitor email addresses and form submissions on third-party servers, our composer generates a formatted mailto draft or clipboard copy directly in your browser.
              </li>
            </ul>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              Helpful Details for Faster Resolution
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Bug Reports &amp; Tool Issues:</strong> Your browser name and version, device/OS, the studio or tool URL you used, and a brief summary of what happened.
              </li>
              <li>
                <strong>Privacy, GDPR/CCPA &amp; Legal Notices:</strong> Include &quot;Privacy Request&quot; or &quot;Legal Notice&quot; in the subject line for prioritized engineering handling.
              </li>
              <li>
                <strong>Official &amp; Advertising Inquiries:</strong> For publisher verification, domain inquiries, or partnership questions, write directly to{' '}
                <a
                  href="mailto:rajvarshithreddy@gmail.com?subject=Official%20Inquiry%20-%20rajvarshith.com"
                  className="text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold"
                >
                  rajvarshithreddy@gmail.com
                </a>
                .
              </li>
              <li>
                <strong>Related Documentation:</strong> Review our{' '}
                <a
                  href="/privacy-policy"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectPage('privacy-policy');
                    }
                  }}
                  className="text-orange-600 dark:text-orange-400 hover:underline font-semibold"
                >
                  Privacy Policy
                </a>
                ,{' '}
                <a
                  href="/security"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectPage('security');
                    }
                  }}
                  className="text-orange-600 dark:text-orange-400 hover:underline font-semibold"
                >
                  Security Architecture
                </a>
                , and{' '}
                <a
                  href="/about"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectPage('about');
                    }
                  }}
                  className="text-orange-600 dark:text-orange-400 hover:underline font-semibold"
                >
                  About Us
                </a>{' '}
                pages for full architectural and publisher disclosures.
              </li>
            </ul>
          </>
        )}

        {page === 'privacy-policy' && (
          <>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
              <Lock className="w-3.5 h-3.5" />
              <span>Privacy Policy</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Privacy Policy | rajvarshith.com
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Last updated: December 2026
            </p>

            <p>
              This Privacy Policy explains how <strong>rajvarshith.com</strong> (&quot;we&quot;, &quot;our&quot;, or &quot;the site&quot;), operated by independent software engineer <strong>Raj Varshith Reddy Malgireddy</strong> (India), handles user files, local browser storage, third-party infrastructure telemetry, and advertising technologies.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              1. Browser-Local Tools (Never Uploaded)
            </h2>
            <p>
              The majority of tools on <strong>rajvarshith.com</strong> execute <strong>100% locally inside your web browser</strong> using HTML5 Canvas, client-side JavaScript, and WebAssembly APIs. Specifically:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>27 PDF &amp; Office tools</strong> (Merge, Split, Compress, Organize, Rotate, Crop, Redact, Compare, Watermark, Page Numbers, Sign, Edit, Repair, PDF/A, Scan, OCR, HTML to PDF, JPG to/from PDF, and Word/Excel/PowerPoint/Markdown conversions).
              </li>
              <li>
                <strong>All 22 Image Studio tools</strong> (Target KB Compressor, Increase KB, Passport Photo Maker, Signature Resizer, Photo+Signature Merge, Background Remover, PNG Maker, Blur/Censor, EXIF Metadata Stripper, Resize, Crop, Filters, Watermark, and Format Converter).
              </li>
              <li>
                <strong>All 22 Calculators</strong> (Scientific, Financial, Health, Math, and Everyday calculators).
              </li>
            </ul>
            <p>
              Files and numeric inputs entered into these browser-local utilities are never transmitted to our servers, never stored in any database, and are released from your device&apos;s RAM when you close or refresh the browser tab.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              2. Encrypted HTTPS Server-Processed Tools &amp; Automatic Retention Limits
            </h2>
            <p>
              Three specialized multimedia and cryptographic workflows require native FFmpeg or QPDF binaries running on our isolated backend processing server (hosted on Render) over TLS 1.3 encrypted HTTPS connections, with a maximum upload size of <strong>95 MB per file</strong>:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>PDF AES-256 Protect (QPDF):</strong> Uploaded PDFs and user-chosen encryption passwords are processed temporarily on isolated server disk storage via QPDF and <strong>deleted immediately</strong> as soon as the encrypted response finishes streaming back to your browser. Passwords are never logged or stored.
              </li>
              <li>
                <strong>Audio Studio &amp; Video Studio (FFmpeg):</strong> Uploaded media files and exported renders (trimming, format conversion, 320 kbps audio encoding, effects, multi-track merging, ID3 tag editing, soundtrack extraction, 9:16 video reframing, and GIF export) are stored temporarily on isolated server disk space strictly to support playback streaming and download, and are <strong>automatically purged within 30 minutes</strong> by our scheduled cleanup process.
              </li>
            </ul>
            <p>
              We never inspect, sell, share, index, train models on, or permanently archive any user-uploaded document, audio track, or video clip.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              3. Cookies &amp; Local Storage Transparency Table
            </h2>
            <p>
              We do not operate user accounts, logins, or first-party behavioral tracking cookies. Below is a clear summary of local browser storage keys and third-party advertising/consent cookies that may be set when you visit rajvarshith.com:
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 my-2">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100">
                    <th className="px-3.5 py-2.5 font-bold border-b border-slate-200 dark:border-slate-700">Storage / Cookie</th>
                    <th className="px-3.5 py-2.5 font-bold border-b border-slate-200 dark:border-slate-700">Provider &amp; Type</th>
                    <th className="px-3.5 py-2.5 font-bold border-b border-slate-200 dark:border-slate-700">Purpose</th>
                    <th className="px-3.5 py-2.5 font-bold border-b border-slate-200 dark:border-slate-700">Retention</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  <tr className="bg-white dark:bg-slate-900/60">
                    <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-900 dark:text-white">
                      rv_theme
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                      rajvarshith.com (First-Party localStorage)
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                      Remembers your Light/Dark visual appearance toggle strictly inside your browser; never transmitted to servers.
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                      Until cleared in browser settings
                    </td>
                  </tr>
                  <tr className="bg-white dark:bg-slate-900/60">
                    <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-900 dark:text-white">
                      __gads, __gpi, IDE, NID, DSID
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                      Google AdSense / DoubleClick (Third-Party Cookies)
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                      Serves and measures advertisements, prevents click fraud, caps ad frequency, and personalizes ads subject to your regional consent choices.
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                      Per Google retention policy (typically 6–13 months)
                    </td>
                  </tr>
                  <tr className="bg-white dark:bg-slate-900/60">
                    <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-900 dark:text-white">
                      FCCDCF, FCNEC
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                      Google Consent Management Platform (Third-Party)
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                      Stores your EEA, UK, Swiss, or US state privacy and ad-consent selections so preferences are respected across visits.
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                      Up to 13 months or until revoked
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              4. Google AdSense, Third-Party Vendors &amp; Advertising Cookies
            </h2>
            <p>
              To keep all utilities and guides free without subscriptions or paywalls, <strong>rajvarshith.com</strong> displays advertisements served by <strong>Google AdSense</strong> and Google-certified third-party ad vendors on editorial guide and publisher content pages (ads are excluded from interactive file dropzones, calculator widgets, error/404 screens, and legal notice pages):
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                Third-party vendors, including Google, use cookies (including Google advertising and DART-related cookies), web beacons, or similar technologies to serve ads based on a user&apos;s prior visits to this website or other websites on the internet.
              </li>
              <li>
                Google&apos;s use of advertising cookies enables it and its partners to serve personalized ads to you based on your visit to rajvarshith.com and/or other sites on the internet.
              </li>
              <li>
                Learn how Google collects, uses, and protects data across partner websites by reviewing{' '}
                <a
                  href="https://policies.google.com/technologies/partner-sites"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                >
                  How Google uses information from sites or apps that use our services
                </a>
                .
              </li>
            </ul>

            <section
              id="cookie-settings"
              className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-5 space-y-3 scroll-mt-24"
            >
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Settings className="w-4 h-4 text-orange-500" />
                <span>5. Managing Cookies, Consent &amp; Ad Personalization (#cookie-settings)</span>
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                You remain in full control of advertising cookies and regional consent choices at all times. Visitors in the EEA, UK, Switzerland, and applicable US states are presented with Google&apos;s regional Consent Management Platform (CMP) on ad-supported studio and guide pages, and every visitor worldwide can manage or opt out of personalized advertising immediately using the direct controls below:
              </p>
              {hasGoogleCmp ? (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleOpenGoogleConsent}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-orange-600 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>Manage / Revoke Google CMP Consent</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href="https://adssettings.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-orange-600 text-white text-xs font-bold transition-colors"
                    >
                      <span>Open Google Ad Settings</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href="https://www.youronlinechoices.eu/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-orange-400 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors"
                    >
                      <span>YourOnlineChoices (EU/UK)</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href="https://optout.networkadvertising.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-orange-400 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors"
                    >
                      <span>NAI Opt-Out</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                    <strong>Note on Google CMP:</strong> Ads are intentionally disabled on this Privacy Policy page, so Google&apos;s inline consent banner does not load here. To change ad personalization right now, use the Google Ad Settings, YourOnlineChoices, or NAI links above, or clear cookies in your browser&apos;s Site Data settings.
                  </p>
                </div>
              )}
              {cmpNotice && (
                <p className="text-xs text-indigo-700 dark:text-indigo-300 bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-lg p-3">
                  {cmpNotice}
                </p>
              )}
              <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <li>
                  Opt out of personalized Google ads anytime via{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                  >
                    Google Ads Settings
                  </a>{' '}
                  and{' '}
                  <a
                    href="https://myadcenter.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                  >
                    Google My Ad Center
                  </a>
                  .
                </li>
                <li>
                  Opt out of participating third-party ad vendors via the{' '}
                  <a
                    href="https://www.aboutads.info/choices/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                  >
                    Digital Advertising Alliance (aboutads.info)
                  </a>
                  ,{' '}
                  <a
                    href="https://www.youronlinechoices.eu/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                  >
                    European Interactive Digital Advertising Alliance (youronlinechoices.eu)
                  </a>
                  , or{' '}
                  <a
                    href="https://optout.networkadvertising.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                  >
                    Network Advertising Initiative
                  </a>
                  .
                </li>
                <li>
                  Clear or block cookies and localStorage directly through your browser&apos;s Privacy &amp; Site Data settings (Chrome, Safari, Firefox, Edge). All browser-local tools continue functioning even when third-party cookies are blocked.
                </li>
              </ul>
            </section>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              6. Third-Party Infrastructure, CDNs &amp; Client Assets
            </h2>
            <p>
              To deliver fast, reliable web performance, your browser connects to the following third-party infrastructure providers, which process standard HTTP connection metadata (such as IP address, user agent, and requested URL) under their own privacy policies:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Cloudflare Workers &amp; Edge Network:</strong> HTTPS/TLS 1.3 encryption, DDoS mitigation, static asset delivery, and edge routing.
              </li>
              <li>
                <strong>Render:</strong> Isolated HTTPS backend hosting exclusively for Audio Studio (FFmpeg), Video Studio (FFmpeg), and PDF AES-256 Protect (QPDF) requests.
              </li>
              <li>
                <strong>Google Fonts:</strong> Serves web typography stylesheets (<code>fonts.googleapis.com</code> and <code>fonts.gstatic.com</code>).
              </li>
              <li>
                <strong>Client-Side Library CDNs:</strong> When you open specific PDF or OCR tools, your browser may fetch read-only PDF.js worker/character-map assets from <code>cdnjs.cloudflare.com</code> or <code>unpkg.com</code> and Tesseract.js OCR language model files directly to your browser cache so document parsing remains local.
              </li>
            </ul>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              7. Regional Privacy Rights (EEA, UK, Switzerland &amp; California)
            </h2>
            <p>
              <strong>EEA, United Kingdom &amp; Switzerland (GDPR / UK GDPR / FADP):</strong> Where required by applicable law, advertising consent choices are managed through Google&apos;s certified Consent Management Platform and your browser&apos;s privacy controls. You have the right to request access to, correction of, or erasure of personal data we hold, restrict or object to processing, withdraw advertising consent at any time, and lodge a complaint with your local data protection authority.
            </p>
            <p>
              <strong>California &amp; US State Privacy Rights (CCPA / CPRA):</strong> rajvarshith.com does not sell personal files or maintain user profiles. To the extent third-party advertising cookies constitute &quot;sharing&quot; for cross-context behavioral advertising under California law, you may exercise your right to opt out (&quot;Do Not Sell or Share My Personal Information&quot;) via the consent controls above, Google Ads Settings, aboutads.info, or browser-level Global Privacy Control (GPC) signals. We do not discriminate against visitors who exercise their privacy rights.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              8. Children&apos;s Privacy &amp; Contact Information
            </h2>
            <p>
              rajvarshith.com is a general-audience productivity platform and does not knowingly collect personal information from children under 13 (or the minimum digital consent age in your jurisdiction). If you have questions regarding this Privacy Policy or wish to exercise any privacy right, please email{' '}
              <a
                href="mailto:rajvarshithreddy@gmail.com?subject=Privacy%20Policy%20Inquiry"
                className="text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold"
              >
                rajvarshithreddy@gmail.com
              </a>
              .
            </p>
          </>
        )}

        {page === 'terms' && (
          <>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold">
              <FileText className="w-3.5 h-3.5" />
              <span>Terms of Service</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Terms of Service | rajvarshith.com
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Last updated: December 2026
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using <strong>rajvarshith.com</strong>, you agree to comply with these Terms of Service and all applicable laws. If you do not agree with these terms, please discontinue use of the website.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              2. Permitted Usage &amp; Authorized Document Handling
            </h2>
            <p>
              All document utilities, image tools, audio/video editors, calculators, and technical guides on rajvarshith.com are provided free of charge for lawful personal, academic, and commercial workflows. Server-processed uploads (Audio Studio, Video Studio, and PDF AES-256 Protect) are subject to a 95 MB per-file limit and fair-use rate limits.
            </p>
            <p>
              You agree not to abuse backend APIs, upload malware, infringe third-party copyrights, or attempt unauthorized access. You are solely responsible for ensuring you own or hold lawful rights to process, convert, redact, sign, or encrypt any files you handle on the platform.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              3. Intellectual Property
            </h2>
            <p>
              You retain 100% ownership and copyright over all documents, photos, audio files, and videos you process or export on rajvarshith.com. Site branding, source code, original editorial guides, and visual design belong to rajvarshith.com.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              4. Disclaimer of Warranties, Financial &amp; Health Results
            </h2>
            <p>
              All tools, file conversions, health calculators (including adult BMI, BMR, calorie/TDEE, body fat, and ideal weight estimators), and financial calculators (including mortgage, loan, auto loan, compound interest, retirement, and salary calculators) are provided &quot;as is&quot; strictly for educational and informational estimation without warranties of any kind. Outputs do not constitute financial, tax, legal, or medical advice. Review our dedicated{' '}
              <a
                href="/disclaimer"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onSelectPage('disclaimer');
                  }
                }}
                className="text-orange-600 dark:text-orange-400 hover:underline font-semibold"
              >
                Disclaimer
              </a>{' '}
              for full details, and always verify official requirements independently with qualified professionals.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              5. Advertising, Third-Party Links &amp; Service Availability
            </h2>
            <p>
              To sustain free access across all utilities and technical documentation without paywalls or mandatory registration, rajvarshith.com may display advertisements served by Google AdSense on eligible content-rich pages in accordance with our{' '}
              <a
                href="/privacy-policy"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onSelectPage('privacy-policy');
                  }
                }}
                className="text-orange-600 dark:text-orange-400 hover:underline font-semibold"
              >
                Privacy Policy
              </a>
              . External references to standards bodies (such as ISO, W3C, NIST, WHO, and CDC) are provided solely for educational citation; we do not control external websites or guarantee uninterrupted availability of third-party CDN assets or ephemeral media backends during scheduled maintenance. We reserve the right to throttle abusive automated traffic or temporarily suspend individual server endpoints during infrastructure upgrades.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              6. Limitation of Liability, Changes &amp; Governing Contact
            </h2>
            <p>
              Always keep backup copies of critical documents, photographs, and media recordings prior to performing compression, cropping, redaction, or format conversion. To the maximum extent permitted by applicable law, rajvarshith.com and its operator (Raj Varshith Reddy Malgireddy, India) shall not be liable for any indirect, incidental, special, or consequential damages arising from the use of or inability to use these tools. We may revise these Terms of Service periodically as new tools or regulatory requirements are introduced; continued use after updates constitutes acceptance of the revised terms. Questions regarding these terms may be sent to{' '}
              <a
                href="mailto:rajvarshithreddy@gmail.com?subject=Terms%20of%20Service%20Inquiry"
                className="text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold"
              >
                rajvarshithreddy@gmail.com
              </a>
              .
            </p>
          </>
        )}

        {page === 'disclaimer' && (
          <>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Official Disclaimer</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Health, Financial &amp; Document Processing Disclaimer
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Last updated: December 2026
            </p>
            <p>
              All calculators, file utilities, and technical guides published on <strong>rajvarshith.com</strong> are provided strictly for general educational, informational, and personal productivity purposes. Please read the specific scope limits below before relying on any output.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              1. Health &amp; Fitness Calculators — Educational Only (Not Medical Advice)
            </h2>
            <p>
              Our Health &amp; Fitness calculators—including the Adult BMI Calculator, Calorie &amp; TDEE Calculator, BMR Calculator (Mifflin-St Jeor &amp; Revised Harris-Benedict), Body Fat % Calculator (US Navy circumference method), Ideal Body Weight Calculator, and Running Pace Calculator—implement published population-level screening equations solely for educational self-awareness.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Adult BMI Scope (Ages 20+ Only):</strong> Fixed WHO/CDC BMI categories (&lt;18.5, 18.5–24.9, 25.0–29.9, 30.0+) apply strictly to adults aged 20 years and older. Children and teenagers aged 2 to 19 must be evaluated exclusively using CDC or WHO age-and-sex-specific BMI-for-age percentile charts by a licensed pediatrician.
              </li>
              <li>
                <strong>Not Clinical Diagnosis or Dietary Prescription:</strong> Population formulas cannot measure muscle mass, bone density, hormonal or metabolic conditions, pregnancy needs, or individual medical history. Nothing on rajvarshith.com constitutes medical diagnosis, clinical nutrition counseling, or treatment advice. Always consult a qualified physician or registered dietitian before changing your diet, exercise program, or weight targets.
              </li>
            </ul>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              2. Financial &amp; Investment Calculators — Illustrative Estimates (Not Financial or Tax Advice)
            </h2>
            <p>
              Our Financial calculators—including Mortgage Amortization, Loan EMI, Auto Loan, Compound Interest, Retirement Nest Egg, and Salary/Hourly Wage calculators—compute deterministic textbook mathematical illustrations based solely on the assumptions you type in.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Exclusions &amp; Market Risk:</strong> Real-world loans and investments involve lender origination fees, private mortgage insurance (PMI), variable interest rates, local property taxes, fund expense ratios, capital gains taxes, inflation fluctuations, and market volatility that cannot be guaranteed by fixed-rate formulas.
              </li>
              <li>
                <strong>Professional Consultation Required:</strong> Outputs do not constitute financial, investment, mortgage, legal, or tax advice, nor do they represent a loan offer or guarantee of future investment performance. Consult a licensed financial advisor, mortgage officer, or certified public accountant (CPA) before making borrowing or investment decisions.
              </li>
            </ul>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              3. Document, Image &amp; Media Processing Responsibility
            </h2>
            <p>
              Our PDF, Office, Image, Audio, and Video utilities are neutral software tools designed to assist lawful personal, academic, and business file workflows:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Authorized Files Only:</strong> You are solely responsible for ensuring that you own or have explicit legal authorization to convert, edit, redact, sign, or encrypt any file processed on rajvarshith.com.
              </li>
              <li>
                <strong>Maintain Backups &amp; Verify Exports:</strong> Always retain backup copies of original documents and photos before running irreversible actions (such as redaction, compression, or cropping). Verify redacted PDFs with text-selection and search checks before sharing externally, and verify official portal compliance (such as government passport, exam, court, or archival rules) directly against the receiving authority&apos;s current guidelines.
              </li>
              <li>
                <strong>Archival &amp; Signature Scope:</strong> Visual PDF signatures are simple electronic marks rather than CA-backed cryptographic PKI digital certificates, and browser-side PDF/A preparation should be verified with an official validator (such as veraPDF) when strict statutory conformance is required.
              </li>
            </ul>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              4. Independence &amp; External References
            </h2>
            <p>
              Links to external standards bodies (WHO, CDC, NIH, CFPB, SEC, NIST, ISO, ICAO, EBU, W3C) are cited strictly for educational transparency. <strong>rajvarshith.com</strong> is an independent web publication and is not affiliated with, endorsed by, or sponsored by any government agency, exam board, or third-party social platform.
            </p>
            <p>
              Questions about this Disclaimer may be directed to{' '}
              <a
                href="mailto:rajvarshithreddy@gmail.com?subject=Disclaimer%20Inquiry%20-%20rajvarshith.com"
                className="text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold"
              >
                rajvarshithreddy@gmail.com
              </a>
              .
            </p>
          </>
        )}

        {page === 'security' && (
          <>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Security &amp; Data Protection</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Security &amp; Data Protection Architecture
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Last updated: December 2026
            </p>
            <p>
              At <strong>rajvarshith.com</strong>, data minimization and defense-in-depth are built directly into how every studio executes.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              1. Browser Sandbox Isolation (71 Client-Side Utilities)
            </h2>
            <p>
              All 22 Image Studio tools, all 22 Calculators, and 27 of our 28 PDF &amp; Office tools execute strictly inside your web browser&apos;s sandbox using HTML5 Canvas, JavaScript, and WebAssembly APIs. Files opened in these tools never traverse the internet and are wiped automatically from volatile tab memory when you close or refresh the page.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              2. Encrypted Transport &amp; Isolated Ephemeral Server Processing
            </h2>
            <p>
              All traffic across rajvarshith.com is protected end-to-end by TLS 1.3 HTTPS via Cloudflare&apos;s edge network. For the three workflows requiring native server-side FFmpeg or QPDF processing (Audio Studio, Video Studio, and PDF AES-256 Protect, capped at 95 MB per file):
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>PDF AES-256 Protect (QPDF):</strong> Encrypted using ISO 32000-2 256-bit AES standards via QPDF; temporary input and output files are unlinked from server disk immediately after your download completes, and passwords are never logged.
              </li>
              <li>
                <strong>Audio &amp; Video Processing:</strong> Stored in isolated randomized temporary files during editing/playback and automatically purged within 30 minutes by an automated server cleanup sweep.
              </li>
              <li>
                <strong>Input Validation:</strong> Strict format allowlists, path-containment verification, rate limiting, and non-root container isolation harden all API endpoints.
              </li>
            </ul>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              3. Content Security, Edge Routing &amp; Supply-Chain Safeguards
            </h2>
            <p>
              Every HTML document served from rajvarshith.com enforces strict MIME-type sniffing protection (<code>X-Content-Type-Options: nosniff</code>) and <code>strict-origin-when-cross-origin</code> referrer policies at the Cloudflare Worker edge. No user accounts, session passwords, or cloud document databases exist anywhere in our stack, eliminating the primary target of credential-stuffing and bulk data-breach attacks. Read-only WebAssembly and font dependencies are pinned to vetted releases and execute strictly inside browser tab memory without persistent write access to your filesystem.
            </p>
            <p>
              Every file upload sent to our isolated Render backend is checked against strict extension and MIME allowlists, assigned a cryptographically random UUID identifier, and resolved using canonical path-containment guards to prevent directory traversal. FFmpeg command arguments are constructed with parameterized spawn arrays rather than shell interpolation, preventing command injection and filtergraph abuse across all media endpoints.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
              4. Responsible Security Disclosure &amp; Response Commitments
            </h2>
            <p>
              We welcome good-faith security research across our web application, edge routing rules, and backend media/PDF APIs. Please avoid automated denial-of-service load testing, scraping, or accessing any third-party infrastructure outside your own test files. When testing file upload limits, remain strictly within the 95 MB ceiling and never attempt to probe or interfere with unrelated ephemeral job directories.
            </p>
            <p>
              If you discover a security vulnerability, XSS vector, path-handling flaw, or privacy bug anywhere on the platform, please report it directly with clear reproduction steps to{' '}
              <a
                href="mailto:rajvarshithreddy@gmail.com?subject=Security%20Vulnerability%20Report"
                className="text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold"
              >
                rajvarshithreddy@gmail.com
              </a>
              . All valid security reports receive priority engineering review within 24–48 hours and prompt remediation.
            </p>
          </>
        )}
      </article>
    </div>
  );
};
