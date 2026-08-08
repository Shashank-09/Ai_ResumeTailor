"use client";

import React, { useState } from "react";
import { ResumeUpload } from "@/components/upload/ResumeUpload";
import { JobInput } from "@/components/upload/JobInput";
import { SuggestionList } from "@/components/suggestions/SuggestionList";
import { PdfViewer } from "@/components/editor/PdfViewer";
import { ApiKeyModal } from "@/components/ui/api-key-modal";

import { loadPdfData } from "@/lib/pdf/loader";
import { findTextMatch } from "@/lib/pdf/text-matcher";
import { createTailoredPdf } from "@/lib/pdf/modifier";

import { JobDetails } from "@/types/job";
import { PDFPageData } from "@/types/pdf";
import { AnalysisResult, ResumeChange } from "@/types/changes";

import { Sparkles, Key, RefreshCw, ShieldCheck } from "lucide-react";
import confetti from "canvas-confetti";

type Step = "upload" | "job" | "editor";

export default function Home() {
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);

  // Original uploaded PDF ArrayBuffer
  const [originalArrayBuffer, setOriginalArrayBuffer] = useState<ArrayBuffer | null>(null);
  // Current ArrayBuffer rendered by PDF.js (updates when changes are accepted)
  const [currentArrayBuffer, setCurrentArrayBuffer] = useState<ArrayBuffer | null>(null);

  const [pagesData, setPagesData] = useState<PDFPageData[]>([]);
  const [fullText, setFullText] = useState<string>("");

  const [job, setJob] = useState<JobDetails | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  const [selectedChangeId, setSelectedChangeId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [apiKey, setApiKey] = useState<string>("");
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);

  // Step 1: File Upload & PDF.js Data Load
  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile);
    try {
      const data = await loadPdfData(selectedFile);
      setOriginalArrayBuffer(data.arrayBuffer);
      setCurrentArrayBuffer(data.arrayBuffer);
      setPagesData(data.pages);
      setFullText(data.fullText);
      setStep("job");
    } catch (err: any) {
      alert(`Error reading PDF: ${err.message || "Invalid PDF file"}`);
    }
  };

  // Step 2: Gemini Analysis & Text Matcher
  const handleAnalyzeJob = async (jobDetails: JobDetails) => {
    setJob(jobDetails);
    setIsAnalyzing(true);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: fullText,
          jobTitle: jobDetails.title,
          jobDescription: jobDetails.description,
          userApiKey: apiKey || undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to analyze resume with Gemini AI");
      }

      const rawAnalysis: AnalysisResult = await res.json();

      // Bind Gemini change proposals to PDF coordinates
      const mappedChanges: ResumeChange[] = (rawAnalysis.changes || []).map(
        (change, idx) => {
          const match = findTextMatch(pagesData, change.originalText);
          const isSafe = !!match;

          return {
            ...change,
            id: change.id || `change-${idx + 1}`,
            status: "pending",
            isSafeToApply: isSafe,
            match: match || undefined,
          };
        }
      );

      setAnalysis({
        ...rawAnalysis,
        changes: mappedChanges,
      });

      setStep("editor");
      if (mappedChanges.length > 0) {
        setSelectedChangeId(mappedChanges[0].id);
      }
    } catch (err: any) {
      alert(`Analysis Failed: ${err.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Helper: Regenerates the PDF buffer using pdf-lib when changes are accepted
  const regeneratePdfPreview = async (updatedChanges: ResumeChange[]) => {
    if (!originalArrayBuffer) return;
    try {
      const modifiedPdfBlob = await createTailoredPdf(
        originalArrayBuffer,
        pagesData,
        updatedChanges
      );
      const newBuffer = await modifiedPdfBlob.arrayBuffer();
      setCurrentArrayBuffer(newBuffer);
    } catch (err) {
      console.error("PDF preview generation error:", err);
    }
  };

  // Change Status Handlers
  const handleAcceptChange = async (id: string) => {
    if (!analysis) return;
    const updatedChanges = analysis.changes.map((c) =>
      c.id === id ? { ...c, status: "accepted" as const } : c
    );

    setAnalysis({
      ...analysis,
      changes: updatedChanges,
    });

    await regeneratePdfPreview(updatedChanges);
  };

  const handleRejectChange = async (id: string) => {
    if (!analysis) return;
    const updatedChanges = analysis.changes.map((c) =>
      c.id === id ? { ...c, status: "rejected" as const } : c
    );

    setAnalysis({
      ...analysis,
      changes: updatedChanges,
    });

    await regeneratePdfPreview(updatedChanges);
  };

  const handleAcceptAll = async () => {
    if (!analysis) return;
    const updatedChanges = analysis.changes.map((c) => ({
      ...c,
      status: "accepted" as const,
    }));

    setAnalysis({
      ...analysis,
      changes: updatedChanges,
    });

    await regeneratePdfPreview(updatedChanges);
  };

  const handleRejectAll = async () => {
    if (!analysis) return;
    const updatedChanges = analysis.changes.map((c) => ({
      ...c,
      status: "rejected" as const,
    }));

    setAnalysis({
      ...analysis,
      changes: updatedChanges,
    });

    await regeneratePdfPreview(updatedChanges);
  };

  const handleAnswerQuestion = (id: string, answer: string) => {
    if (!analysis) return;
    setAnalysis({
      ...analysis,
      questions: analysis.questions.map((q) =>
        q.id === id ? { ...q, userAnswer: answer, status: "answered" } : q
      ),
    });
  };

  const handleFixWithAi = async (
    id: string,
    originalText: string,
    suggestedText: string
  ) => {
    try {
      const res = await fetch("/api/fit-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalText,
          suggestedText,
          maxChars: Math.max(originalText.length + 10, 45),
          userApiKey: apiKey || undefined,
        }),
      });

      if (!res.ok) throw new Error("Failed to shorten text with AI");
      const { shortenedText } = await res.json();

      if (analysis && shortenedText) {
        const updatedChanges = analysis.changes.map((c) =>
          c.id === id ? { ...c, suggestedText: shortenedText } : c
        );

        setAnalysis({
          ...analysis,
          changes: updatedChanges,
        });

        await regeneratePdfPreview(updatedChanges);
      }
    } catch (err: any) {
      alert(`Fix with AI Error: ${err.message}`);
    }
  };

  // Export Modified PDF
  const handleDownload = async () => {
    if (!originalArrayBuffer || !analysis) return;
    setIsDownloading(true);

    try {
      const pdfBlob = await createTailoredPdf(
        originalArrayBuffer,
        pagesData,
        analysis.changes
      );

      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file
        ? file.name.replace(/\.pdf$/i, "_tailored.pdf")
        : "tailored_resume.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (err: any) {
      alert(`PDF Export Error: ${err.message}`);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans">
      {/* Top Navbar */}
      <header className="h-16 px-6 bg-slate-900/80 backdrop-blur border-b border-slate-800 flex items-center justify-between z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-2">
              ResumeTailor AI
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
                PDF-First
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-400 border-r border-slate-800 pr-4">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Zero database storage • 100% original layout preserved</span>
          </div>

          <button
            onClick={() => setIsKeyModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors"
          >
            <Key className="w-3.5 h-3.5 text-amber-400" />
            {apiKey ? "API Key Set" : "Custom Key"}
          </button>

          {step !== "upload" && (
            <button
              onClick={() => {
                setStep("upload");
                setFile(null);
                setAnalysis(null);
                setOriginalArrayBuffer(null);
                setCurrentArrayBuffer(null);
              }}
              className="flex items-center gap-1 px-3 py-1.5 text-xs text-slate-400 hover:text-white"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              New Resume
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col p-6 max-w-[1800px] w-full mx-auto overflow-hidden">
        {step === "upload" && (
          <div className="flex-1 flex flex-col justify-center items-center py-12">
            <div className="text-center max-w-xl mx-auto mb-10">
              <h2 className="text-3xl font-extrabold text-white tracking-tight mb-3">
                Tailor your resume PDF without altering its original layout
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Upload your original resume PDF. Gemini analyzes job requirements, overlays clean location highlights, and updates the PDF when you accept changes.
              </p>
            </div>
            <ResumeUpload onFileSelect={handleFileSelect} />
          </div>
        )}

        {step === "job" && (
          <div className="flex-1 flex flex-col justify-center items-center py-12">
            <JobInput
              initialJob={job || undefined}
              onSubmit={handleAnalyzeJob}
              onBack={() => setStep("upload")}
              isAnalyzing={isAnalyzing}
            />
          </div>
        )}

        {step === "editor" && analysis && currentArrayBuffer && (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-6.5rem)]">
            {/* Left 50% Column: AI Tailoring Studio */}
            <div className="lg:col-span-6 xl:col-span-6 h-full min-h-0">
              <SuggestionList
                analysis={analysis}
                selectedChangeId={selectedChangeId}
                onSelectChange={setSelectedChangeId}
                onAcceptChange={handleAcceptChange}
                onRejectChange={handleRejectChange}
                onAcceptAll={handleAcceptAll}
                onRejectAll={handleRejectAll}
                onAnswerQuestion={handleAnswerQuestion}
                onFixWithAi={handleFixWithAi}
              />
            </div>

            {/* Right 50% Column: PDF Preview Engine */}
            <div className="lg:col-span-6 xl:col-span-6 h-full min-h-0">
              <PdfViewer
                arrayBuffer={currentArrayBuffer}
                pagesData={pagesData}
                changes={analysis.changes}
                selectedChangeId={selectedChangeId}
                onSelectChange={setSelectedChangeId}
                onDownload={handleDownload}
                isDownloading={isDownloading}
              />
            </div>
          </div>
        )}
      </main>

      <ApiKeyModal
        isOpen={isKeyModalOpen}
        onClose={() => setIsKeyModalOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={setApiKey}
      />
    </div>
  );
}
