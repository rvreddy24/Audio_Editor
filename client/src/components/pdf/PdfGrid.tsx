import React, { useState } from 'react';
import {
  Copy,
  Scissors,
  Minimize2,
  LayoutGrid,
  Image,
  FileImage,
  RotateCw,
  Stamp,
  Hash,
  Lock,
  PenTool,
  Music,
  Search,
  ArrowRight,
  FileText,
  FileType,
  Globe,
  Camera,
  Sheet,
  FileCode,
  Archive,
  Pencil,
  ShieldAlert,
  SplitSquareVertical,
  ScanText,
  Wrench,
  Crop,
  Presentation,
  ChevronDown,
  ChevronUp,
  Layers,
} from 'lucide-react';
import { PDF_TOOLS, PdfToolKey, ToolMeta } from './types';
import { FLAGSHIP_PDF_TOOLS } from '../editorial/StudioEditorialGuide';
import { isIndexableRoute } from '../../utils/router';
import { useTheme } from '../../context/ThemeContext';

interface PdfGridProps {
  onSelectTool: (tool: PdfToolKey) => void;
}

const FLAGSHIP_KEY_SET = new Set<string>(FLAGSHIP_PDF_TOOLS);

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Copy,
  Scissors,
  Minimize2,
  LayoutGrid,
  Image,
  FileImage,
  RotateCw,
  Stamp,
  Hash,
  Lock,
  PenTool,
  Music,
  FileText,
  FileType,
  Globe,
  Camera,
  Sheet,
  FileCode,
  Archive,
  Pencil,
  ShieldAlert,
  SplitSquareVertical,
  ScanText,
  Wrench,
  Crop,
  Presentation,
};

