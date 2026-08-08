export interface PDFTextItem {
  id: string;
  page: number;
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontName: string;
  viewportX: number;
  viewportY: number;
}

export interface PDFPageData {
  pageNumber: number;
  width: number;
  height: number;
  textItems: PDFTextItem[];
}

export interface TextMatch {
  page: number;
  matchedItems: PDFTextItem[];
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
}
