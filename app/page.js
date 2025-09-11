"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push("/auth/login");
      } else {
        setUser(session.user);
        fetchNotes(session.user.id);
      }
    });
  }, []);

  const fetchNotes = async (userId) => {
  const res = await fetch(`/api/notes?user_id=${userId}`);
  const data = await res.json();

  // Make sure notes is always an array
  setNotes(Array.isArray(data) ? data : data?.notes || []);
};

  const createNote = async () => {
    if (!title || !content) return;
    setLoading(true);

    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: user.id, title, content }),
    });

    const data = await res.json();
    if (res.ok) {
      fetchNotes(user.id);
      alert("Note saved with AI summary & tags!");
    } else {
      alert(data.error);
    }

    setTitle("");
    setContent("");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 p-6">
      {user && <Navbar user={user} />}

      <div className="max-w-3xl mx-auto bg-white p-6 rounded-2xl shadow-lg">
        <h1 className="text-2xl font-bold text-indigo-800 mb-4">Your Notes</h1>

        {/* Input Form */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Title"
            className="w-full p-3 mb-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            placeholder="Write your note..."
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <button
            onClick={createNote}
            disabled={loading}
            className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            {loading ? "Saving..." : "Save Note"}
          </button>
        </div>

        {/* Notes List */}
        <div className="grid gap-4">
          {notes.map((note) => (
            <div
              key={note.id}
              className="p-4 bg-gradient-to-br from-indigo-50 to-white border rounded-lg shadow hover:scale-[1.01] transition"
            >
              <h2 className="font-bold text-lg text-indigo-700">{note.title}</h2>
              <p className="text-gray-700">{note.content}</p>
              {note.ai_summary && (
                <p className="text-sm text-gray-500 mt-2 italic">
                  AI Summary: {note.ai_summary}
                </p>
              )}
              {note.ai_tags && (
                <p className="text-xs text-indigo-600 mt-1">
                  Tags: {note.ai_tags}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
