import { TextMatch } from "./pdf";

export type ChangeCategory =
  | "suggested"
  | "reinforced"
  | "not-applicable"
  | "clarification";

export type ChangeStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "needs-review";

export interface ResumeChange {
  id: string;
  category: ChangeCategory;
  section: string;
  originalText: string;
  suggestedText: string;
  reason: string;
  confidence: number;
  status: ChangeStatus;
  isSafeToApply?: boolean;
  match?: TextMatch;
}

export interface ClarifyingQuestion {
  id: string;
  question: string;
  context: string;
  userAnswer?: string;
  status: "unanswered" | "answered";
}

export interface ScoreBreakdown {
  overall: number;
  technicalSkills: number;
  experience: number;
  responsibilities: number;
  keywords: number;
}

export interface AnalysisResult {
  matchScore: number;
  scoreBreakdown?: ScoreBreakdown;
  summary: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  reinforcedKeywords: string[];
  notApplicableKeywords: string[];
  changes: ResumeChange[];
  questions: ClarifyingQuestion[];
}
