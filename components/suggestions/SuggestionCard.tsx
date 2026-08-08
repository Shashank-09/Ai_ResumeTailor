"use client";

import React, { useState } from "react";
import { ResumeChange } from "@/types/changes";
import { Check, X, Sparkles, AlertTriangle, ArrowRight } from "lucide-react";

interface SuggestionCardProps {
  change: ResumeChange;
  isSelected: boolean;
  onSelect: () => void;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  onFixWithAi?: (id: string, originalText: string, suggestedText: string) => Promise<void>;
}

export const SuggestionCard: React.FC<SuggestionCardProps> = ({
  change,
  isSelected,
  onSelect,
  onAccept,
  onReject,
  onFixWithAi,
}) => {
  const [isFixing, setIsFixing] = useState(false);

  const handleFixWithAi = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onFixWithAi) return;
    setIsFixing(true);
    try {
      await onFixWithAi(change.id, change.originalText, change.suggestedText);
    } finally {
      setIsFixing(false);
    }
  };

  const confidencePercent = Math.round(change.confidence * 100);

  return (
    <div
      onClick={onSelect}
      className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
        isSelected
          ? "bg-slate-800/90 border-indigo-500/80 shadow-lg ring-1 ring-indigo-500/50"
          : "bg-slate-900/60 border-slate-800 hover:bg-slate-850 hover:border-slate-700"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            {change.section || "Experience"}
          </span>
          <span className="text-xs font-mono text-slate-400">
            {confidencePercent}% Confidence
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {change.status === "accepted" && (
            <span className="text-xs px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded font-medium">
              Accepted
            </span>
          )}
          {change.status === "rejected" && (
            <span className="text-xs px-2 py-0.5 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded font-medium">
              Rejected
            </span>
          )}
        </div>
      </div>

      {/* Comparison View */}
      <div className="space-y-2 mb-3 text-xs">
        <div className="p-2.5 rounded-lg bg-rose-950/20 border border-rose-900/30 text-rose-200/90">
          <span className="text-[10px] font-bold uppercase tracking-wide text-rose-400/80 block mb-1">
            Original Text
          </span>
          <p className="line-through decoration-rose-400/50 font-mono text-[11px]">
            {change.originalText}
          </p>
        </div>

        <div className="flex justify-center text-slate-500 my-0.5">
          <ArrowRight className="w-3.5 h-3.5 rotate-90" />
        </div>

        <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-900/30 text-emerald-200/90">
          <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-400/80 block mb-1">
            Suggested Replacement
          </span>
          <p className="font-mono text-[11px] leading-relaxed">
            {change.suggestedText}
          </p>
        </div>
      </div>

      {/* Rationale */}
      <p className="text-xs text-slate-400 mb-4 leading-relaxed bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80">
        <strong className="text-slate-300 font-medium">Why this change: </strong>
        {change.reason}
      </p>

      {/* Action Toolbar */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
        {onFixWithAi && (
          <button
            onClick={handleFixWithAi}
            disabled={isFixing}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-indigo-300 hover:text-indigo-200 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg border border-indigo-500/30 transition-colors disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isFixing ? "Fixing..." : "Fix with AI"}
          </button>
        )}

        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onReject(change.id);
            }}
            className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              change.status === "rejected"
                ? "bg-rose-600 text-white shadow"
                : "bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 border border-slate-700"
            }`}
          >
            <X className="w-3.5 h-3.5" />
            Reject
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onAccept(change.id);
            }}
            className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              change.status === "accepted"
                ? "bg-emerald-600 text-white shadow"
                : "bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white border border-emerald-500/30"
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            Accept
          </button>
        </div>
      </div>
    </div>
  );
};
