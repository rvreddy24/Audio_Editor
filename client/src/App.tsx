import React, { useState, useEffect, Suspense, lazy } from 'react';
import {
  Scissors,
  RefreshCw,
  Film,
  Sliders,
  Layers,
  Tag,
  FileAudio,
  ArrowLeft,
  Music,
  Loader2,
  AlertTriangle,
  FileText,
  Camera,
  Calculator,
  BookOpen,
  Home,
} from 'lucide-react';

// Common & Editorial Components (Eagerly loaded to prevent Suspense hydration wipeouts on editorial/legal routes)
import { StudioNavbar } from './components/common/StudioNavbar';
import { StudioFooter } from './components/common/StudioFooter';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { HomeHub } from './components/home/HomeHub';
import { GuidesHub } from './components/editorial/GuidesHub';
import { LegalPages } from './components/editorial/LegalPages';
import {
  StudioEditorialGuide,
  ToolEditorialCard,
} from './components/editorial/StudioEditorialGuide';

// Lightweight Type & Metadata Registries
import { PdfToolKey, PDF_TOOLS } from './components/pdf/types';
import { CalculatorKey, ALL_CALCULATORS } from './components/calculator/types';
import { ImageToolKey, IMAGE_TOOLS } from './components/image/types';

function lazyNamed<P = any>(
  loader: () => Promise<Record<string, any>>,
  exportName: string
) {
  return lazy(async () => {
    const mod = await loader();
    return { default: mod[exportName] as React.ComponentType<P> };
  });
}

// Audio Studio Components (Lazy Loaded)
const Header = lazyNamed(() => import('./components/Header'), 'Header');
const FileDropzone = lazyNamed(() => import('./components/FileDropzone'), 'FileDropzone');
const WaveformEditor = lazyNamed(() => import('./components/WaveformEditor'), 'WaveformEditor');
const TrimmerTab = lazyNamed(() => import('./components/TrimmerTab'), 'TrimmerTab');
const ConverterTab = lazyNamed(() => import('./components/ConverterTab'), 'ConverterTab');
const VideoToAudioTab = lazyNamed(() => import('./components/VideoToAudioTab'), 'VideoToAudioTab');
const EffectsTab = lazyNamed(() => import('./components/EffectsTab'), 'EffectsTab');
const MergerTab = lazyNamed(() => import('./components/MergerTab'), 'MergerTab');
const TagEditorTab = lazyNamed(() => import('./components/TagEditorTab'), 'TagEditorTab');
const RecorderModal = lazyNamed(() => import('./components/RecorderModal'), 'RecorderModal');
const ResultModal = lazyNamed(() => import('./components/ResultModal'), 'ResultModal');

// PDF Landing Components (Lazy Loaded)
const PdfHero = lazyNamed(() => import('./components/pdf/PdfHero'), 'PdfHero');
const PdfGrid = lazyNamed(() => import('./components/pdf/PdfGrid'), 'PdfGrid');

// Studio Hubs (Lazy Loaded)
const CalculatorHub = lazyNamed(() => import('./components/calculator/CalculatorHub'), 'CalculatorHub');
const ImageStudioHub = lazyNamed(() => import('./components/image/ImageStudioHub'), 'ImageStudioHub');
const VideoStudioHub = lazyNamed(() => import('./components/video/VideoStudioHub'), 'VideoStudioHub');
const MediaStudioHub = lazyNamed(() => import('./components/media/MediaStudioHub'), 'MediaStudioHub');

