"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function NotesPage() {
  const [notes, setNotes] = useState([]);

  // Fetch notes from Supabase
  const fetchNotes = async () => {
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) console.error("Error fetching notes:", error.message);
    else setNotes(data || []);
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-10">
      <h1 className="text-4xl font-extrabold text-white mb-8 text-center">
        📂 My Saved Notes
      </h1>

      {/* Notes Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {notes.length === 0 ? (
          <p className="col-span-full text-center text-gray-400 text-lg">
            No notes saved yet...
          </p>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className="bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-2xl hover:scale-[1.02] transition"
            >
              <h2 className="text-xl font-bold text-white">{note.title}</h2>
              <p className="text-gray-300 mt-2 line-clamp-3">{note.content}</p>
              <p className="text-xs text-gray-500 mt-2">
                {new Date(note.created_at).toLocaleString()}
              </p>

              {/* AI Output */}
              {note.ai_summary ? (
                <div className="mt-4 bg-gray-700 p-4 rounded-md">
                  <p className="font-semibold text-purple-400">AI Summary:</p>
                  <p className="text-gray-200">{note.ai_summary}</p>
                  <p className="mt-2 text-sm text-gray-400">
                    Tags: {note.ai_tags}
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-sm text-gray-400 italic">
                  ⚡ No AI summary yet
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
