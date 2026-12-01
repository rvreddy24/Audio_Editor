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
              Ethical Web Engineering Dedicated to User Privacy
            </h1>
            <p>
              <strong>rajvarshith.com</strong> is an independent online productivity workstation built and maintained by software engineer <strong>Raj Varshith Reddy Malgireddy</strong>. The platform brings together more than 70 practical utilities across four specialized areas: PDF &amp; Office document processing, biometric image preparation, studio audio/video editing, and financial &amp; scientific calculators.
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">Why We Built This Platform</h2>
            <p>
              Most file conversion and calculator websites lock essential features behind recurring monthly subscriptions, add watermarks onto personal documents, or force users to upload confidential tax forms, contracts, and identity photographs onto remote cloud servers.
            </p>
            <p>
              <strong>rajvarshith.com</strong> was engineered from the ground up so core utilities execute <strong>100% locally inside your own web browser</strong> using WebAssembly (Wasm), HTML5 Canvas, and the Web Audio API. Your sensitive files never leave your computer or smartphone memory for client-side tools, and every utility remains completely free without sign-ups or paywalls.
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">Platform Standards</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Transparent Algorithms:</strong> Calculators follow published banking amortization formulas, Mifflin-St Jeor clinical nutrition equations, and US Navy body-fat standards.</li>
              <li><strong>Accessible Across Devices:</strong> Fully responsive layouts built for desktop, tablet, and mobile browsers.</li>
              <li><strong>Direct Support:</strong> Real engineering support reachable at{' '}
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
              We welcome feedback, suggestions for new workstation utilities, partnership inquiries, accessibility feedback, and bug reports from visitors worldwide.
            </p>
            <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
              <p className="font-bold text-slate-900 dark:text-white">Primary Contact Email:</p>
              <p>
                <a
                  href="mailto:rajvarshithreddy@gmail.com?subject=Support%20Inquiry%20-%20rajvarshith.com"
                  className="text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold text-base"
                >
                  rajvarshithreddy@gmail.com
                </a>
              </p>
              <div>
                <a
                  href="mailto:rajvarshithreddy@gmail.com?subject=Engineering%20Support%20Inquiry"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition-colors shadow-xs"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send Support Email</span>
                </a>
              </div>
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">Typical Response Time</h2>
            <p>
              Inquiries are typically answered within <strong>24 to 48 business hours</strong>. When reporting a browser issue or file compatibility question, please share your browser name, operating system, and which workstation tool you were using.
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
              Last updated: December 1, 2026
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">1. Local Client-Side Processing</h2>
            <p>
              At <strong>rajvarshith.com</strong>, your privacy is central to how our software works. Our core PDF, Image, and Calculator suites execute directly inside your local browser memory using HTML5 Canvas, JavaScript, and WebAssembly APIs. Files opened in these tools are never uploaded to remote databases or retained by our servers.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">2. Ephemeral Media &amp; Encryption Handling</h2>
            <p>
              Audio cutting, format transcoding, video reframing, and AES-256 PDF protection require server-side FFmpeg or QPDF processing over encrypted HTTPS connections. Uploaded buffers are processed ephemerally in temporary memory and automatically purged once the export completes. We never inspect, sell, index, or archive user media or documents.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">3. Local Preferences (Theme Storage)</h2>
            <p>
              We store your Light/Dark appearance choice in your browser&apos;s <code>localStorage</code> under the key <code>soundcraft_theme</code> strictly for visual usability. This preference never leaves your browser.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">4. Google AdSense, Third-Party Vendors &amp; Cookies</h2>
            <p>
              To keep all utilities 100% free, <strong>rajvarshith.com</strong> displays advertisements served by <strong>Google AdSense</strong> and Google&apos;s certified third-party ad partners:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Third-party vendors, including Google, use cookies, web beacons, or similar local storage technologies to serve ads based on your prior visits to this website or other websites on the internet.</li>
              <li>Google&apos;s use of advertising cookies enables it and its partners to serve personalized ads based on your visit to our site and/or other sites online.</li>
              <li>Learn more about how Google collects and processes data across partner websites by reviewing{' '}
                <a
                  href="https://policies.google.com/technologies/partner-sites"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                >
                  How Google uses information from sites or apps that use our services
                </a>.
              </li>
              <li>You may opt out of personalized advertising anytime by visiting{' '}
                <a
                  href="https://myadcenter.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                >
                  Google My Ad Center
                </a>, the{' '}
                <a
                  href="https://www.aboutads.info/choices/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                >
                  Digital Advertising Alliance (aboutads.info)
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

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">5. Infrastructure Logs &amp; Regional Privacy Rights (EEA, UK &amp; US)</h2>
            <p>
              Our domain routes through Cloudflare&apos;s edge network for HTTPS encryption, DDoS protection, and caching. Cloudflare processes transient request metadata (such as IP address and user agent headers) strictly for network security and delivery. Visitors in the European Economic Area (EEA), the United Kingdom, Switzerland, and California may manage or withdraw advertising cookie consent through our consent banner when presented or through browser cookie controls.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">6. Privacy Contact Information</h2>
            <p>
              If you have questions regarding this Privacy Policy, consent settings, or data handling practices, please write to{' '}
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
              Last updated: December 1, 2026
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">1. Acceptance of Terms</h2>
            <p>
              By accessing or using <strong>rajvarshith.com</strong>, you agree to comply with these Terms of Service and applicable laws. If you do not agree with these terms, please discontinue use of the website.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">2. Permitted Personal &amp; Commercial Usage</h2>
            <p>
              All document tools, image utilities, media editors, and calculators on rajvarshith.com may be used free of charge for personal, academic, and commercial projects. You agree not to abuse backend endpoints, upload malware, distribute infringing material, or disrupt service availability for other users.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">3. Intellectual Property</h2>
            <p>
              You retain 100% ownership and copyright over all files you edit, convert, compress, or export using our utilities. Site branding, source design, and documentation belong to rajvarshith.com.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">4. Disclaimer of Warranties &amp; Financial Results</h2>
            <p>
              Tools, conversions, health estimators, and financial calculators are provided &quot;as is&quot; without warranties of any kind. Always verify legally binding contracts, medical benchmarks, tax figures, and loan commitments independently with qualified professionals before making critical decisions.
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
            <p>
              At <strong>rajvarshith.com</strong>, data security is engineered into the architecture rather than added as an afterthought.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">1. Browser Sandbox Isolation</h2>
            <p>
              Core document and graphic tools execute inside your browser&apos;s memory sandbox via WebAssembly and HTML5 Canvas APIs. Once you close or refresh the browser tab, temporary image and PDF buffers are released and wiped from volatile RAM automatically.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">2. 256-Bit AES PDF Encryption &amp; TLS 1.3 Transport</h2>
            <p>
              All traffic across rajvarshith.com is protected end-to-end by TLS 1.3 / HTTPS through Cloudflare&apos;s global network. PDF password protection applies 256-bit AES encryption standards.
            </p>

            <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-2">3. Responsible Security Disclosure</h2>
            <p>
              If you discover a security vulnerability or privacy bug anywhere on the platform, please report it directly to{' '}
              <a
                href="mailto:rajvarshithreddy@gmail.com?subject=Security%20Vulnerability%20Report"
                className="text-orange-600 dark:text-orange-400 hover:underline font-mono font-semibold"
              >
                rajvarshithreddy@gmail.com
              </a>. All valid security reports receive immediate priority review.
            </p>
          </>
        )}
      </article>
    </div>
  );
};
