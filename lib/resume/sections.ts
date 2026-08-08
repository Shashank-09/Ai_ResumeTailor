import { PDFPageData } from "@/types/pdf";

export type ResumeSectionType =
  | "summary"
  | "experience"
  | "projects"
  | "skills"
  | "education"
  | "other";

export interface ParsedSection {
  name: ResumeSectionType;
  title: string;
  content: string;
}

const SECTION_PATTERNS: Record<ResumeSectionType, string[]> = {
  summary: ["summary", "profile", "professional summary", "about me"],
  experience: [
    "experience",
    "work experience",
    "professional experience",
    "employment history",
    "work history",
  ],
  skills: [
    "skills",
    "technical skills",
    "core competencies",
    "technologies",
    "skills & tools",
  ],
  projects: ["projects", "personal projects", "key projects"],
  education: ["education", "academic background", "qualifications"],
  other: [],
};

export function parseResumeSections(pages: PDFPageData[]): ParsedSection[] {
  const sections: ParsedSection[] = [];
  let currentSection: ResumeSectionType = "summary";
  let currentTitle = "Summary";
  let currentContentLines: string[] = [];

  for (const page of pages) {
    for (const item of page.textItems) {
      const text = item.str.trim();
      if (!text) continue;

      const lowerText = text.toLowerCase();
      let matchedSection: ResumeSectionType | null = null;

      for (const [secType, patterns] of Object.entries(SECTION_PATTERNS)) {
        if (patterns.some((pattern) => lowerText === pattern || lowerText.startsWith(pattern))) {
          matchedSection = secType as ResumeSectionType;
          break;
        }
      }

      if (matchedSection) {
        if (currentContentLines.length > 0) {
          sections.push({
            name: currentSection,
            title: currentTitle,
            content: currentContentLines.join("\n"),
          });
        }
        currentSection = matchedSection;
        currentTitle = text;
        currentContentLines = [];
      } else {
        currentContentLines.push(text);
      }
    }
  }

  if (currentContentLines.length > 0) {
    sections.push({
      name: currentSection,
      title: currentTitle,
      content: currentContentLines.join("\n"),
    });
  }

  return sections;
}
