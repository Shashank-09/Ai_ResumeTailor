"use client";

import React, { useState } from "react";
import { PDFPageData } from "@/types/pdf";
import { ResumeChange } from "@/types/changes";
import { PdfPage } from "./PdfPage";
import { ZoomIn, ZoomOut, RotateCcw, Download } from "lucide-react";

interface PdfViewerProps {
  arrayBuffer: ArrayBuffer;
  pagesData: PDFPageData[];
  changes: ResumeChange[];
  selectedChangeId: string | null;
  onSelectChange: (id: string) => void;
  onDownload: () => void;
  isDownloading?: boolean;
}

export const PdfViewer: React.FC<PdfViewerProps> = ({
  arrayBuffer,
  pagesData,
  changes,
  selectedChangeId,
  onSelectChange,
  onDownload,
  isDownloading = false,
}) => {
  const [zoom, setZoom] = useState(0.85);

  const zoomIn = () => setZoom((prev) => Math.min(1.5, prev + 0.15));
  const zoomOut = () => setZoom((prev) => Math.max(0.4, prev - 0.15));
  const resetZoom = () => setZoom(0.85);

  const acceptedCount = changes.filter((c) => c.status === "accepted").length;

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* Top Controls Bar */}
      <div className="flex items-center justify-between px-5 py-3 bg-slate-950/80 backdrop-blur border-b border-slate-800 text-slate-200 select-none">
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-900 rounded-lg p-1 border border-slate-800">
            <button
              onClick={zoomOut}
              className="p-1.5 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-3 text-xs font-mono font-semibold min-w-[50px] text-center text-indigo-400">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={zoomIn}
              className="p-1.5 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={resetZoom}
              className="p-1.5 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white ml-1 border-l border-slate-800"
              title="Reset Zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="text-xs text-slate-400 hidden sm:inline">
            {pagesData.length} {pagesData.length === 1 ? "Page" : "Pages"} (Resume Preview)
          </span>
        </div>

        <div className="flex items-center gap-3">
          {acceptedCount > 0 && (
            <span className="text-xs px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {acceptedCount} Changes Accepted
            </span>
          )}

          <button
            onClick={onDownload}
            disabled={isDownloading}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white rounded-lg font-medium text-xs shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {isDownloading ? "Generating PDF..." : "Download Tailored PDF"}
          </button>
        </div>
      </div>

      {/* PDF Document Canvas Viewport */}
      <div className="flex-1 overflow-auto p-6 flex flex-col items-center custom-scrollbar bg-slate-950/40">
        {pagesData.map((pageData) => (
          <PdfPage
            key={pageData.pageNumber}
            arrayBuffer={arrayBuffer}
            pageData={pageData}
            scale={zoom}
            changes={changes}
            selectedChangeId={selectedChangeId}
            onSelectChange={onSelectChange}
          />
        ))}
      </div>
    </div>
  );
};
