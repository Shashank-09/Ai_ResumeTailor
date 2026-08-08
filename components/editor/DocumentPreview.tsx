"use client";

import React, { useState } from "react";
import { ResumeData } from "@/types/resume";
import { ZoomIn, ZoomOut, Download, RotateCcw } from "lucide-react";

interface DocumentPreviewProps {
  resumeData: ResumeData;
  onDownload: () => void;
  isDownloading?: boolean;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  resumeData,
  onDownload,
  isDownloading = false,
}) => {
  const [zoom, setZoom] = useState(1.0);

  const zoomIn = () => setZoom((prev) => Math.min(1.4, prev + 0.1));
  const zoomOut = () => setZoom((prev) => Math.max(0.7, prev - 0.1));
  const resetZoom = () => setZoom(1.0);

  const { contact, summary, experience, projects, skills, education } = resumeData;

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* Control Bar */}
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
            <span className="px-3 text-xs font-mono font-semibold min-w-[45px] text-center text-indigo-400">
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
          <span className="text-xs text-slate-400 hidden sm:inline">Live Document Preview</span>
        </div>

        <button
          onClick={onDownload}
          disabled={isDownloading}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white rounded-lg font-medium text-xs shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          {isDownloading ? "Generating PDF..." : "Download Tailored PDF"}
        </button>
      </div>

      {/* Live Formatted Paper Viewport */}
      <div className="flex-1 overflow-auto p-6 flex flex-col items-center custom-scrollbar bg-slate-950/40">
        <div
          className="bg-white text-slate-900 shadow-2xl border border-slate-200 p-10 rounded transition-all duration-200 font-sans"
          style={{
            width: `${750 * zoom}px`,
            minHeight: `${1000 * zoom}px`,
            transformOrigin: "top center",
          }}
        >
          {/* Header */}
          <div className="text-left border-b border-slate-300 pb-3 mb-4">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 uppercase">
              {contact.name || "SHASHANK TULSIKAR"}
            </h1>
            <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2 mt-1 font-sans">
              {contact.phone && <span>{contact.phone}</span>}
              {contact.phone && contact.email && <span>•</span>}
              {contact.email && <span>{contact.email}</span>}
              {contact.location && <span>•</span>}
              {contact.location && <span>{contact.location}</span>}
              {contact.linkedin && <span>•</span>}
              {contact.linkedin && <span className="text-indigo-600">{contact.linkedin}</span>}
            </div>
          </div>

          {/* Professional Summary */}
          {summary && (
            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
                Professional Summary
              </h2>
              <p className="text-xs text-slate-700 leading-relaxed">{summary}</p>
            </div>
          )}

          {/* Technical Skills */}
          {skills && skills.length > 0 && (
            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
                Technical Skills
              </h2>
              <div className="space-y-1 text-xs text-slate-700">
                {skills.map((skill) => (
                  <div key={skill.id}>
                    <strong className="font-semibold text-slate-900">{skill.category}: </strong>
                    <span>{skill.items}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Experience */}
          {experience && experience.length > 0 && (
            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
                Professional Experience
              </h2>
              <div className="space-y-3">
                {experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                      <span>{exp.title}</span>
                      <span className="text-slate-500 font-normal">{exp.dates}</span>
                    </div>
                    {exp.company && (
                      <div className="text-xs font-semibold text-slate-700 mb-1">
                        {exp.company} {exp.location ? `— ${exp.location}` : ""}
                      </div>
                    )}
                    <ul className="list-disc list-outside pl-4 space-y-1 text-xs text-slate-700 leading-relaxed">
                      {exp.bullets.map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {projects && projects.length > 0 && (
            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
                Key Projects
              </h2>
              <div className="space-y-2">
                {projects.map((proj) => (
                  <div key={proj.id}>
                    <div className="text-xs font-bold text-slate-900">
                      {proj.name} {proj.techStack ? <span className="font-normal text-slate-600">({proj.techStack})</span> : ""}
                    </div>
                    <ul className="list-disc list-outside pl-4 space-y-1 text-xs text-slate-700 leading-relaxed mt-0.5">
                      {proj.bullets.map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {education && education.length > 0 && (
            <div className="mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
                Education
              </h2>
              <div className="space-y-2 text-xs">
                {education.map((edu) => (
                  <div key={edu.id} className="flex items-center justify-between">
                    <div>
                      <strong className="font-bold text-slate-900 block">{edu.degree}</strong>
                      <span className="text-slate-700">{edu.institution}</span>
                    </div>
                    <span className="text-slate-500 font-normal">{edu.dates}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
