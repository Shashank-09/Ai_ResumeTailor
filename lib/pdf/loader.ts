import { PDFPageData, PDFTextItem } from "@/types/pdf";

/**
 * Loads a PDF file using PDF.js and extracts text items with exact coordinates
 */
export async function loadPdfData(file: File | Blob): Promise<{
  arrayBuffer: ArrayBuffer;
  pages: PDFPageData[];
  fullText: string;
}> {
  const arrayBuffer = await file.arrayBuffer();

  // Load PDF.js dynamically if needed
  if (typeof window !== "undefined" && !(window as any).pdfjsLib) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
      script.onload = () => {
        if ((window as any).pdfjsLib) {
          (window as any).pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
          resolve();
        } else {
          reject(new Error("PDF.js library missing after script load"));
        }
      };
      script.onerror = () => reject(new Error("Failed to load PDF.js script"));
      document.head.appendChild(script);
    });
  }

  const pdfjsLib = (window as any).pdfjsLib;
  if (!pdfjsLib) {
    throw new Error("PDF.js engine is not available.");
  }

  const pdfBytes = new Uint8Array(arrayBuffer).slice(0);
  const pdf = await pdfjsLib.getDocument({ data: pdfBytes }).promise;

  const pagesData: PDFPageData[] = [];
  const fullTextLines: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 1.0 });
    const textContent = await page.getTextContent();

    const items: PDFTextItem[] = [];
    let lastY: number | null = null;
    let currentLineStr = "";

    textContent.items.forEach((item: any, idx: number) => {
      if (
        "str" in item &&
        typeof item.str === "string" &&
        item.str.trim().length > 0
      ) {
        const tx = item.transform; // [scaleX, skewY, skewX, scaleY, tx, ty]
        const pdfX = tx ? tx[4] : 0;
        const pdfY = tx ? tx[5] : 0;
        const width = item.width || 0;
        const height = item.height || Math.abs(tx ? tx[3] : 12);
        const fontSize = Math.abs(tx ? tx[0] : 12);

        // Convert PDF coordinates (bottom-left) to Viewport top-left coordinates
        const [vx, vy] = viewport.convertToViewportPoint(pdfX, pdfY);

        items.push({
          id: `p${i}-item-${idx}`,
          page: i,
          str: item.str,
          x: pdfX,
          y: pdfY,
          width,
          height,
          fontSize,
          fontName: item.fontName || "sans-serif",
          viewportX: vx,
          viewportY: vy - height,
        });

        if (lastY !== null && Math.abs(pdfY - lastY) > 5) {
          if (currentLineStr.trim()) fullTextLines.push(currentLineStr.trim());
          currentLineStr = item.str;
        } else {
          currentLineStr += (currentLineStr ? " " : "") + item.str;
        }
        lastY = pdfY;
      }
    });

    if (currentLineStr.trim()) {
      fullTextLines.push(currentLineStr.trim());
    }

    pagesData.push({
      pageNumber: i,
      width: viewport.width,
      height: viewport.height,
      textItems: items,
    });
  }

  return {
    arrayBuffer,
    pages: pagesData,
    fullText: fullTextLines.join("\n"),
  };
}
