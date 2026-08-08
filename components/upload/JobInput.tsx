"use client";

import React, { useState } from "react";
import { JobDetails } from "@/types/job";
import { Briefcase, ArrowRight, Sparkles } from "lucide-react";

interface JobInputProps {
  initialJob?: JobDetails;
  onSubmit: (job: JobDetails) => void;
  onBack: () => void;
  isAnalyzing?: boolean;
}

export const JobInput: React.FC<JobInputProps> = ({
  initialJob,
  onSubmit,
  onBack,
  isAnalyzing = false,
}) => {
  const [title, setTitle] = useState(initialJob?.title || "");
  const [description, setDescription] = useState(initialJob?.description || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    onSubmit({ title: title.trim(), description: description.trim() });
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <form onSubmit={handleSubmit} className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-2xl space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Target Job Details</h3>
            <p className="text-xs text-slate-400">Paste the job description to align your resume</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
            Target Job Title
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Senior Frontend Engineer"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
            Job Description & Key Requirements
          </label>
          <textarea
            required
            rows={8}
            placeholder="Paste responsibilities, required technical skills, domain qualifications..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors custom-scrollbar"
          />
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            ← Back to Upload
          </button>

          <button
            type="submit"
            disabled={!title.trim() || !description.trim() || isAnalyzing}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.02] disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {isAnalyzing ? "Analyzing Resume..." : "Analyze & Tailor Resume"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
