// app/api/ai/route.js
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseClient";

const GEMINI_KEY = process.env.GEMINI_API_KEY;

// Replace model/endpoint if your Google project uses a different path.
// The snippet below calls Google Generative API v1beta2/text-bison-001 as an example.
// Check Google docs for your exact endpoint.
async function callGemini(prompt) {
  if (!GEMINI_KEY) throw new Error("Missing GEMINI_API_KEY in environment");

  const endpoint = "https://generativelanguage.googleapis.com/v1beta2/models/text-bison-001:generate";
  const body = {
    // adjust length/temperature as needed
    prompt: {
      text: prompt
    },
    temperature: 0.2,
    maxOutputTokens: 250
  };

  const res = await fetch(`${endpoint}?key=${GEMINI_KEY}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Gemini call failed: ${res.status} ${txt}`);
  }

  const j = await res.json();
  // parsing depends on model response shape; adapt if different
  // try multiple response shapes defensively:
  const candidates = j?.candidates || j?.output?.[0]?.content || [];
  const text =
    (Array.isArray(candidates) && candidates[0]?.content) ||
    (typeof j?.candidates?.[0]?.content === "string" && j.candidates[0].content) ||
    (typeof j?.output?.[0]?.content === "string" && j.output[0].content) ||
    JSON.stringify(j);

  return text;
}

export async function POST(req) {
  try {
    const { noteId, content } = await req.json();
    if (!noteId || !content) return NextResponse.json({ error: "noteId and content required" }, { status: 400 });
    if (!supabaseServer) return NextResponse.json({ error: "Missing SUPABASE_SERVICE_ROLE_KEY" }, { status: 500 });

    // Build a clear prompt that asks for summary + tags
    const prompt = `Summarize the note in 2-3 sentences. On a new line write "Tags:" followed by 3 short comma-separated tags.\n\nNote:\n${content}`;

    const raw = await callGemini(prompt);

    // Try to split summary and tags
    let summary = raw.trim();
    let tags = "";
    const tagMarker = /Tags?:/i;
    if (tagMarker.test(raw)) {
      const parts = raw.split(tagMarker);
      summary = parts[0].trim();
      tags = parts[1].trim().split(/\n/)[0].trim();
    }

    // Save to ai_suggestions
    const { data: suggestion, error: sugErr } = await supabaseServer
      .from("ai_suggestions")
      .insert([{ note_id: noteId, suggestion: summary }])
      .select()
      .single();

    if (sugErr) {
      console.error("ai_suggestions insert error:", sugErr);
      // continue — we'll still try to update notes
    }

    // Update notes.ai_summary & ai_tags for convenience
    const { error: noteErr } = await supabaseServer
      .from("notes")
      .update({ ai_summary: summary, ai_tags: tags })
      .eq("id", noteId);

    if (noteErr) {
      console.error("notes update error:", noteErr);
    }

    return NextResponse.json({ summary, tags });
  } catch (err) {
    console.error("API /api/ai error:", err);
    return NextResponse.json({ error: err.message || "AI error" }, { status: 500 });
  }
}