// PDF Workspaces (Lazy Loaded per tool so heavy PDF/Office/OCR engines load on demand)
const MergeWorkspace = lazyNamed(() => import('./components/pdf/workspaces/MergeWorkspace'), 'MergeWorkspace');
const SplitWorkspace = lazyNamed(() => import('./components/pdf/workspaces/SplitWorkspace'), 'SplitWorkspace');
const CompressWorkspace = lazyNamed(() => import('./components/pdf/workspaces/CompressWorkspace'), 'CompressWorkspace');
const OrganizeWorkspace = lazyNamed(() => import('./components/pdf/workspaces/OrganizeWorkspace'), 'OrganizeWorkspace');
const RotateWorkspace = lazyNamed(() => import('./components/pdf/workspaces/RotateWorkspace'), 'RotateWorkspace');
const PdfToJpgWorkspace = lazyNamed(() => import('./components/pdf/workspaces/PdfToJpgWorkspace'), 'PdfToJpgWorkspace');
const JpgToPdfWorkspace = lazyNamed(() => import('./components/pdf/workspaces/JpgToPdfWorkspace'), 'JpgToPdfWorkspace');
const WatermarkWorkspace = lazyNamed(() => import('./components/pdf/workspaces/WatermarkWorkspace'), 'WatermarkWorkspace');
const PageNumbersWorkspace = lazyNamed(() => import('./components/pdf/workspaces/PageNumbersWorkspace'), 'PageNumbersWorkspace');
const ProtectWorkspace = lazyNamed(() => import('./components/pdf/workspaces/ProtectWorkspace'), 'ProtectWorkspace');
const UnlockWorkspace = lazyNamed(() => import('./components/pdf/workspaces/UnlockWorkspace'), 'UnlockWorkspace');
const SignWorkspace = lazyNamed(() => import('./components/pdf/workspaces/SignWorkspace'), 'SignWorkspace');
const PdfToWordWorkspace = lazyNamed(() => import('./components/pdf/workspaces/PdfToWordWorkspace'), 'PdfToWordWorkspace');
const WordToPdfWorkspace = lazyNamed(() => import('./components/pdf/workspaces/WordToPdfWorkspace'), 'WordToPdfWorkspace');
const CropPdfWorkspace = lazyNamed(() => import('./components/pdf/workspaces/CropPdfWorkspace'), 'CropPdfWorkspace');
const RedactPdfWorkspace = lazyNamed(() => import('./components/pdf/workspaces/RedactPdfWorkspace'), 'RedactPdfWorkspace');
const ComparePdfWorkspace = lazyNamed(() => import('./components/pdf/workspaces/ComparePdfWorkspace'), 'ComparePdfWorkspace');
const HtmlToPdfWorkspace = lazyNamed(() => import('./components/pdf/workspaces/HtmlToPdfWorkspace'), 'HtmlToPdfWorkspace');
const ScanPdfWorkspace = lazyNamed(() => import('./components/pdf/workspaces/ScanPdfWorkspace'), 'ScanPdfWorkspace');
const OcrPdfWorkspace = lazyNamed(() => import('./components/pdf/workspaces/OcrPdfWorkspace'), 'OcrPdfWorkspace');
const PdfToMarkdownWorkspace = lazyNamed(() => import('./components/pdf/workspaces/PdfToMarkdownWorkspace'), 'PdfToMarkdownWorkspace');
const PdfToExcelWorkspace = lazyNamed(() => import('./components/pdf/workspaces/PdfToExcelWorkspace'), 'PdfToExcelWorkspace');
const RepairPdfWorkspace = lazyNamed(() => import('./components/pdf/workspaces/RepairPdfWorkspace'), 'RepairPdfWorkspace');
const PdfToPdfaWorkspace = lazyNamed(() => import('./components/pdf/workspaces/PdfToPdfaWorkspace'), 'PdfToPdfaWorkspace');
const EditPdfWorkspace = lazyNamed(() => import('./components/pdf/workspaces/EditPdfWorkspace'), 'EditPdfWorkspace');
const ExcelToPdfWorkspace = lazyNamed(() => import('./components/pdf/workspaces/ExcelToPdfWorkspace'), 'ExcelToPdfWorkspace');
const PdfToExcelXlsxWorkspace = lazyNamed(() => import('./components/pdf/workspaces/PdfToExcelXlsxWorkspace'), 'PdfToExcelXlsxWorkspace');
const PptxToPdfWorkspace = lazyNamed(() => import('./components/pdf/workspaces/PptxToPdfWorkspace'), 'PptxToPdfWorkspace');
const PdfToPptxWorkspace = lazyNamed(() => import('./components/pdf/workspaces/PdfToPptxWorkspace'), 'PdfToPptxWorkspace');
const CompressImageWorkspace = lazyNamed(() => import('./components/pdf/workspaces/CompressImageWorkspace'), 'CompressImageWorkspace');
const ResizeImageWorkspace = lazyNamed(() => import('./components/pdf/workspaces/ResizeImageWorkspace'), 'ResizeImageWorkspace');
const ConvertImageWorkspace = lazyNamed(() => import('./components/pdf/workspaces/ConvertImageWorkspace'), 'ConvertImageWorkspace');
const WatermarkImageWorkspace = lazyNamed(() => import('./components/pdf/workspaces/WatermarkImageWorkspace'), 'WatermarkImageWorkspace');

const StudioLoadingFallback: React.FC = () => (
  <div className="flex-1 flex flex-col items-center justify-center py-24 px-4 text-slate-500 dark:text-slate-400">
    <Loader2 className="w-8 h-8 animate-spin text-orange-500 mb-3" />
    <p className="text-xs font-semibold tracking-wide">Loading workstation...</p>
  </div>
);

import { uploadFile, checkHealth } from './api';
import { LoadedFile, ProcessingResult } from './types';
import { formatTime, formatFileSize } from './utils/formatters';
import {
  parseRouteFromLocation,
  syncRouteToUrl,
  syncDocumentSeo,
  RouteState,
  AudioTabKey,
  ViewMode,
  LegalPageKey,
} from './utils/router';
import { GUIDE_ARTICLES } from './components/editorial/guidesData';

type TabKey = 'trim' | 'convert' | 'video' | 'effects' | 'merge' | 'tags';

