"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();

  // Get user session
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

  // Fetch notes
  const fetchNotes = async (userId) => {
    const res = await fetch(`/api/notes?user_id=${userId}`);
    const data = await res.json();
    setNotes(data || []);
  };

  // Create note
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
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 p-10">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-indigo-800 mb-6 text-center">
          Welcome, {user?.email} 👋
        </h1>
        {/* Rest of form & notes list (same as before) */}
      </div>
    </div>
  );
}
