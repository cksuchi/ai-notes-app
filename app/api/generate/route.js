import { NextResponse } from "next/server";
import { model } from "@/lib/geminiClient";

export async function POST(req) {
  try {
    const { prompt } = await req.json();

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return NextResponse.json({ success: true, data: text });
  } catch (error) {
    console.error("Gemini Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
