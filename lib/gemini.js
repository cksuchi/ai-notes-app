// lib/gemini.js
import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * generateAiSummary(content)
 * - returns { summary: string, tags: string } or throws
 */
const gen = new GoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateAiSummary(content) {
  const prompt = `Summarize the note in a short paragraph (2-3 sentences). Then on a new line write "Tags:" followed by 3 short comma-separated tags.\n\nNote:\n${content}`;

  try {
    const model = gen.getGenerativeModel({ model: "gemini-1.5-flash" });
    const response = await model.generateContent({
      // Some SDK variants expect `input` or `prompt`; this matches earlier examples.
      // If your installed version uses a slightly different API, adapt accordingly.
      input: prompt,
    });

    // response.response.text() gives the text in earlier example
    const raw = response?.response?.text?.() ?? String(response);
    // extract summary and tags if possible
    let summary = raw.trim();
    let tags = "";

    // try to parse tags after "Tags:"
    const tagMarker = /Tags?:/i;
    if (tagMarker.test(raw)) {
      const parts = raw.split(tagMarker);
      summary = parts[0].trim();
      tags = parts[1].trim().replace(/\n/g, " ").trim();
    }

    return { summary, tags };
  } catch (err) {
    console.error("Gemini error:", err);
    throw new Error("AI generation failed");
  }
}
