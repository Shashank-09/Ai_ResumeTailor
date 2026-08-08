"use client";

import React from "react";
import { ResumeChange } from "@/types/changes";
import { PDFPageData } from "@/types/pdf";

interface AiOverlayProps {
  pageData: PDFPageData;
  scale: number;
  changes: ResumeChange[];
  selectedChangeId: string | null;
  onSelectChange: (id: string) => void;
}

export const AiOverlay: React.FC<AiOverlayProps> = ({
  pageData,
  scale,
  changes,
  selectedChangeId,
  onSelectChange,
}) => {
  // Filter changes relevant to this page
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

        const { x, y, width, height, matchedItems } = change.match;
        const isSelected = selectedChangeId === change.id;

        // Viewport scale mapping
        const vx = x * scale;
        // Invert PDF Y coordinate (bottom-left) to Viewport Y coordinate (top-left)
        const vy = (pageData.height - y - height) * scale;
        const vw = Math.max(width * scale, 70);
        const vh = Math.max(height * scale, 16);

        const baseFontSize = matchedItems[0]?.fontSize || height || 11;
        const scaledFontSize = Math.max(9, Math.round(baseFontSize * scale));

        // 1. Accepted State: Cover original text with opaque white box & show suggested replacement
        if (change.status === "accepted") {
          return (
            <div
              key={change.id}
              onClick={() => onSelectChange(change.id)}
              className={`absolute pointer-events-auto cursor-pointer rounded bg-white text-slate-900 border-l-4 border-emerald-500 shadow-md transition-all duration-200 z-20 ${
                isSelected
                  ? "ring-4 ring-indigo-500 ring-offset-1 scale-[1.01] shadow-xl z-30"
                  : "hover:shadow-lg hover:border-emerald-600"
              }`}
              style={{
                left: `${vx - 2}px`,
                top: `${vy - 2}px`,
                minWidth: `${vw + 4}px`,
                minHeight: `${vh + 4}px`,
                padding: "2px 6px",
              }}
              title="Accepted Change (Click to select)"
            >
              {/* Green indicator badge */}
              <div className="absolute -top-5 left-0 bg-emerald-700 text-white text-[9px] font-bold px-1.5 py-0.2 rounded font-mono shadow whitespace-nowrap">
                🟢 Accepted
              </div>

              <span
                className="block font-sans font-semibold text-slate-900 leading-tight bg-emerald-50/90 rounded px-1"
                style={{ fontSize: `${scaledFontSize}px` }}
              >
                {change.suggestedText}
              </span>
            </div>
          );
        }

        // 2. Rejected State: Dimmed indicator
        if (change.status === "rejected") {
          return (
            <div
              key={change.id}
              onClick={() => onSelectChange(change.id)}
              className={`absolute pointer-events-auto cursor-pointer rounded border border-dashed border-rose-400/50 bg-rose-500/10 opacity-30 hover:opacity-100 transition-all ${
                isSelected ? "ring-2 ring-rose-500 opacity-100" : ""
              }`}
              style={{
                left: `${vx}px`,
                top: `${vy}px`,
                width: `${vw}px`,
                height: `${vh}px`,
              }}
              title="Rejected Change (Click to review)"
            >
              <div className="absolute -top-5 left-0 bg-rose-800 text-white text-[9px] px-1 py-0.2 rounded font-mono">
                🔴 Rejected
              </div>
            </div>
          );
        }

        // 3. Pending State: Yellow highlight callout box
        return (
          <div
            key={change.id}
            onClick={() => onSelectChange(change.id)}
            className={`absolute pointer-events-auto cursor-pointer rounded transition-all duration-200 border-2 bg-amber-300/35 border-amber-500 text-amber-950 ${
              isSelected
                ? "ring-4 ring-indigo-500 ring-offset-1 shadow-xl z-30 scale-[1.02] bg-amber-300/50"
                : "hover:bg-amber-300/50 hover:brightness-95"
            }`}
            style={{
              left: `${vx}px`,
              top: `${vy}px`,
              width: `${vw}px`,
              height: `${vh}px`,
            }}
            title={`Pending Change: ${change.reason}`}
          >
            <div className="absolute -top-5 left-0 bg-amber-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded font-mono shadow whitespace-nowrap">
              🟡 Pending Suggestion
            </div>
          </div>
        );
      })}
    </div>
  );
};
