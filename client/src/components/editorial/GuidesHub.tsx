import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Clock, Calendar, Sparkles, AlertTriangle, Info, HelpCircle } from 'lucide-react';
import { GUIDE_ARTICLES } from './guidesData';
import { ViewMode } from '../../utils/router';

interface GuidesHubProps {
  activeSlug?: string;
  onSelectGuide: (slug?: string) => void;
  onOpenStudio: (view: ViewMode) => void;
  onBackHome: () => void;
}

const STUDIO_HREF: Record<'pdf' | 'image' | 'audio' | 'video' | 'calc', string> = {
  pdf: '/pdf',
  image: '/image',
  audio: '/audio',
  video: '/video',
  calc: '/calc',
};

export const GuidesHub: React.FC<GuidesHubProps> = ({
  activeSlug,
  onSelectGuide,
  onOpenStudio,
  onBackHome,
}) => {
  const activeArticle = activeSlug ? GUIDE_ARTICLES.find((g) => g.slug === activeSlug) : undefined;

  if (activeArticle) {
    const otherGuides = GUIDE_ARTICLES.filter((g) => g.slug !== activeArticle.slug).slice(0, 3);
    const studioHref = STUDIO_HREF[activeArticle.relatedStudio];

    return (
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <a
            href="/guides"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onSelectGuide(undefined);
              }
            }}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Guides &amp; Documentation</span>
          </a>

          <a
            href={studioHref}
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onOpenStudio(activeArticle.relatedStudio);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer"
          >
            <span>{activeArticle.relatedStudioLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="bg-white dark:bg-slate-900/95 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-xs">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-4">
            <span className="px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300 font-bold uppercase tracking-wider text-[10px]">
              {activeArticle.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {activeArticle.readTime}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Updated {activeArticle.updatedDate}
            </span>
            <span>By Raj Varshith</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight mb-4">
            {activeArticle.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed pb-6 mb-8 border-b border-slate-200 dark:border-slate-800">
            {activeArticle.summary}
          </p>

          <div className="space-y-8">
            {activeArticle.sections.map((section, idx) => (
              <section key={idx} className="space-y-3.5">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {p}
                  </p>
                ))}
                {section.table && (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 my-3">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100">
                          {section.table.headers.map((h, hIdx) => (
                            <th key={hIdx} className="px-3.5 py-2.5 font-bold border-b border-slate-200 dark:border-slate-700 whitespace-nowrap">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3.5 py-2.5 align-top leading-relaxed ${
                                  cIdx === 0
                                    ? 'font-semibold text-slate-900 dark:text-white'
                                    : 'text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {section.bullets && (
                  <ul className="space-y-2 pl-5 list-disc text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {section.bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                )}
                {section.callout && (
                  <div
                    className={`rounded-xl border p-4 flex items-start gap-3 text-xs leading-relaxed ${
                      section.callout.tone === 'warning'
                        ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/80 text-amber-950 dark:text-amber-200'
                        : 'bg-indigo-50/80 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800/80 text-indigo-950 dark:text-indigo-200'
                    }`}
                  >
                    {section.callout.tone === 'warning' ? (
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    ) : (
                      <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="font-bold mb-1">{section.callout.title}</div>
                      <p>{section.callout.body}</p>
                    </div>
                  </div>
                )}
              </section>
            ))}
          </div>

          {activeArticle.faqs.length > 0 && (
            <section className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-orange-500" />
                <span>Frequently Asked Questions</span>
              </h2>
              <div className="space-y-3">
                {activeArticle.faqs.map((faq, fIdx) => (
                  <div
                    key={fIdx}
                    className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4"
                  >
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-1">
                      {faq.q}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Ready to try this workflow?</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Free, transparent privacy architecture, and no account required.</p>
            </div>
            <a
              href={studioHref}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onOpenStudio(activeArticle.relatedStudio);
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <span>{activeArticle.relatedStudioLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="mt-10">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">More Technical Guides</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {otherGuides.map((g) => (
              <a
                key={g.slug}
                href={`/guides/${g.slug}`}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onSelectGuide(g.slug);
                  }
                }}
                className="bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-orange-500 p-4 transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                    {g.category}
                  </span>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-1 line-clamp-2">
                    {g.title}
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-3 inline-flex items-center gap-1">
                  Read guide <ArrowRight className="w-3 h-3" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-6">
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
      </div>

      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200/80 dark:border-orange-800/80 text-orange-700 dark:text-orange-300 text-xs font-semibold mb-3">
          <BookOpen className="w-3.5 h-3.5 text-orange-500" />
          <span>Documentation &amp; Technical Guides</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Guides, Best Practices &amp; How-To Tutorials
        </h1>
        <p className="mt-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Clear, practical explanations covering biometric passport specifications, lossless PDF security, high-bitrate audio encoding, financial formulas, vertical video framing, and browser privacy engineering.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {GUIDE_ARTICLES.map((guide) => (
          <a
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onSelectGuide(guide.slug);
              }
            }}
            className="group bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-orange-500 dark:hover:border-orange-500 p-6 flex flex-col justify-between shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/60 border border-orange-200/80 dark:border-orange-800/80 px-2.5 py-0.5 rounded-full">
                  {guide.category}
                </span>
                <span className="text-[11px] text-slate-400 font-medium">{guide.readTime}</span>
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors leading-snug mb-2">
                {guide.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                {guide.summary}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-orange-600 dark:text-orange-400">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Read Full Guide
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
