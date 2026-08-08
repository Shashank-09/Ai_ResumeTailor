import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { buildAnalysisPrompt } from "@/lib/gemini/prompts";
import { geminiResponseSchema } from "@/lib/gemini/schema";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { resumeText, jobTitle, jobDescription, userApiKey } = body;

    if (!resumeText || !jobTitle || !jobDescription) {
      return NextResponse.json(
        { error: "Missing required fields: resumeText, jobTitle, or jobDescription" },
        { status: 400 }
      );
    }

    const apiKey = userApiKey || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "No Gemini API key configured. Please set GEMINI_API_KEY environment variable or provide a key." },
        { status: 401 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = buildAnalysisPrompt(resumeText, jobTitle, jobDescription);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: geminiResponseSchema,
        temperature: 0.2,
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response returned from Gemini API");
    }

    const result = JSON.parse(responseText);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Gemini Analysis API Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to analyze resume with Gemini AI" },
      { status: 500 }
    );
  }
}
