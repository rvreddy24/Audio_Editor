import React from 'react';
import { ArrowLeft, ShieldCheck, Mail, Info, FileText, Lock } from 'lucide-react';
import { LegalPageKey } from '../../utils/router';

interface LegalPagesProps {
  page: LegalPageKey;
  onSelectPage: (page: LegalPageKey) => void;
  onBackHome: () => void;
}

const LEGAL_NAV: { key: LegalPageKey; label: string }[] = [
  { key: 'about', label: 'About Us' },
  { key: 'contact', label: 'Contact Us' },
  { key: 'privacy-policy', label: 'Privacy Policy' },
  { key: 'terms', label: 'Terms of Service' },
  { key: 'security', label: 'Security' },
];

export const LegalPages: React.FC<LegalPagesProps> = ({ page, onSelectPage, onBackHome }) => {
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
              Ethical Web Engineering Dedicated to Transparency &amp; User Privacy
            </h1>
            <p>
              <strong>rajvarshith.com</strong> is an independent online productivity workstation built and maintained by software engineer <strong>Raj Varshith Reddy Malgireddy</strong>. The platform brings together 33 PDF &amp; Office tools, 22 Image &amp; Exam Portal preparation utilities, dedicated Audio &amp; Video production studios, 22 Financial, Health, Math &amp; Scientific calculators, and 6 in-depth technical guides.
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">Why We Built This Platform</h2>
            <p>
              Most file conversion and calculator websites lock essential utilities behind recurring subscriptions, stamp watermarks onto personal documents, or force users to upload confidential tax forms, contracts, and identity photographs onto opaque cloud storage.
            </p>
            <p>
              <strong>rajvarshith.com</strong> was engineered with a local-first architecture: <strong>31 PDF &amp; Office tools, all 22 Image Studio tools, and all 22 Calculators run 100% locally inside your web browser</strong> using HTML5 Canvas, JavaScript, and WebAssembly APIs, so those files never leave your device. For heavy codecs and cryptographic tools that browsers cannot reliably execute natively—specifically <strong>Audio Studio, Video Studio, PDF AES-256 Protect, and Authorized PDF Unlock</strong>—files transmit over encrypted HTTPS to an isolated temporary processing server (up to 95 MB per file) with strict automatic deletion.
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">Platform Standards</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Transparent Architecture:</strong> Every tool clearly distinguishes browser-local execution from encrypted ephemeral server processing.</li>
              <li><strong>Published Formulas:</strong> Financial and health calculators implement standard banking amortization equations, Mifflin-St Jeor clinical nutrition models, and US Navy body-fat formulas, paired with clear educational disclaimers.</li>
              <li><strong>Accessible Across Devices:</strong> Responsive layouts designed for desktop, tablet, and mobile browsers with zero mandatory accounts or paywalls.</li>
              <li><strong>Direct Support:</strong> Reach real engineering support anytime at{' '}
                <a
                  href="mailto:rajvarshithreddy@gmail.com?subject=About%20rajvarshith.com"
                  className="text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold"
                >
                  rajvarshithreddy@gmail.com
                </a>.
              </li>
            </ul>
          </>
        )}

        {page === 'contact' && (
          <>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300 text-xs font-semibold">
              <Mail className="w-3.5 h-3.5" />
              <span>Contact Us</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Engineering Support &amp; Official Inquiries
            </h1>
            <p>
              We welcome feedback, suggestions for new workstation utilities, accessibility notes, privacy or data-rights inquiries (GDPR/CCPA), copyright notices, and bug reports from visitors worldwide.
            </p>
            <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
              <p className="font-bold text-slate-900 dark:text-white">Primary Contact &amp; Support Email:</p>
              <p>
                <a
                  href="mailto:rajvarshithreddy@gmail.com?subject=Support%20Inquiry%20-%20rajvarshith.com"
                  className="text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold text-base"
                >
                  rajvarshithreddy@gmail.com
                </a>
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Maintained by: Raj Varshith Reddy Malgireddy (Independent Software Engineer, rajvarshith.com)
              </p>
              <div>
                <a
                  href="mailto:rajvarshithreddy@gmail.com?subject=Engineering%20Support%20Inquiry"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition-colors shadow-xs"
                >
                  <Mail className="w-4 h-4" />
                  <span>Email Engineering Support</span>
                </a>
              </div>
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">What to Include in Support Requests</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Bug Reports &amp; Tool Issues:</strong> Your browser name and version, device/OS, the studio or tool URL you used, and a brief summary of what happened.</li>
              <li><strong>Privacy &amp; Legal Inquiries:</strong> Include &quot;Privacy Request&quot; or &quot;Legal Notice&quot; in the subject line for prioritized handling.</li>
              <li><strong>Feature Suggestions:</strong> Describe the workflow or file specification (such as a regional exam portal preset or calculator formula) you would like added.</li>
            </ul>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">Typical Response Time</h2>
            <p>
              All legitimate inquiries are reviewed personally and typically answered within <strong>24 to 48 business hours</strong>.
            </p>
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
              Last updated: December 6, 2026
            </p>

            <p>
              This Privacy Policy explains how <strong>rajvarshith.com</strong> (&quot;we&quot;, &quot;our&quot;, or &quot;the site&quot;), operated by independent engineer Raj Varshith Reddy Malgireddy, handles user files, browser preferences, infrastructure telemetry, and advertising technologies.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">1. Browser-Local Tools (Never Uploaded)</h2>
            <p>
              The majority of tools on <strong>rajvarshith.com</strong> execute <strong>100% locally inside your web browser</strong> using HTML5 Canvas, client-side JavaScript, and WebAssembly APIs. Specifically:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>31 PDF &amp; Office tools</strong> (Merge, Split, Compress, Organize, Rotate, Crop, Redact, Compare, Watermark, Page Numbers, Sign, Edit, Repair, PDF/A, Scan, OCR, HTML to PDF, JPG to/from PDF, Word/Excel/PowerPoint conversions, and PDF image utilities).</li>
              <li><strong>All 22 Image Studio tools</strong> (Target KB Compressor, Increase KB, Passport Photo Maker, Signature Resizer, Photo+Signature Merge, Background Remover, PNG Maker, Blur/Censor, EXIF Metadata Stripper, Resize, Crop, Filters, and Format Converter).</li>
              <li><strong>All 22 Calculators</strong> (Scientific, Financial, Health, Math, and Everyday calculators).</li>
            </ul>
            <p>
              Files and numeric inputs entered into these browser-local utilities are never transmitted to our servers, never stored in any database, and are released from your device&apos;s RAM when you close or refresh the browser tab.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">2. Encrypted HTTPS Server-Processed Tools &amp; Automatic Retention Limits</h2>
            <p>
              Certain multimedia and cryptographic operations require native FFmpeg or QPDF binaries that run on our isolated backend processing server (hosted on Render) over TLS 1.3 encrypted HTTPS connections, with a maximum upload size of <strong>95 MB per file</strong>:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>PDF AES-256 Protect &amp; Authorized PDF Unlock:</strong> Uploaded PDFs and user-provided passwords are processed temporarily on isolated server disk storage via QPDF and <strong>deleted immediately</strong> as soon as the encrypted or decrypted response finishes streaming back to your browser. Passwords are never logged or stored.</li>
              <li><strong>Audio Studio &amp; Video Studio:</strong> Uploaded media files and exported renders (trimming, format conversion, 320 kbps audio encoding, effects, multi-track merging, ID3 tag editing, soundtrack extraction, 9:16 video reframing, and GIF export) are stored temporarily on isolated server disk space to support playback streaming and download, and are <strong>automatically purged within 30 minutes</strong> by our scheduled cleanup process.</li>
            </ul>
            <p>
              We never inspect, sell, share, index, train models on, or permanently archive any user-uploaded document, audio track, or video clip.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">3. Local Browser Preferences</h2>
            <p>
              We store your Light/Dark appearance preference in your browser&apos;s <code>localStorage</code> under the key <code>soundcraft_theme</code> strictly for visual usability. This preference never leaves your browser, and we do not require user accounts, logins, or first-party tracking cookies.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">4. Google AdSense, Third-Party Vendors &amp; Advertising Cookies</h2>
            <p>
              To keep all utilities free without subscriptions or paywalls, <strong>rajvarshith.com</strong> displays advertisements served by <strong>Google AdSense</strong> and Google-certified third-party ad vendors:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Third-party vendors, including Google, use cookies (including Google advertising and DART-related cookies), web beacons, or similar local technologies to serve ads based on a user&apos;s prior visits to this website or other websites on the internet.</li>
              <li>Google&apos;s use of advertising cookies enables it and its partners to serve personalized ads to you based on your visit to rajvarshith.com and/or other sites on the internet.</li>
              <li>Learn how Google collects, uses, and protects data across partner websites by reviewing{' '}
                <a
                  href="https://policies.google.com/technologies/partner-sites"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                >
                  How Google uses information from sites or apps that use our services
                </a>.
              </li>
              <li>You may opt out of personalized advertising at any time through{' '}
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
                </a>.
              </li>
              <li>You can also opt out of third-party vendors&apos; use of cookies for personalized advertising by visiting the{' '}
                <a
                  href="https://www.aboutads.info/choices/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                >
                  Digital Advertising Alliance (aboutads.info)
                </a>, the{' '}
                <a
                  href="https://www.youronlinechoices.eu/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                >
                  European Interactive Digital Advertising Alliance (youronlinechoices.eu)
                </a>, or the{' '}
                <a
                  href="https://optout.networkadvertising.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                >
                  Network Advertising Initiative
                </a>.
              </li>
            </ul>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">5. Third-Party Infrastructure, CDNs &amp; Client Assets</h2>
            <p>
              To deliver fast, reliable web performance, your browser connects to the following third-party infrastructure providers, which process standard HTTP connection metadata (such as IP address, user agent, and requested URL) under their own privacy policies:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Cloudflare Workers &amp; Edge Network:</strong> HTTPS/TLS 1.3 encryption, DDoS mitigation, static asset delivery, and edge routing.</li>
              <li><strong>Render:</strong> Isolated HTTPS backend hosting exclusively for Audio Studio, Video Studio, PDF Protect, and PDF Unlock requests.</li>
              <li><strong>Google Fonts:</strong> Serves web typography stylesheets (<code>fonts.googleapis.com</code> and <code>fonts.gstatic.com</code>).</li>
              <li><strong>Client-Side Library CDNs:</strong> When you open specific PDF or OCR tools, your browser may fetch PDF.js worker/character-map assets from <code>cdnjs.cloudflare.com</code> or <code>unpkg.com</code> and Tesseract.js OCR language model files directly to your browser cache so document parsing remains local.</li>
            </ul>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">6. Regional Privacy Rights (EEA, UK, Switzerland &amp; California)</h2>
            <p>
              <strong>EEA, United Kingdom &amp; Switzerland (GDPR / UK GDPR / FADP):</strong> Where required by applicable law, advertising consent choices are managed through Google&apos;s certified Consent Management Platform (when presented) and your browser&apos;s privacy controls. You have the right to request access to, correction of, or erasure of personal data we hold, restrict or object to processing, withdraw advertising consent at any time, and lodge a complaint with your local data protection authority.
            </p>
            <p>
              <strong>California &amp; US State Privacy Rights (CCPA / CPRA):</strong> rajvarshith.com does not sell personal files or maintain user profiles. To the extent third-party advertising cookies constitute &quot;sharing&quot; for cross-context behavioral advertising under California law, you may exercise your right to opt out (&quot;Do Not Sell or Share My Personal Information&quot;) via Google&apos;s Privacy &amp; Messaging controls when displayed,{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
              >
                Google Ads Settings
              </a>,{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
              >
                aboutads.info
              </a>, or browser-level privacy signals (such as Global Privacy Control). We do not discriminate against visitors who exercise their privacy rights.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">7. Children&apos;s Privacy &amp; Contact Information</h2>
            <p>
              rajvarshith.com is a general-audience productivity platform and does not knowingly collect personal information from children under 13 (or the minimum digital consent age in your jurisdiction). If you have questions regarding this Privacy Policy or wish to exercise any privacy right, please email{' '}
              <a
                href="mailto:rajvarshithreddy@gmail.com?subject=Privacy%20Policy%20Inquiry"
                className="text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold"
              >
                rajvarshithreddy@gmail.com
              </a>.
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
              Last updated: December 6, 2026
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">1. Acceptance of Terms</h2>
            <p>
              By accessing or using <strong>rajvarshith.com</strong>, you agree to comply with these Terms of Service and all applicable laws. If you do not agree with these terms, please discontinue use of the website.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">2. Permitted Usage &amp; Authorized Document Handling</h2>
            <p>
              All document utilities, image tools, audio/video editors, and calculators on rajvarshith.com are provided free of charge for lawful personal, academic, and commercial workflows. Server-processed uploads are subject to a 95 MB per-file limit and fair-use rate limits.
            </p>
            <p>
              You agree not to abuse backend APIs, upload malware, infringe third-party copyrights, or attempt unauthorized access. In particular, the <strong>PDF Unlock (Decryption)</strong> tool requires the document&apos;s current password and may be used solely on PDF files you own or are explicitly authorized to decrypt.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">3. Intellectual Property</h2>
            <p>
              You retain 100% ownership and copyright over all documents, photos, audio files, and videos you process or export on rajvarshith.com. Site branding, source code, original editorial guides, and visual design belong to rajvarshith.com.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">4. Disclaimer of Warranties, Financial &amp; Health Results</h2>
            <p>
              All tools, file conversions, health calculators (including BMI, BMR, calorie, body fat, and ideal weight estimators), and financial calculators (including mortgage, loan, auto loan, compound interest, retirement, and salary calculators) are provided &quot;as is&quot; for educational and informational estimation only, without warranties of any kind. Outputs do not constitute financial, tax, legal, or medical advice. Always verify contracts, official exam/passport requirements, medical benchmarks, tax figures, and loan commitments independently with qualified professionals.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">5. Limitation of Liability &amp; Contact</h2>
            <p>
              To the maximum extent permitted by law, rajvarshith.com and its operator shall not be liable for any indirect, incidental, or consequential damages arising from the use of or inability to use these tools. Questions regarding these terms may be sent to{' '}
              <a
                href="mailto:rajvarshithreddy@gmail.com?subject=Terms%20of%20Service%20Inquiry"
                className="text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold"
              >
                rajvarshithreddy@gmail.com
              </a>.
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
              Last updated: December 6, 2026
            </p>
            <p>
              At <strong>rajvarshith.com</strong>, data minimization and defense-in-depth are built directly into how every studio executes.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">1. Browser Sandbox Isolation (75 Client-Side Utilities)</h2>
            <p>
              All 22 Image Studio tools, all 22 Calculators, and 31 of our 33 PDF &amp; Office tools execute strictly inside your web browser&apos;s sandbox using HTML5 Canvas, JavaScript, and WebAssembly APIs. Files opened in these tools never traverse the internet and are wiped automatically from volatile tab memory when you close or refresh the page.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">2. Encrypted Transport &amp; Isolated Ephemeral Server Processing</h2>
            <p>
              All traffic across rajvarshith.com is protected end-to-end by TLS 1.3 HTTPS via Cloudflare&apos;s edge network. For the four workflows requiring server-side FFmpeg or QPDF processing (Audio Studio, Video Studio, PDF AES-256 Protect, and Authorized PDF Unlock, capped at 95 MB per file):
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>PDF AES-256 Protect &amp; Unlock:</strong> Encrypted using 256-bit AES standards via QPDF; temporary input and output files are unlinked from server disk immediately after your download completes.</li>
              <li><strong>Audio &amp; Video Processing:</strong> Stored in isolated randomized temporary files during editing/playback and automatically purged within 30 minutes by an automated server cleanup sweep.</li>
              <li><strong>Input Validation:</strong> Strict format allowlists, path-containment verification, rate limiting, and non-root container isolation harden all API endpoints.</li>
            </ul>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">3. Responsible Security Disclosure</h2>
            <p>
              If you discover a security vulnerability or privacy bug anywhere on the platform, please report it directly to{' '}
              <a
                href="mailto:rajvarshithreddy@gmail.com?subject=Security%20Vulnerability%20Report"
                className="text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold"
              >
                rajvarshithreddy@gmail.com
              </a>. All valid security reports receive priority engineering review.
            </p>
          </>
        )}
      </article>
    </div>
  );
};
