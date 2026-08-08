import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { ResumeChange } from "@/types/changes";
import { PDFPageData } from "@/types/pdf";
import { findTextMatch } from "./text-matcher";

/**
 * Generates a tailored PDF file by applying accepted changes onto the original PDF
 */
export async function createTailoredPdf(
  originalArrayBuffer: ArrayBuffer,
  pagesData: PDFPageData[],
  changes: ResumeChange[]
): Promise<Blob> {
  const bytes = new Uint8Array(originalArrayBuffer).slice(0);
  const pdfDoc = await PDFDocument.load(bytes);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const accepted = changes.filter((c) => c.status === "accepted");

  for (const change of accepted) {
    if (!change.originalText || !change.suggestedText) continue;

    // Use text matcher if match object isn't cached
    const match = change.match || findTextMatch(pagesData, change.originalText);

    if (match) {
      const pageIndex = match.page - 1;
      if (pageIndex < 0 || pageIndex >= pdfDoc.getPageCount()) continue;

      const page = pdfDoc.getPage(pageIndex);
      const { x, y, width, height } = match;

      // Determine text font size based on match height or default
      const fontSize = Math.max(9, Math.min(12, Math.round(height)));

      // 1. Cover original text with white background rectangle
      page.drawRectangle({
        x: Math.max(0, x - 2),
        y: Math.max(0, y - 2),
        width: Math.max(width + 20, 100),
        height: Math.max(height + 4, 14),
        color: rgb(1, 1, 1),
      });

      // 2. Draw replacement text over original coordinate
      page.drawText(change.suggestedText, {
        x: Math.max(0, x),
        y: Math.max(0, y),
        size: fontSize,
        font: font,
        color: rgb(0.08, 0.1, 0.15),
      });
    }
  }

  const modifiedPdfBytes = await pdfDoc.save();
  return new Blob([modifiedPdfBytes as any], { type: "application/pdf" });
}