export const PdfGrid: React.FC<PdfGridProps> = ({ onSelectTool }) => {
  const { isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showMoreUtilities, setShowMoreUtilities] = useState(false);

  const activeTools = PDF_TOOLS;
  const localToolCount = activeTools.filter((tool) => tool.key !== 'protect').length;

  const categories = [
    { key: 'all', label: 'All Tools' },
    { key: 'organize', label: 'Organize' },
    { key: 'optimize', label: 'Optimize' },
    { key: 'convert', label: 'Convert' },
    { key: 'office', label: 'Word / Excel / PPT' },
    { key: 'edit', label: 'Edit & Review' },
    { key: 'security', label: 'Security' },
  ];

  const isFiltering = searchQuery.trim() !== '' || selectedCategory !== 'all';

  const matchesFilters = (tool: ToolMeta) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      q === '' ||
      tool.title.toLowerCase().includes(q) ||
      tool.shortDesc.toLowerCase().includes(q);
    const matchesCat = selectedCategory === 'all' || tool.category === selectedCategory;
    return matchesSearch && matchesCat;
  };

  // Preserve canonical flagship ordering for the 9 flagship PDF tools
  const flagshipTools = FLAGSHIP_PDF_TOOLS.map((slug) =>
    activeTools.find((t) => (t.key as string) === slug)
  )
    .filter((t): t is ToolMeta => Boolean(t))
    .filter(matchesFilters);

  const secondaryTools = activeTools
    .filter((t) => !FLAGSHIP_KEY_SET.has(t.key as string))
    .filter(matchesFilters);

  const renderToolCard = (tool: ToolMeta, compact = false) => {
    const IconComponent = ICON_MAP[tool.iconName] || Copy;
    const isIndexable = isIndexableRoute({
      viewMode: 'pdf',
      pdfTool: tool.key,
      calcTool: 'home',
    });
    const isHttpsTool = tool.key === 'protect';
    const cardClassName = `group relative bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 ${
      compact ? 'p-5' : 'p-6'
    } flex flex-col justify-between shadow-xs hover:shadow-lg hover:border-red-500 dark:hover:border-red-500 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500`;

    const cardContent = (
      <>
        <div className="w-full">
          <div className="flex items-start justify-between gap-2 mb-3.5">
            <div
              className={`${
                compact ? 'w-10 h-10' : 'w-11 h-11'
              } rounded-xl ${tool.badgeColor} text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform duration-200 shrink-0`}
            >
              <IconComponent className={compact ? 'w-5 h-5' : 'w-5 h-5'} />
            </div>

            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0 ${
                isHttpsTool
                  ? 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200/80 dark:border-indigo-800/80'
                  : 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/80 dark:border-emerald-800/80'
              }`}
            >
              {isHttpsTool ? 'HTTPS AES-256' : 'Browser-Local'}
            </span>
          </div>

          <h3
            className={`${
              compact ? 'text-base' : 'text-lg'
            } font-bold text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors`}
          >
            {tool.title}
          </h3>

          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {tool.shortDesc}
          </p>
        </div>

        <div className="w-full mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-red-600 dark:text-red-400 group-hover:text-red-700 dark:group-hover:text-red-300 transition-colors">
          <span>Open tool</span>
          <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
        </div>
      </>
    );

    if (isIndexable) {
      return (
        <a
          key={tool.key}
          href={`/pdf/${tool.key}`}
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
              e.preventDefault();
              onSelectTool(tool.key);
            }
          }}
          className={cardClassName}
        >
          {cardContent}
        </a>
      );
    }

    return (
      <button
        key={tool.key}
        type="button"
        onClick={() => onSelectTool(tool.key)}
        className={`${cardClassName} text-left w-full`}
      >
        {cardContent}
      </button>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
      {/* Clean Factual PDF Workstation Hero */}
      <section className="pt-7 pb-6 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-semibold mb-3 shadow-2xs border border-slate-200 dark:border-slate-800">
          <img
            src={isDark ? '/rv-logo-dark.png' : '/rv-logo.png'}
            alt="rajvarshith.com logo"
            className="w-4 h-4 object-contain"
          />
          <span>rajvarshith<span className="text-orange-500 font-bold">.com</span> · PDF &amp; Office Studio</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
          PDF &amp; Office Workstation
        </h1>
        <p className="mt-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Merge, split, compress, convert, redact, sign, and organize PDF documents — with{' '}
          <strong className="font-semibold text-slate-800 dark:text-slate-200">
            {localToolCount} tools running locally in your browser
          </strong>{' '}
          and AES-256 password encryption over HTTPS.
        </p>
      </section>

      {/* Search Bar */}
      <div className="max-w-md mx-auto mb-5">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search PDF and Office tools..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-14 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-1.5 py-0.5 rounded-md transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-9 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => setSelectedCategory(cat.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              selectedCategory === cat.key
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xs font-bold'
                : 'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Primary Flagship PDF Tools Grid (9 Core Flagship Tools) */}
      {flagshipTools.length > 0 && (
        <section aria-labelledby="flagship-pdf-heading" className="mb-10">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2
                id="flagship-pdf-heading"
                className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight"
              >
                Flagship PDF Tools
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Core document workflows — 8 browser-local tools plus AES-256 HTTPS password protection.
              </p>
            </div>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
              {flagshipTools.length} core {flagshipTools.length === 1 ? 'tool' : 'tools'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {flagshipTools.map((tool) => renderToolCard(tool, false))}
          </div>
        </section>
      )}

      {/* Collapsible Secondary Browser-Local PDF Utilities Drawer */}
      {secondaryTools.length > 0 && (
        <section
          aria-labelledby="secondary-pdf-heading"
          className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 overflow-hidden shadow-2xs"
        >
          <button
            type="button"
            onClick={() => setShowMoreUtilities((prev) => !prev)}
            aria-expanded={isFiltering || showMoreUtilities}
            className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2
                  id="secondary-pdf-heading"
                  className="text-sm sm:text-base font-bold text-slate-900 dark:text-white"
                >
                  More Browser-Local PDF Utilities ({secondaryTools.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Organize, rotate, OCR, repair, compare, Office conversions (Word/Excel/PowerPoint), crop, watermark &amp; page numbers.
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold whitespace-nowrap shrink-0">
              <span>{isFiltering || showMoreUtilities ? 'Hide Utilities' : 'Show All'}</span>
              {isFiltering || showMoreUtilities ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </span>
          </button>

          {(isFiltering || showMoreUtilities) && (
            <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-200/80 dark:border-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pt-3">
                {secondaryTools.map((tool) => renderToolCard(tool, true))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Empty Search Result State */}
      {flagshipTools.length === 0 && secondaryTools.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            No PDF tools match &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="mt-3 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