export function App() {
  // Parse initial route from URL once on mount (avoids reading ref during render)
  const [initialRoute] = useState<RouteState>(() => parseRouteFromLocation());

  // Navigation Router state
  const [viewMode, setViewMode] = useState<ViewMode>(initialRoute.viewMode);
  const [activePdfTool, setActivePdfTool] = useState<PdfToolKey>(initialRoute.pdfTool);
  const [activeCalc, setActiveCalc] = useState<CalculatorKey>(initialRoute.calcTool);
  const [activeImageTool, setActiveImageTool] = useState<ImageToolKey | undefined>(initialRoute.imageTool);
  const [activeGuideSlug, setActiveGuideSlug] = useState<string | undefined>(initialRoute.guideSlug);
  const [activeLegalPage, setActiveLegalPage] = useState<LegalPageKey>(initialRoute.legalPage || 'about');

  // Audio state
  const [currentFile, setCurrentFile] = useState<LoadedFile | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>(initialRoute.audioTab || 'trim');

  // Trimmer states
  const [startTime, setStartTime] = useState<number>(0);
  const [endTime, setEndTime] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [cutMode, setCutMode] = useState<'keep' | 'remove'>('keep');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [seekRequest, setSeekRequest] = useState<{ time: number; seq: number } | null>(null);

  // UI modal & server health states
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isRecorderOpen, setIsRecorderOpen] = useState<boolean>(false);
  const [lastResult, setLastResult] = useState<ProcessingResult | null>(null);
  const [serverOffline, setServerOffline] = useState<boolean>(false);

  const isServerBackedView =
    viewMode === 'audio' ||
    viewMode === 'video' ||
    (viewMode === 'pdf' && (activePdfTool === 'protect' || activePdfTool === 'unlock'));

  // Scoped server health check only when visiting server-backed studios
  useEffect(() => {
    if (!isServerBackedView) return;
    let cancelled = false;
    checkHealth()
      .then(() => {
        if (!cancelled) setServerOffline(false);
      })
      .catch(() => {
        if (!cancelled) setServerOffline(true);
      });
    return () => {
      cancelled = true;
    };
  }, [isServerBackedView]);

  // Listen to browser Back and Forward navigation buttons
  useEffect(() => {
    const handlePopState = () => {
      const nextRoute = parseRouteFromLocation();
      setViewMode(nextRoute.viewMode);
      setActivePdfTool(nextRoute.pdfTool);
      setActiveCalc(nextRoute.calcTool);
      setActiveImageTool(nextRoute.imageTool);
      setActiveGuideSlug(nextRoute.guideSlug);
      if (nextRoute.legalPage) {
        setActiveLegalPage(nextRoute.legalPage);
      }
      if (nextRoute.audioTab) {
        setActiveTab(nextRoute.audioTab as TabKey);
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const handleOpenHome = () => {
    if (syncRouteToUrl({ viewMode: 'home' })) return;
    setViewMode('home');
    setActivePdfTool('home');
    setActiveCalc('home');
    setActiveImageTool(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPdf = (specificTool: PdfToolKey = 'home') => {
    if (syncRouteToUrl({ viewMode: 'pdf', pdfTool: specificTool })) return;
    setViewMode('pdf');
    setActivePdfTool(specificTool);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAudio = (tab?: string) => {
    const validTab = tab && ['trim', 'convert', 'video', 'effects', 'merge', 'tags'].includes(tab)
      ? (tab as TabKey)
      : activeTab;
    if (syncRouteToUrl({ viewMode: 'audio', audioTab: validTab as AudioTabKey })) return;
    setViewMode('audio');
    if (tab && validTab) {
      setActiveTab(validTab);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCalc = (tool: CalculatorKey = 'home') => {
    if (syncRouteToUrl({ viewMode: 'calc', calcTool: tool })) return;
    setViewMode('calc');
    setActiveCalc(tool);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenImage = (tool?: ImageToolKey | null) => {
    const selected = tool || undefined;
    if (syncRouteToUrl({ viewMode: 'image', imageTool: selected })) return;
    setViewMode('image');
    setActiveImageTool(selected);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenVideo = () => {
    if (syncRouteToUrl({ viewMode: 'video' })) return;
    setViewMode('video');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMedia = () => {
    if (syncRouteToUrl({ viewMode: 'media' })) return;
    setViewMode('media');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenGuides = (slug?: string) => {
    if (syncRouteToUrl({ viewMode: 'guides', guideSlug: slug })) return;
    setViewMode('guides');
    setActiveGuideSlug(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLegal = (page: LegalPageKey) => {
    if (syncRouteToUrl({ viewMode: 'legal', legalPage: page })) return;
    setViewMode('legal');
    setActiveLegalPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSpaLink = (e: React.MouseEvent<HTMLAnchorElement>, action: () => void) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      action();
    }
  };

  const handleFileSelect = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const loaded = await uploadFile(file, (pct) => setUploadProgress(pct));
      setCurrentFile(loaded);
      setStartTime(0);
      setEndTime(loaded.probe.duration || 10);
      setCurrentTime(0);
      setIsPlaying(false);

      if (loaded.isVideo) {
        setActiveTab('video');
      } else {
        setActiveTab('trim');
      }
    } catch (err: any) {
      alert('Failed to upload and analyze file: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRangeChange = (s: number, e: number) => {
    setStartTime(s);
    setEndTime(e);
  };

  const handleProcessedResult = (result: ProcessingResult) => {
    setLastResult(result);
  };

  const handleLoadResultAsCurrent = (result: ProcessingResult) => {
    if (!currentFile) return;
    setCurrentFile({
      fileId: result.outputId,
      originalName: result.downloadName,
      size: result.probe.size,
      probe: result.probe,
      streamUrl: result.streamUrl,
      downloadUrl: result.downloadUrl,
      isVideo: false,
    });
    setStartTime(0);
    setEndTime(result.probe.duration || 10);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const audioTabs = [
    { id: 'trim', label: 'Trim & Cut', icon: Scissors, desc: 'Crop segments and fades' },
    { id: 'convert', label: 'Convert & Bitrate', icon: RefreshCw, desc: 'Format and kbps scaler' },
    { id: 'video', label: 'Video to Audio', icon: Film, desc: 'Extract video soundtrack' },
    { id: 'effects', label: 'Effects & Quality', icon: Sliders, desc: 'Pitch, tempo, EQ, 8D audio' },
    { id: 'merge', label: 'Merge Audio', icon: Layers, desc: 'Join multi-track sequence' },
    { id: 'tags', label: 'Tags & Info', icon: Tag, desc: 'Edit song ID3 metadata' },
  ];

  // Lookup active tool title for breadcrumb
  const currentPdfToolMeta = PDF_TOOLS.find((t) => t.key === activePdfTool);
  const currentCalcMeta = ALL_CALCULATORS.find((c) => c.key === activeCalc);
  const currentImageToolMeta = IMAGE_TOOLS.find((t) => t.key === activeImageTool);
  const currentGuideMeta = activeGuideSlug
    ? GUIDE_ARTICLES.find((g) => g.slug === activeGuideSlug)
    : undefined;

  // Sync canonical URL, page title, and meta description with active SPA view
  useEffect(() => {
    const activeMeta =
      viewMode === 'pdf' && activePdfTool !== 'home'
        ? currentPdfToolMeta
        : viewMode === 'calc' && activeCalc !== 'home'
        ? currentCalcMeta
        : viewMode === 'image' && activeImageTool
        ? currentImageToolMeta
        : undefined;

    const titleLabel =
      viewMode === 'guides' && currentGuideMeta
        ? currentGuideMeta.title
        : activeMeta
        ? 'title' in activeMeta
          ? activeMeta.title
          : activeMeta.name
        : undefined;

    const descLabel =
      viewMode === 'guides' && currentGuideMeta ? currentGuideMeta.summary : activeMeta?.shortDesc;

    syncDocumentSeo(
      {
        viewMode,
        pdfTool: activePdfTool,
        calcTool: activeCalc,
        imageTool: activeImageTool,
        audioTab: activeTab as AudioTabKey,
        guideSlug: activeGuideSlug,
        legalPage: activeLegalPage,
      },
      titleLabel,
      descLabel
    );
  }, [
    viewMode,
    activePdfTool,
    activeCalc,
    activeImageTool,
    activeTab,
    activeGuideSlug,
    activeLegalPage,
    currentPdfToolMeta,
    currentCalcMeta,
    currentImageToolMeta,
    currentGuideMeta,
  ]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-150">
      {/* Universal Studio Navigation */}
      <StudioNavbar
        currentView={viewMode}
        activePdfToolTitle={activePdfTool !== 'home' ? currentPdfToolMeta?.title : undefined}
        activeCalcTitle={activeCalc !== 'home' ? currentCalcMeta?.name : undefined}
        activeImageToolTitle={currentImageToolMeta?.title}
        onNavigateHome={handleOpenHome}
        onNavigatePdf={() => handleOpenPdf('home')}
        onNavigateVideo={() => handleOpenVideo()}
        onNavigateAudio={() => handleOpenAudio()}
        onNavigateMedia={() => handleOpenMedia()}
        onNavigateCalc={() => handleOpenCalc('home')}
        onNavigateImage={() => handleOpenImage()}
        onNavigateGuides={() => handleOpenGuides()}
        onNavigateAbout={() => handleOpenLegal('about')}
      />

      {/* VIEW 1: HOME HUB (Master Cards for PDF, Image, Media & Calculators) */}
      {viewMode === 'home' && (
        <main className="flex-1">
          <HomeHub
            onOpenPdf={(tool) => handleOpenPdf(tool || 'home')}
            onOpenVideo={() => handleOpenVideo()}
            onOpenAudio={(tab) => handleOpenAudio(tab)}
            onOpenMedia={() => handleOpenMedia()}
            onOpenCalc={(tool) => handleOpenCalc(tool || 'home')}
            onOpenImage={(tool) => handleOpenImage(tool)}
            onOpenGuide={(slug) => handleOpenGuides(slug)}
            onOpenLegal={(page) => handleOpenLegal(page)}
          />
        </main>
      )}

      {/* VIEW 7: GUIDES & TUTORIALS (Eagerly mounted outside Suspense to preserve SSR HTML) */}
      {viewMode === 'guides' && (
        <ErrorBoundary onResetHome={handleOpenHome}>
          <main className="flex-1">
            <GuidesHub
              activeSlug={activeGuideSlug}
              onSelectGuide={(slug?: string) => handleOpenGuides(slug)}
              onOpenStudio={(target: ViewMode) => {
                if (target === 'pdf') handleOpenPdf('home');
                else if (target === 'image') handleOpenImage();
                else if (target === 'audio') handleOpenAudio();
                else if (target === 'video') handleOpenVideo();
                else if (target === 'media') handleOpenMedia();
                else if (target === 'calc') handleOpenCalc('home');
                else handleOpenHome();
              }}
              onOpenTool={(studio, toolKey) => {
                if (studio === 'pdf') handleOpenPdf((toolKey as PdfToolKey) || 'home');
                else if (studio === 'image') handleOpenImage(toolKey as ImageToolKey | undefined);
                else if (studio === 'calc') handleOpenCalc((toolKey as CalculatorKey) || 'home');
                else if (studio === 'audio') handleOpenAudio();
                else if (studio === 'video') handleOpenVideo();
                else if (studio === 'media') handleOpenMedia();
                else handleOpenHome();
              }}
              onBackHome={handleOpenHome}
              onOpenLegal={handleOpenLegal}
            />
          </main>
        </ErrorBoundary>
      )}

      {/* VIEW 8: DEDICATED LEGAL & TRUST PAGES (Eagerly mounted outside Suspense) */}
      {viewMode === 'legal' && (
        <ErrorBoundary onResetHome={handleOpenHome}>
          <main className="flex-1">
            <LegalPages
              page={activeLegalPage}
              onSelectPage={(page: LegalPageKey) => handleOpenLegal(page)}
              onBackHome={handleOpenHome}
            />
          </main>
        </ErrorBoundary>
      )}

      {/* VIEW 9: 404 NOT FOUND (Never overwrites 404 with Homepage; zero ads) */}
      {viewMode === 'not-found' && (
        <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 mb-4">
            <span>HTTP 404</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Page Not Found
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
            The page you requested does not exist or may have moved. Choose one of our studios or browse our technical documentation below.
          </p>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3 text-left">
            <a
              href="/"
              onClick={(e) => handleSpaLink(e, handleOpenHome)}
              className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-500 transition-colors"
            >
              <Home className="w-4 h-4 text-orange-500 shrink-0" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">Home Dashboard</span>
            </a>
            <a
              href="/guides"
              onClick={(e) => handleSpaLink(e, () => handleOpenGuides())}
              className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">Technical Guides</span>
            </a>
            <a
              href="/pdf"
              onClick={(e) => handleSpaLink(e, () => handleOpenPdf('home'))}
              className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-500 transition-colors"
            >
              <FileText className="w-4 h-4 text-red-500 shrink-0" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">PDF Studio</span>
            </a>
            <a
              href="/image"
              onClick={(e) => handleSpaLink(e, () => handleOpenImage())}
              className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-colors"
            >
              <Camera className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">Image Studio</span>
            </a>
            <a
              href="/calc"
              onClick={(e) => handleSpaLink(e, () => handleOpenCalc('home'))}
              className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-500 transition-colors"
            >
              <Calculator className="w-4 h-4 text-orange-500 shrink-0" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">Calculators</span>
            </a>
            <a
              href="/audio"
              onClick={(e) => handleSpaLink(e, () => handleOpenAudio())}
              className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-colors"
            >
              <Music className="w-4 h-4 text-indigo-500 shrink-0" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">Audio Studio</span>
            </a>
          </div>
        </main>
      )}

      {viewMode !== 'home' && viewMode !== 'guides' && viewMode !== 'legal' && viewMode !== 'not-found' && (
        <ErrorBoundary onResetHome={handleOpenHome}>
          {serverOffline && isServerBackedView && (
            <div className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800 px-4 py-2 text-center text-xs text-amber-800 dark:text-amber-300 flex items-center justify-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>
                The media/encryption server is waking up or temporarily unreachable. Please retry in a few seconds — all browser-local PDF, Image, and Calculator tools remain available.
              </span>
            </div>
          )}
          {/* VIEW: MEDIA HUB (Unified Audio & Video Landing with Dedicated Cards) */}
          {viewMode === 'media' && (
        <main className="flex-1">
          <Suspense fallback={<StudioLoadingFallback />}>
            <MediaStudioHub
              onSelectVideo={() => handleOpenVideo()}
              onSelectAudio={(tab: string) => handleOpenAudio(tab as any)}
              onBackToHome={handleOpenHome}
            />
          </Suspense>
          <StudioEditorialGuide studio="media" onOpenGuide={handleOpenGuides} />
        </main>
      )}

      {/* VIEW 2: PDF WORKSTATION */}
      {viewMode === 'pdf' && (
        <main className="flex-1">
          {/* PDF Section Subheader */}
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-2.5 flex items-center justify-between">
            <a
              href="/"
              onClick={(e) => handleSpaLink(e, handleOpenHome)}
              className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home Dashboard</span>
            </a>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-red-700 bg-red-50 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800 px-3 py-1 rounded-full border border-red-200">
                PDF Toolkit
              </span>
            </div>
          </div>

          <Suspense fallback={<StudioLoadingFallback />}>
            {activePdfTool === 'home' && (
              <>
                <PdfHero />
                <PdfGrid
                  onSelectTool={(tool: PdfToolKey) => handleOpenPdf(tool)}
                />
              </>
            )}

            {activePdfTool === 'merge' && (
              <MergeWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'split' && (
              <SplitWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'compress' && (
              <CompressWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'organize' && (
              <OrganizeWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'rotate' && (
              <RotateWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'pdf-to-jpg' && (
              <PdfToJpgWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'jpg-to-pdf' && (
              <JpgToPdfWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'watermark' && (
              <WatermarkWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'page-numbers' && (
              <PageNumbersWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'protect' && (
              <ProtectWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'unlock' && (
              <UnlockWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'sign' && (
              <SignWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'pdf-to-word' && (
              <PdfToWordWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'word-to-pdf' && (
              <WordToPdfWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'crop' && (
              <CropPdfWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'redact' && (
              <RedactPdfWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'compare' && (
              <ComparePdfWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'html-to-pdf' && (
              <HtmlToPdfWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'scan-pdf' && (
              <ScanPdfWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'ocr-pdf' && (
              <OcrPdfWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'pdf-to-markdown' && (
              <PdfToMarkdownWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'pdf-to-excel' && (
              <PdfToExcelWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'repair-pdf' && (
              <RepairPdfWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'pdf-to-pdfa' && (
              <PdfToPdfaWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'edit-pdf' && (
              <EditPdfWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'excel-to-pdf' && (
              <ExcelToPdfWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'pdf-to-excel-xlsx' && (
              <PdfToExcelXlsxWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'pptx-to-pdf' && (
              <PptxToPdfWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'pdf-to-pptx' && (
              <PdfToPptxWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'compress-image' && (
              <CompressImageWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'resize-image' && (
              <ResizeImageWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'convert-image' && (
              <ConvertImageWorkspace onBack={() => handleOpenPdf('home')} />
            )}

            {activePdfTool === 'watermark-image' && (
              <WatermarkImageWorkspace onBack={() => handleOpenPdf('home')} />
            )}
          </Suspense>

          {activePdfTool === 'home' ? (
            <StudioEditorialGuide studio="pdf" onOpenGuide={handleOpenGuides} />
          ) : (
            currentPdfToolMeta && (
              <ToolEditorialCard
                studio="pdf"
                toolId={activePdfTool}
                toolName={currentPdfToolMeta.title}
                toolDescription={currentPdfToolMeta.shortDesc}
                onNavigateGuides={() => handleOpenGuides()}
                onOpenGuide={handleOpenGuides}
                onSelectTool={(_, slug) => handleOpenPdf(slug as PdfToolKey)}
              />
            )
          )}
        </main>
      )}

      {/* VIEW 3: AUDIO STUDIO WORKSTATION */}
      {viewMode === 'audio' && (
        <div className="flex-1 flex flex-col">
          {/* Audio Section Subheader */}
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
            <a
              href="/media"
              onClick={(e) => handleSpaLink(e, handleOpenMedia)}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back<span className="hidden sm:inline"> to Media Studio</span></span>
            </a>

            {/* Media Studio Dual Switcher */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <a
                href="/video"
                onClick={(e) => handleSpaLink(e, () => handleOpenVideo())}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-white/60 dark:hover:bg-slate-700 transition-all"
              >
                <Film className="w-3.5 h-3.5 text-rose-500" />
                <span>Video Editor</span>
              </a>
              <a
                href="/audio"
                aria-current="page"
                onClick={(e) => handleSpaLink(e, () => handleOpenAudio())}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
              >
                <Music className="w-3.5 h-3.5 text-indigo-500" />
                <span>Audio Editor</span>
              </a>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800 px-2.5 py-1 rounded-full border border-indigo-200 hidden sm:inline-block">
                Studio Audio Suite
              </span>
            </div>
          </div>

          <Suspense fallback={null}>
            <Header
              onOpenRecorder={() => setIsRecorderOpen(true)}
              onNewFile={() => {
                setIsPlaying(false);
                setCurrentFile(null);
              }}
              hasFile={!!currentFile}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying(!isPlaying)}
              onRewind={() => setSeekRequest((prev) => ({ time: startTime, seq: (prev?.seq || 0) + 1 }))}
              currentTime={currentTime}
              duration={currentFile ? currentFile.probe.duration : 0}
            />
          </Suspense>

          <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
            {!currentFile ? (
              <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full pt-4">
                <Suspense fallback={<StudioLoadingFallback />}>
                  <FileDropzone
                    onFileSelected={handleFileSelect}
                    isLoading={isUploading}
                    uploadProgress={uploadProgress}
                  />
                </Suspense>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-2xl flex flex-col gap-2 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                      <RefreshCw className="w-4 h-4" />
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Universal Format Converter
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Convert between MP3, WAV, FLAC, AAC, OPUS, OGG, and M4A with precision 32k - 320k kbps scaling.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-2xl flex flex-col gap-2 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                      <Scissors className="w-4 h-4" />
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Precision Waveform Trimmer
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Interactive visual waveform editor with dual region markers, millisecond zoom, and fade in/out.
                    </p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-2xl flex flex-col gap-2 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                    <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold">
                      <Film className="w-4 h-4" />
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Video Soundtrack Extractor
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Drop MP4, MKV, MOV, or WebM video to isolate and extract pristine audio directly.
                    </p>
                  </div>
                </div>
                <StudioEditorialGuide studio="audio" onOpenGuide={handleOpenGuides} />
              </div>
            ) : (
              <Suspense fallback={<StudioLoadingFallback />}>
                <div className="flex flex-col gap-6">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-100/60 dark:border-indigo-800/60">
                        <FileAudio className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate" title={currentFile.originalName}>
                            {currentFile.originalName}
                          </h2>
                          <span className="text-[10px] font-mono uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md font-semibold shrink-0">
                            {currentFile.probe.formatName || 'AUDIO'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                          <span>{formatFileSize(currentFile.size)}</span>
                          <span>•</span>
                          <span>{formatTime(currentFile.probe.duration)}</span>
                          <span>•</span>
                          <span>{currentFile.probe.bitRate ? `${Math.round(currentFile.probe.bitRate)} kbps` : 'VBR'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <label className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold px-3 py-1.5 rounded-lg text-xs cursor-pointer transition-colors">
                        Replace File
                        <input
                          type="file"
                          accept="audio/*,video/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleFileSelect(e.target.files[0]);
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <WaveformEditor
                    audioUrl={currentFile.streamUrl}
                    duration={currentFile.probe.duration}
                    startTime={startTime}
                    endTime={endTime}
                    onCurrentTimeChange={setCurrentTime}
                    onRangeChange={handleRangeChange}
                    cutMode={cutMode}
                    isPlaying={isPlaying}
                    onPlayStateChange={setIsPlaying}
                    seekRequest={seekRequest}
                  />

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200/80 dark:border-slate-800 no-scrollbar scrollbar-none">
                    {audioTabs.map((tab) => {
                      const Icon = tab.icon;
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => {
                            setActiveTab(tab.id as TabKey);
                            syncRouteToUrl({ viewMode: 'audio', audioTab: tab.id as AudioTabKey }, true);
                          }}
                          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs whitespace-nowrap transition-all ${
                            isActive
                              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200/90 dark:border-slate-700 font-bold'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`} />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="transition-all duration-200">
                    {activeTab === 'trim' && (
                      <TrimmerTab
                        key={currentFile.fileId}
                        currentFile={currentFile}
                        startTime={startTime}
                        endTime={endTime}
                        currentTime={currentTime}
                        onRangeChange={handleRangeChange}
                        cutMode={cutMode}
                        onCutModeChange={setCutMode}
                        onProcessed={handleProcessedResult}
                      />
                    )}

                    {activeTab === 'convert' && (
                      <ConverterTab
                        key={currentFile.fileId}
                        currentFile={currentFile}
                        onProcessed={handleProcessedResult}
                      />
                    )}

                    {activeTab === 'video' && (
                      <VideoToAudioTab
                        key={currentFile.fileId}
                        currentFile={currentFile}
                        onProcessed={handleProcessedResult}
                        onUploadNewVideo={handleFileSelect}
                      />
                    )}

                    {activeTab === 'effects' && (
                      <EffectsTab
                        key={currentFile.fileId}
                        currentFile={currentFile}
                        onProcessed={handleProcessedResult}
                      />
                    )}

                    {activeTab === 'merge' && (
                      <MergerTab
                        key={currentFile.fileId}
                        currentFile={currentFile}
                        onProcessed={handleProcessedResult}
                      />
                    )}

                    {activeTab === 'tags' && (
                      <TagEditorTab
                        key={currentFile.fileId}
                        currentFile={currentFile}
                        onProcessed={handleProcessedResult}
                      />
                    )}
                  </div>
                </div>
              </Suspense>
            )}
          </main>

          <Suspense fallback={null}>
            <RecorderModal
              isOpen={isRecorderOpen}
              onClose={() => setIsRecorderOpen(false)}
              onRecordingComplete={handleFileSelect}
            />

            <ResultModal
              result={lastResult}
              onClose={() => setLastResult(null)}
              onLoadAsCurrent={handleLoadResultAsCurrent}
            />
          </Suspense>
        </div>
      )}

      {/* VIEW 4: CALCULATOR WORKSTATION */}
      {viewMode === 'calc' && (
        <main className="flex-1">
          {/* Calculator Subheader Bar */}
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-2.5 flex items-center justify-between">
            <a
              href={activeCalc !== 'home' ? '/calc' : '/'}
              onClick={(e) =>
                handleSpaLink(e, () => {
                  if (activeCalc !== 'home') handleOpenCalc('home');
                  else handleOpenHome();
                })
              }
              className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{activeCalc !== 'home' ? 'Back to All Calculators' : 'Back to Home Dashboard'}</span>
            </a>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-orange-700 bg-orange-50 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800 px-3 py-1 rounded-full border border-orange-200">
                Calculator Studio
              </span>
            </div>
          </div>

          <Suspense fallback={<StudioLoadingFallback />}>
            <CalculatorHub
              activeCalc={activeCalc}
              onSelectCalc={(key: CalculatorKey) => handleOpenCalc(key)}
              onOpenDisclaimer={() => handleOpenLegal('disclaimer')}
            />
          </Suspense>
          <StudioEditorialGuide
            studio="calc"
            onOpenGuide={handleOpenGuides}
            calcTool={activeCalc !== 'home' ? activeCalc : undefined}
            toolName={activeCalc !== 'home' ? currentCalcMeta?.name : undefined}
            toolDescription={activeCalc !== 'home' ? currentCalcMeta?.shortDesc : undefined}
            onSelectTool={(_, slug) => handleOpenCalc(slug as CalculatorKey)}
          />
        </main>
      )}

      {/* VIEW 5: IMAGE STUDIO WORKSTATION */}
      {viewMode === 'image' && (
        <main className="flex-1">
          {/* Image Subheader Bar */}
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-2.5 flex items-center justify-between">
            <a
              href={activeImageTool ? '/image' : '/'}
              onClick={(e) =>
                handleSpaLink(e, () => {
                  if (activeImageTool) handleOpenImage(undefined);
                  else handleOpenHome();
                })
              }
              className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{activeImageTool ? 'Back to All Image Tools' : 'Back to Home Dashboard'}</span>
            </a>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 px-3 py-1 rounded-full border border-emerald-200">
                Image Studio
              </span>
            </div>
          </div>

          <Suspense fallback={<StudioLoadingFallback />}>
            <ImageStudioHub
              initialTool={activeImageTool}
              onSelectTool={(tool: ImageToolKey | null) => handleOpenImage(tool)}
              onBackToHome={handleOpenHome}
            />
          </Suspense>
          {!activeImageTool ? (
            <StudioEditorialGuide studio="image" onOpenGuide={handleOpenGuides} />
          ) : (
            currentImageToolMeta && (
              <ToolEditorialCard
                studio="image"
                toolId={activeImageTool}
                toolName={currentImageToolMeta.title}
                toolDescription={currentImageToolMeta.shortDesc}
                onNavigateGuides={() => handleOpenGuides()}
                onOpenGuide={handleOpenGuides}
                onSelectTool={(_, slug) => handleOpenImage(slug as ImageToolKey)}
              />
            )
          )}
        </main>
      )}

      {/* VIEW 6: VIDEO STUDIO WORKSTATION */}
      {viewMode === 'video' && (
        <main className="flex-1">
          {/* Video Subheader Bar */}
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-2.5 flex items-center justify-between">
            <a
              href="/media"
              onClick={(e) => handleSpaLink(e, handleOpenMedia)}
              className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Media Studio</span>
            </a>

            {/* Media Studio Dual Switcher */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <a
                href="/video"
                aria-current="page"
                onClick={(e) => handleSpaLink(e, () => handleOpenVideo())}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs"
              >
                <Film className="w-3.5 h-3.5 text-rose-500" />
                <span>Video Editor</span>
              </a>
              <a
                href="/audio"
                onClick={(e) => handleSpaLink(e, () => handleOpenAudio())}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white/60 dark:hover:bg-slate-700 transition-all"
              >
                <Music className="w-3.5 h-3.5 text-indigo-500" />
                <span>Audio Editor</span>
              </a>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-rose-700 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800 px-2.5 py-1 rounded-full border border-rose-200 hidden sm:inline-block">
                Pro Video Suite
              </span>
            </div>
          </div>

          <Suspense fallback={<StudioLoadingFallback />}>
            <VideoStudioHub onBack={handleOpenMedia} />
          </Suspense>
          <StudioEditorialGuide studio="video" onOpenGuide={handleOpenGuides} />
        </main>
      )}
        </ErrorBoundary>
      )}

      {/* Universal Studio Footer */}
      <StudioFooter
        onSelectPdfTool={(tool) => handleOpenPdf(tool)}
        onOpenMedia={() => handleOpenMedia()}
        onOpenVideo={() => handleOpenVideo()}
        onOpenAudio={(tab) => handleOpenAudio(tab)}
        onOpenCalc={(tool) => handleOpenCalc(tool)}
        onOpenImage={(tool) => handleOpenImage(tool)}
        onNavigateHome={handleOpenHome}
        onOpenGuides={(slug) => handleOpenGuides(slug)}
        onOpenLegal={(page) => handleOpenLegal(page)}
      />
    </div>
  );
}

export default App;
