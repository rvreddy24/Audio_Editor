import React, { useState } from 'react';
import {
  Download,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  Wrench,
  FileText,
} from 'lucide-react';
import { PdfDropzone } from '../PdfDropzone';
import { parsePdfFile, repairPdf, downloadBytes, getBufferFromFile, PdfFileInfo } from '../../../utils/pdfOperations';

interface RepairPdfWorkspaceProps {
  onBack: () => void;
}

export const RepairPdfWorkspace: React.FC<RepairPdfWorkspaceProps> = ({ onBack }) => {
  const [file, setFile] = useState<PdfFileInfo | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [repairedBytes, setRepairedBytes] = useState<Uint8Array | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileSelected = async (files: File[]) => {
    if (files.length > 0) {
      const selected = files[0];
      setErrorMsg(null);
      if (selected.size === 0) {
        setErrorMsg('The selected PDF file is empty (0 bytes) and cannot be repaired.');
        return;
      }
      try {
        const parsed = await parsePdfFile(selected);
        setFile(parsed);
        setRepairedBytes(null);
      } catch {
        // Damaged PDFs often fail strict pre-parsing; allow raw bytes to reach repairPdf()
        const data = await selected.arrayBuffer();
        setFile({
          id: `${Date.now()}-damaged`,
          file: selected,
          name: selected.name,
          size: selected.size,
          pageCount: 1,
          data,
        });
        setRepairedBytes(null);
      }
    }
  };

  const handleRepair = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const buf = await getBufferFromFile(file);
      const repaired = await repairPdf(buf);
      setRepairedBytes(repaired);
      downloadBytes(repaired, `repaired_${file.name}`);
      setIsDone(true);
    } catch (err: any) {
      alert(err.message || 'Failed to repair PDF');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All PDF Tools</span>
        </button>
      </div>

      <div className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Repair PDF
        </h1>
        <p className="mt-2 text-sm text-slate-500 max-w-xl mx-auto">
          Repair damaged or corrupted PDF files and recover data from malformed syntax.
        </p>
      </div>

      {errorMsg && (
        <div className="max-w-3xl mx-auto mb-6 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl px-4 py-3 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {!file ? (
        <PdfDropzone
          onFilesSelected={handleFileSelected}
          multiple={false}
          title="Select damaged PDF file"
          buttonLabel="Select PDF file"
        />
      ) : isDone ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-xl mx-auto shadow-sm flex flex-col items-center gap-6 animate-in zoom-in-95 duration-200">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">PDF successfully repaired!</h2>
            <p className="text-xs text-slate-500 mt-1">Cross-reference table and streams have been rebuilt.</p>
          </div>
          {repairedBytes && (
            <button
              onClick={() => downloadBytes(repairedBytes, `repaired_${file.name}`)}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-8 py-3.5 rounded-2xl text-sm shadow-md flex items-center gap-2.5 transition-all hover:scale-102"
            >
              <Download className="w-4 h-4" />
              <span>Download repaired PDF again</span>
            </button>
          )}
          <button
            onClick={() => {
              setFile(null);
              setIsDone(false);
              setRepairedBytes(null);
            }}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            Repair another file
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-8 flex flex-col items-center justify-center">
            <div className="w-56 h-[304px] bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden flex items-center justify-center shadow-sm">
              {file.previewUrl ? (
                <img src={file.previewUrl} alt="Preview" className="h-full object-contain" />
              ) : (
                <FileText className="w-20 h-20 text-slate-300" />
              )}
            </div>
            <h3 className="mt-4 font-bold text-slate-900 text-sm truncate max-w-sm">{file.name}</h3>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between gap-5 shadow-xs">
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Wrench className="w-4 h-4 text-orange-500" />
                Recovery Options
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Reconstructs corrupted cross-reference tables, parses catalog headers, and regenerates valid stream descriptors to restore document readability.
              </p>
            </div>

            <button
              disabled={isProcessing}
              onClick={handleRepair}
              className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold py-4 rounded-2xl text-sm shadow-md transition-all hover:scale-102 flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Repairing PDF...</span>
                </>
              ) : (
                <span>Repair PDF Document →</span>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
