import { PDFPageData, PDFTextItem, TextMatch } from "@/types/pdf";

function normalizeString(str: string): string {
  return str.toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Searches for original text inside extracted PDF text items across all pages.
 * Employs 4 levels of matching to guarantee robust alignment even with fragmented PDF text nodes.
 */
export function findTextMatch(
  pages: PDFPageData[],
  targetText: string
): TextMatch | null {
  if (!targetText || !targetText.trim()) return null;

  const normalizedTarget = normalizeString(targetText);

  for (const page of pages) {
    const items = page.textItems;

    // Level 1 & 2 & 3: Single Item exact/normalized/substring match
    for (const item of items) {
      const normalizedItem = normalizeString(item.str);
      if (
        item.str.includes(targetText) ||
        normalizedItem.includes(normalizedTarget) ||
        normalizedTarget.includes(normalizedItem)
      ) {
        return {
          page: page.pageNumber,
          matchedItems: [item],
          x: item.x,
          y: item.y,
          width: item.width,
          height: item.height,
          confidence: 0.95,
        };
      }
    }

    // Level 4: Cross-Item sequence matching across consecutive lines/words
    for (let i = 0; i < items.length; i++) {
      let combinedStr = "";
      const currentMatched: PDFTextItem[] = [];

      for (let j = i; j < Math.min(items.length, i + 10); j++) {
        const item = items[j];
        combinedStr += (combinedStr ? " " : "") + item.str;
        currentMatched.push(item);

        const normCombined = normalizeString(combinedStr);

        if (
          normCombined.includes(normalizedTarget) ||
          normalizedTarget.includes(normCombined)
        ) {
          // Calculate bounding box enclosing all matched items
          const minX = Math.min(...currentMatched.map((m) => m.x));
          const minY = Math.min(...currentMatched.map((m) => m.y));
          const maxX = Math.max(...currentMatched.map((m) => m.x + m.width));
          const maxY = Math.max(...currentMatched.map((m) => m.y + m.height));

          return {
            page: page.pageNumber,
            matchedItems: currentMatched,
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY,
            confidence: 0.85,
          };
        }
      }
    }
  }

  return null;
}
