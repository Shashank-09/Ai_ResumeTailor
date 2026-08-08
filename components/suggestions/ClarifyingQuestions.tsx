"use client";

import React, { useState } from "react";
import { ClarifyingQuestion } from "@/types/changes";
import { HelpCircle, Send, CheckCircle2 } from "lucide-react";

interface ClarifyingQuestionsProps {
  questions: ClarifyingQuestion[];
  onAnswerQuestion: (id: string, answer: string) => void;
}

export const ClarifyingQuestions: React.FC<ClarifyingQuestionsProps> = ({
  questions,
  onAnswerQuestion,
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  if (!questions || questions.length === 0) {
    return (
      <div className="p-8 text-center bg-slate-900/50 rounded-xl border border-slate-800">
        <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-80" />
        <h4 className="text-sm font-medium text-slate-200">No Clarifications Required</h4>
        <p className="text-xs text-slate-400 mt-1">
          Gemini has enough verifiable evidence from your resume text.
        </p>
      </div>
    );
  }

  const handleSend = (id: string) => {
    const answer = answers[id];
    if (answer && answer.trim()) {
      onAnswerQuestion(id, answer.trim());
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-900/40">
        <h4 className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-1">
          AI Clarification Engine
        </h4>
        <p className="text-xs text-slate-400">
          Rather than fabricating unverified technologies, Gemini asks for your real-world experience before crafting tailored suggestions.
        </p>
      </div>

      {questions.map((q) => {
        const isAnswered = q.status === "answered";

        return (
          <div
            key={q.id}
            className={`p-4 rounded-xl border transition-all ${
              isAnswered
                ? "bg-slate-900/40 border-emerald-500/30"
                : "bg-slate-900 border-slate-800 hover:border-slate-700"
            }`}
          >
            <div className="flex items-start gap-3 mb-2">
              <HelpCircle className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-slate-200">{q.question}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{q.context}</p>
              </div>
            </div>

            {isAnswered ? (
              <div className="mt-3 p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-900/30 text-emerald-300 text-xs">
                <span className="font-semibold block text-[10px] uppercase text-emerald-400 mb-0.5">Your Answer</span>
                {q.userAnswer}
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Type your real experience here..."
                  value={answers[q.id] || ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSend(q.id);
                  }}
                  className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-sans"
                />
                <button
                  onClick={() => handleSend(q.id)}
                  disabled={!answers[q.id]?.trim()}
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-40 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
