"use client";

import React, { useState } from "react";
import { ResumeChange } from "@/types/changes";
import { PDFPageData, PDFTextItem } from "@/types/pdf";

interface PdfTextEditorLayerProps {
  pageData: PDFPageData;
  scale: number;
  changes: ResumeChange[];
  selectedChangeId: string | null;
  onSelectChange: (id: string) => void;
  onUpdateChangeText: (id: string, newText: string) => void;
}

export const PdfTextEditorLayer: React.FC<PdfTextEditorLayerProps> = ({
  pageData,
  scale,
  changes,
  selectedChangeId,
  onSelectChange,
  onUpdateChangeText,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);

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
        const isEditing = editingId === change.id;

        // Viewport scale mapping (Inverting PDF bottom-left origin to Viewport top-left origin)
        const vx = x * scale;
        const vy = (pageData.height - y - height) * scale;
        const vw = Math.max(width * scale, 70);
        const vh = Math.max(height * scale, 16);

        const baseFontSize = matchedItems[0]?.fontSize || height || 11;
        const scaledFontSize = Math.max(9, Math.round(baseFontSize * scale));

        const isAccepted = change.status === "accepted";
        const currentText = isAccepted ? change.suggestedText : change.originalText;

        // In-Place Inline Text Editor when accepted or being edited
        if (isAccepted || isEditing) {
          return (
            <div
              key={change.id}
              onClick={() => onSelectChange(change.id)}
              onDoubleClick={() => setEditingId(change.id)}
              className={`absolute pointer-events-auto bg-white rounded shadow-sm border transition-all duration-150 z-20 ${
                isSelected
                  ? "border-emerald-500 ring-2 ring-emerald-500/40 z-30"
                  : "border-slate-300 hover:border-emerald-400"
              }`}
              style={{
                left: `${vx - 2}px`,
                top: `${vy - 2}px`,
                minWidth: `${vw + 4}px`,
                minHeight: `${vh + 4}px`,
                padding: "2px 4px",
              }}
              title="Double click to edit text directly on PDF"
            >
              {isEditing ? (
                <textarea
                  autoFocus
                  rows={2}
                  value={change.suggestedText}
                  onChange={(e) => onUpdateChangeText(change.id, e.target.value)}
                  onBlur={() => setEditingId(null)}
                  className="w-full h-full bg-emerald-50/90 text-slate-900 border-none outline-none font-sans font-medium resize-none leading-tight p-0"
                  style={{ fontSize: `${scaledFontSize}px` }}
                />
              ) : (
                <div
                  className="font-sans font-semibold text-slate-900 leading-tight bg-emerald-50/80 rounded px-1"
                  style={{ fontSize: `${scaledFontSize}px` }}
                >
                  {change.suggestedText}
                </div>
              )}
            </div>
          );
        }

        // Pending state: Interactive highlight indicating proposed change location
        return (
          <div
            key={change.id}
            onClick={() => onSelectChange(change.id)}
            className={`absolute pointer-events-auto cursor-pointer rounded border-2 transition-all duration-150 ${
              isSelected
                ? "bg-amber-300/45 border-indigo-500 ring-4 ring-indigo-500/40 z-30 shadow-lg scale-[1.01]"
                : "bg-amber-300/30 border-amber-500 hover:bg-amber-300/50"
            }`}
            style={{
              left: `${vx}px`,
              top: `${vy}px`,
              width: `${vw}px`,
              height: `${vh}px`,
            }}
            title={`Click to review suggestion: ${change.reason}`}
          >
            {isSelected && (
              <div className="absolute -top-6 left-0 bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded font-mono shadow whitespace-nowrap z-40">
                ✨ Selected Suggestion
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
