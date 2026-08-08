import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(req: Request) {
  try {
    const { originalText, suggestedText, maxChars, userApiKey } = await req.json();

    const apiKey = userApiKey || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API key missing" }, { status: 401 });
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
Original text in resume: "${originalText}"
Proposed tailored text: "${suggestedText}"

TASK:
Shorten the proposed tailored text so it preserves maximum impact while fitting strictly under ${maxChars || 80} characters.
Output ONLY the shortened replacement string with no quotes or formatting.
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.1,
      },
    });

    const shortened = response.text?.trim() || suggestedText;
    return NextResponse.json({ shortenedText: shortened });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to shorten text" },
      { status: 500 }
    );
  }
}
