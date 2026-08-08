import { Type, Schema } from "@google/genai";

export const geminiResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    matchScore: {
      type: Type.INTEGER,
      description: "Estimated overall match percentage (0 to 100).",
    },
    scoreBreakdown: {
      type: Type.OBJECT,
      properties: {
        overall: { type: Type.INTEGER },
        technicalSkills: { type: Type.INTEGER },
        experience: { type: Type.INTEGER },
        responsibilities: { type: Type.INTEGER },
        keywords: { type: Type.INTEGER },
      },
      required: ["overall", "technicalSkills", "experience", "responsibilities", "keywords"],
    },
    summary: {
      type: Type.STRING,
      description: "Brief professional analysis of candidate fit for the job position.",
    },
    matchedKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Skills and keywords strongly present in both resume and job description.",
    },
    missingKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Important job skills missing from the resume.",
    },
    reinforcedKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Skills present in candidate experience that can be better emphasized.",
    },
    notApplicableKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Job requirements with no evidence in the resume that MUST NOT be added automatically.",
    },
    changes: {
      type: Type.ARRAY,
      description: "Safe resume improvements aligning existing wording with job requirements.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          category: {
            type: Type.STRING,
            enum: ["suggested", "reinforced", "not-applicable", "clarification"],
          },
          section: { type: Type.STRING },
          originalText: {
            type: Type.STRING,
            description: "EXACT string currently in the resume text to be replaced.",
          },
          suggestedText: {
            type: Type.STRING,
            description: "Improved replacement text aligning with the JD.",
          },
          reason: {
            type: Type.STRING,
            description: "Justification explaining why this change improves alignment.",
          },
          confidence: {
            type: Type.NUMBER,
            description: "Confidence score between 0.0 and 1.0.",
          },
        },
        required: [
          "id",
          "category",
          "section",
          "originalText",
          "suggestedText",
          "reason",
          "confidence",
        ],
      },
    },
    questions: {
      type: Type.ARRAY,
      description: "Clarifying questions to ask candidate before suggesting missing requirements.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          question: { type: Type.STRING },
          context: { type: Type.STRING },
        },
        required: ["id", "question", "context"],
      },
    },
  },
  required: [
    "matchScore",
    "scoreBreakdown",
    "summary",
    "matchedKeywords",
    "missingKeywords",
    "reinforcedKeywords",
    "notApplicableKeywords",
    "changes",
    "questions",
  ],
};
