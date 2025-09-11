"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function SavedNotes() {
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    fetchNotes();
  }, []);

  async function fetchNotes() {
    const { data, error } = await supabase.from("notes").select("*");
    if (error) console.error(error);
    else setNotes(data);
  }

  return (
    <div>
      <h2>Saved Notes</h2>

      {notes.length === 0 ? (
        <p>No notes saved yet...</p>
      ) : (
        notes.map((note) => (
          <div key={note.id} className="card">
            <h3>{note.title}</h3>
            <p>{note.content}</p>
          </div>
        ))
      )}
    </div>
  );
}
