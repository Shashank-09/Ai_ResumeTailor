"use client";

import React, { useState } from "react";
import { AnalysisResult, ResumeChange } from "@/types/changes";
import { SuggestionCard } from "./SuggestionCard";
import { KeywordCoverage } from "./KeywordCoverage";
import { ClarifyingQuestions } from "./ClarifyingQuestions";
import { Sparkles, Layers, HelpCircle, BarChart3, CheckCheck, XCircle } from "lucide-react";

interface SuggestionListProps {
  analysis: AnalysisResult;
  selectedChangeId: string | null;
  onSelectChange: (id: string) => void;
  onAcceptChange: (id: string) => void;
  onRejectChange: (id: string) => void;
  onAcceptAll: () => void;
  onRejectAll: () => void;
  onAnswerQuestion: (id: string, answer: string) => void;
  onFixWithAi?: (id: string, originalText: string, suggestedText: string) => Promise<void>;
}

export const SuggestionList: React.FC<SuggestionListProps> = ({
  analysis,
  selectedChangeId,
  onSelectChange,
  onAcceptChange,
  onRejectChange,
  onAcceptAll,
  onRejectAll,
  onAnswerQuestion,
  onFixWithAi,
}) => {
  const [activeTab, setActiveTab] = useState<"changes" | "keywords" | "questions" | "score">("changes");
  const [sectionFilter, setSectionFilter] = useState<string>("all");

  const changes = analysis.changes || [];
  const filteredChanges = changes.filter((c) => {
    if (sectionFilter === "all") return true;
    return (c.section || "").toLowerCase().includes(sectionFilter.toLowerCase());
  });

  return (
    <div className="flex flex-col h-full bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* Top Header & Navigation Tabs */}
      <div className="px-5 py-4 bg-slate-900/90 backdrop-blur border-b border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">AI Tailoring Studio</h2>
              <p className="text-xs text-slate-400">Review & apply job-specific optimizations</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 font-medium">Match</span>
            <span className="text-sm font-bold font-mono text-emerald-400">{analysis.matchScore}%</span>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800/80">
          <button
            onClick={() => setActiveTab("changes")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-all ${
              activeTab === "changes"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Changes ({changes.length})
          </button>

          <button
            onClick={() => setActiveTab("keywords")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-all ${
              activeTab === "keywords"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Keywords
          </button>

          <button
            onClick={() => setActiveTab("questions")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-all ${
              activeTab === "questions"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Questions ({analysis.questions?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab("score")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-all ${
              activeTab === "score"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Score
          </button>
        </div>
      </div>

      {/* Tab Content Container */}
      <div className="flex-1 overflow-auto p-5 custom-scrollbar">
        {activeTab === "changes" && (
          <div className="space-y-4">
            {/* Filter & Batch Action Toolbar */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                {["all", "experience", "projects", "skills", "summary"].map((sec) => (
                  <button
                    key={sec}
                    onClick={() => setSectionFilter(sec)}
                    className={`px-2.5 py-1 text-[11px] font-medium capitalize rounded transition-colors ${
                      sectionFilter === sec
                        ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {sec}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={onAcceptAll}
                  className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 rounded border border-emerald-500/20 transition-colors"
                >
                  <CheckCheck className="w-3 h-3" />
                  Accept All
                </button>
                <button
                  onClick={onRejectAll}
                  className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 rounded border border-rose-500/20 transition-colors"
                >
                  <XCircle className="w-3 h-3" />
                  Reject All
                </button>
              </div>
            </div>

            {/* Change Cards Feed */}
            {filteredChanges.length === 0 ? (
              <div className="p-8 text-center bg-slate-900/40 rounded-xl border border-slate-800">
                <p className="text-xs text-slate-400">No suggestions match the selected section filter.</p>
              </div>
            ) : (
              filteredChanges.map((change) => (
                <SuggestionCard
                  key={change.id}
                  change={change}
                  isSelected={selectedChangeId === change.id}
                  onSelect={() => onSelectChange(change.id)}
                  onAccept={onAcceptChange}
                  onReject={onRejectChange}
                  onFixWithAi={onFixWithAi}
                />
              ))
            )}
          </div>
        )}

        {activeTab === "keywords" && (
          <KeywordCoverage
            matchedKeywords={analysis.matchedKeywords}
            reinforcedKeywords={analysis.reinforcedKeywords}
            missingKeywords={analysis.missingKeywords}
            notApplicableKeywords={analysis.notApplicableKeywords}
          />
        )}

        {activeTab === "questions" && (
          <ClarifyingQuestions
            questions={analysis.questions || []}
            onAnswerQuestion={onAnswerQuestion}
          />
        )}

        {activeTab === "score" && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-900/40 text-center">
              <span className="text-xs uppercase tracking-wider text-indigo-400 font-semibold block mb-1">
                Overall Match Index
              </span>
              <div className="text-5xl font-black font-mono text-white mb-2">{analysis.matchScore}%</div>
              <p className="text-xs text-slate-400 leading-relaxed max-w-md mx-auto">{analysis.summary}</p>
            </div>

            {analysis.scoreBreakdown && (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Technical Skills</span>
                  <span className="text-lg font-bold font-mono text-indigo-400">{analysis.scoreBreakdown.technicalSkills}%</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Experience Alignment</span>
                  <span className="text-lg font-bold font-mono text-indigo-400">{analysis.scoreBreakdown.experience}%</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Responsibilities</span>
                  <span className="text-lg font-bold font-mono text-indigo-400">{analysis.scoreBreakdown.responsibilities}%</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Keyword Density</span>
                  <span className="text-lg font-bold font-mono text-indigo-400">{analysis.scoreBreakdown.keywords}%</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
