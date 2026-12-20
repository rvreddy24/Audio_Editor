import React from 'react';
import { Mic, Plus, Play, Pause, RotateCcw } from 'lucide-react';
import { formatTime } from '../utils/formatters';
import { useTheme } from '../context/ThemeContext';

interface HeaderProps {
  onOpenRecorder: () => void;
  onNewFile: () => void;
  hasFile: boolean;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  onRewind?: () => void;
  currentTime?: number;
  duration?: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenRecorder,
  onNewFile,
  hasFile,
  isPlaying = false,
  onTogglePlay,
  onRewind,
  currentTime = 0,
  duration = 0,
}) => {
  const { isDark } = useTheme();
  return (
    <header className="border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5 shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center shrink-0">
            <img src={isDark ? '/rv-logo-dark.png' : '/rv-logo.png'} alt="rajvarshith.com logo" className="w-full h-full object-contain" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white m-0 p-0 font-sans leading-snug">
                Audio Studio &amp; Format Converter
              </h1>
              <span className="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/70 text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
                FFmpeg Audio Workstation
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 m-0 p-0 font-normal">
              Waveform trimmer, bitrate converter, effects, track merger &amp; ID3 metadata editor
            </p>
          </div>
        </div>

        {/* Center Transport & Timecode Readout (When active file loaded) */}
        {hasFile && (
          <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-1.5 rounded-xl shadow-xs">
            {onTogglePlay && onRewind && (
              <div className="flex items-center gap-1.5 pr-3 border-r border-slate-200 dark:border-slate-700">
                <button
                  onClick={onRewind}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors"
                  title="Rewind to In-point"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={onTogglePlay}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                    isPlaying
                      ? 'bg-amber-500 hover:bg-amber-600 text-white'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                  }`}
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 font-mono text-sm">
              <span className="font-semibold text-slate-900 dark:text-white">{formatTime(currentTime)}</span>
              <span className="text-slate-400">/</span>
              <span className="text-slate-500 dark:text-slate-400 font-medium">{formatTime(duration)}</span>
            </div>
          </div>
        )}

        {/* Right Navigation Actions */}
        <div className="flex items-center gap-2.5">
          {/* Record Microphone Button */}
          <button
            onClick={onOpenRecorder}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
          >
            <Mic className="w-3.5 h-3.5 text-rose-600" />
            <span>Record Mic</span>
          </button>

          {/* New Session Button */}
          {hasFile && (
            <button
              onClick={onNewFile}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Session</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
