"use client";

import React, { useEffect, useRef } from "react";
import { PDFPageData } from "@/types/pdf";
import { ResumeChange } from "@/types/changes";
import { AiHighlightLayer } from "./AiHighlightLayer";

interface PdfPageProps {
  arrayBuffer: ArrayBuffer;
  pageData: PDFPageData;
  scale: number;
  changes: ResumeChange[];
  selectedChangeId: string | null;
  onSelectChange: (id: string) => void;
}

export const PdfPage: React.FC<PdfPageProps> = ({
  arrayBuffer,
  pageData,
  scale,
  changes,
  selectedChangeId,
  onSelectChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function renderPage() {
      if (typeof window === "undefined" || !(window as any).pdfjsLib) return;
      const pdfjsLib = (window as any).pdfjsLib;

      try {
        if (arrayBuffer.byteLength === 0) return;
        const pageBytes = new Uint8Array(arrayBuffer).slice(0);
        const pdf = await pdfjsLib.getDocument({ data: pageBytes }).promise;

        if (isCancelled) return;

        const page = await pdf.getPage(pageData.pageNumber);
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext("2d");
        if (!context) return;

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        };

        await page.render(renderContext).promise;

        // Render PDF.js Text Layer if available
        if (textLayerRef.current && pdfjsLib.renderTextLayer) {
          textLayerRef.current.innerHTML = "";
          textLayerRef.current.style.width = `${viewport.width}px`;
          textLayerRef.current.style.height = `${viewport.height}px`;
          textLayerRef.current.style.setProperty(
            "--scale-factor",
            `${viewport.scale}`
          );

          try {
            const textContent = await page.getTextContent();
            await pdfjsLib.renderTextLayer({
              textContent,
              container: textLayerRef.current,
              viewport,
              textDivs: [],
            }).promise;
          } catch (textErr) {
            console.warn("TextLayer render warning:", textErr);
          }
        }
      } catch (err) {
        console.error(`Error rendering page ${pageData.pageNumber}:`, err);
      }
    }

    renderPage();

    return () => {
      isCancelled = true;
    };
  }, [arrayBuffer, pageData.pageNumber, scale]);

  return (
    <div
      className="relative bg-white shadow-2xl rounded border border-slate-200 overflow-hidden mb-6 mx-auto transition-all duration-150"
      style={{
        width: pageData.width * scale,
        height: pageData.height * scale,
      }}
    >
      {/* 1. PDF.js Real Canvas */}
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* 2. PDF.js Transparent Text Layer */}
      <div
        ref={textLayerRef}
        className="textLayer absolute top-0 left-0 right-0 bottom-0 pointer-events-none opacity-20"
      />

      {/* 3. Clean Location Highlight Layer (Zero Text Overlap) */}
      <AiHighlightLayer
        pageData={pageData}
        scale={scale}
        changes={changes}
        selectedChangeId={selectedChangeId}
        onSelectChange={onSelectChange}
      />
    </div>
  );
};
