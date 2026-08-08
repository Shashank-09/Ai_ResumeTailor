"use client";

import React from "react";
import { ResumeChange } from "@/types/changes";
import { PDFPageData } from "@/types/pdf";

interface AiHighlightLayerProps {
  pageData: PDFPageData;
  scale: number;
  changes: ResumeChange[];
  selectedChangeId: string | null;
  onSelectChange: (id: string) => void;
}

export const AiHighlightLayer: React.FC<AiHighlightLayerProps> = ({
  pageData,
  scale,
  changes,
  selectedChangeId,
  onSelectChange,
}) => {
  // Filter changes for this page
  const pageChanges = changes.filter(
    (c) => c.match && c.match.page === pageData.pageNumber
  );

  return (
    <div
      className="absolute top-0 left-0 pointer-events-none w-full h-full z-10"
      style={{
        width: pageData.width * scale,
        height: pageData.height * scale,
      }}
    >
      {pageChanges.map((change) => {
        if (!change.match) return null;

        const { x, y, width, height } = change.match;
        const isSelected = selectedChangeId === change.id;
        const isAccepted = change.status === "accepted";
        const isRejected = change.status === "rejected";

        if (isRejected) return null;

        // Viewport scale mapping (Inverting PDF bottom-left Y to Viewport top-left Y)
        const vx = x * scale;
        const vy = (pageData.height - y - height) * scale;
        const vw = Math.max(width * scale, 50);
        const vh = Math.max(height * scale, 14);

        // Highlight styles: NO text rendered inside PDF coordinate system
        let highlightStyle =
          "border-2 border-amber-400/80 bg-amber-400/15 hover:bg-amber-400/30";
        if (isAccepted) {
          highlightStyle =
            "border-2 border-emerald-500/80 bg-emerald-500/15 hover:bg-emerald-500/30";
        }

        return (
          <button
            key={change.id}
            type="button"
            onClick={() => onSelectChange(change.id)}
            className={`absolute pointer-events-auto cursor-pointer rounded transition-all duration-150 ${highlightStyle} ${
              isSelected
                ? "ring-4 ring-indigo-500 ring-offset-1 shadow-lg z-30 scale-[1.01]"
                : ""
            }`}
            style={{
              left: `${vx - 1}px`,
              top: `${vy - 1}px`,
              width: `${vw + 2}px`,
              height: `${vh + 2}px`,
            }}
            aria-label={`View suggested change: ${change.reason}`}
            title={`Click to view suggestion: ${change.reason}`}
          >
            {isSelected && (
              <span className="absolute -top-5 left-0 bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded font-mono shadow whitespace-nowrap z-40 pointer-events-none">
                {isAccepted ? "🟢 Accepted" : "🟡 Selected Suggestion"}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
