"use client";

import React from "react";
import { CheckCircle2, AlertCircle, HelpCircle, ShieldAlert, Sparkles } from "lucide-react";

interface KeywordCoverageProps {
  matchedKeywords: string[];
  reinforcedKeywords: string[];
  missingKeywords: string[];
  notApplicableKeywords: string[];
}

export const KeywordCoverage: React.FC<KeywordCoverageProps> = ({
  matchedKeywords = [],
  reinforcedKeywords = [],
  missingKeywords = [],
  notApplicableKeywords = [],
}) => {
  const total =
    matchedKeywords.length +
    reinforcedKeywords.length +
    missingKeywords.length +
    notApplicableKeywords.length;

  const coveragePercent = total > 0 ? Math.round(((matchedKeywords.length + reinforcedKeywords.length) / total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Overall Estimated Coverage Card */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-300">Estimated Keyword Coverage</span>
          <span className="text-xl font-bold font-mono text-emerald-400">{coveragePercent}%</span>
        </div>
        <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden flex">
          <div
            className="bg-emerald-500 h-full transition-all duration-500"
            style={{ width: `${(matchedKeywords.length / (total || 1)) * 100}%` }}
            title="Matched Keywords"
          />
          <div
            className="bg-indigo-500 h-full transition-all duration-500"
            style={{ width: `${(reinforcedKeywords.length / (total || 1)) * 100}%` }}
            title="Reinforced Keywords"
          />
          <div
            className="bg-amber-500 h-full transition-all duration-500"
            style={{ width: `${(missingKeywords.length / (total || 1)) * 100}%` }}
            title="Missing Keywords"
          />
        </div>
        <p className="text-[11px] text-slate-400 mt-2">
          Estimated keyword alignment based on semantic analysis.
        </p>
      </div>

      {/* Categories */}
      <div className="space-y-4">
        {/* Matched */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Matched Keywords ({matchedKeywords.length})
            </h4>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {matchedKeywords.map((kw, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-lg text-xs bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-mono"
              >
                ✓ {kw}
              </span>
            ))}
          </div>
        </div>

        {/* Reinforced */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Reinforced Keywords ({reinforcedKeywords.length})
            </h4>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {reinforcedKeywords.map((kw, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-lg text-xs bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-mono"
              >
                ✨ {kw}
              </span>
            ))}
          </div>
        </div>

        {/* Missing */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-4 h-4 text-amber-400" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Missing Keywords ({missingKeywords.length})
            </h4>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {missingKeywords.map((kw, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-lg text-xs bg-amber-500/10 text-amber-300 border border-amber-500/20 font-mono"
              >
                + {kw}
              </span>
            ))}
          </div>
        </div>

        {/* Not Applicable / Protected */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Not Applicable ({notApplicableKeywords.length})
            </h4>
          </div>
          <p className="text-[11px] text-slate-400 mb-3">
            No evidence found in resume. Protected from automatic insertion to prevent AI hallucination.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {notApplicableKeywords.map((kw, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-lg text-xs bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono line-through opacity-70"
              >
                ✕ {kw}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
