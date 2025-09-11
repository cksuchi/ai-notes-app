import { supabase } from "@/lib/supabaseClient";

// GET: Fetch suggestions for a note
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const note_id = searchParams.get("note_id");

  const { data, error } = await supabase
    .from("ai_suggestions")
    .select("*")
    .eq("note_id", note_id)
    .order("created_at", { ascending: false });

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 400 });

  return new Response(JSON.stringify(data), { status: 200 });
}

// POST: Add AI suggestion
export async function POST(req) {
  const body = await req.json();

  const { data, error } = await supabase.from("ai_suggestions").insert([
    {
      note_id: body.note_id,
      suggestion_type: body.suggestion_type,
      suggestion_text: body.suggestion_text
    }
  ]);

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 400 });

  return new Response(JSON.stringify(data), { status: 201 });
}
