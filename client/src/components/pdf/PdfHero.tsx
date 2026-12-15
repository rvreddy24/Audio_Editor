import React from 'react';
import { useTheme } from '../../context/ThemeContext';

export const PdfHero: React.FC = () => {
  const { isDark } = useTheme();
  return (
    <section className="pt-8 pb-5 px-4 sm:px-6 lg:px-8 text-center max-w-4xl mx-auto">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-semibold mb-3 shadow-2xs border border-slate-200 dark:border-slate-800">
        <img src={isDark ? '/rv-logo-dark.png' : '/rv-logo.png'} alt="logo" className="w-4 h-4 object-contain" />
        <span>rajvarshith<span className="text-orange-500 font-bold">.com</span> Toolkit</span>
      </div>
      <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
        Complete PDF Toolkit at Your Fingertips
      </h1>
      <p className="mt-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
        Fast, privacy-focused, and <span className="font-bold text-red-600">100% FREE</span>! Merge,
        split, compress, convert, rotate, protect, and watermark PDFs — with 31 tools running locally in your browser and AES-256 encryption/authorized decryption over HTTPS.
      </p>
    </section>
  );
};
