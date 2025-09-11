// app/notes/page.js
"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Modal from "@/components/Modal";

export default function NotesPage() {
  const [notes,setNotes]=useState([]);
  const [loadingId,setLoadingId]=useState(null);
  const [modalOpen,setModalOpen]=useState(false);
  const [modalContent,setModalContent]=useState("");

  async function fetchNotes(){
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user;
    if (!user) { setNotes([]); return; }
    const { data, error } = await supabase.from("notes").select("*").eq("user_id", user.id).order("created_at", {ascending:false});
    if (error) return console.error(error);
    setNotes(data || []);
  }

  useEffect(()=>{ fetchNotes(); }, []);

  async function deleteNote(id){
    if (!confirm("Delete this note?")) return;
    const { error } = await supabase.from("notes").delete().eq("id", id);
    if (error) return alert("Delete failed: "+error.message);
    setNotes(notes.filter(n=>n.id!==id));
  }

  async function generateAI(note){
    setLoadingId(note.id);
    try {
      const res = await fetch("/api/ai", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ noteId: note.id, content: note.content }),
      });
      const json = await res.json();
      if (json.error) {
        alert("AI error: " + json.error);
      } else {
        setModalContent(`Summary:\n\n${json.summary}\n\nTags: ${json.tags}`);
        setModalOpen(true);
        await fetchNotes();
      }
    } catch(err){
      console.error(err);
      alert("AI generation failed");
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="container">
      <div style={{maxWidth:1100, margin:"0 auto"}}>
        <h2>Saved Notes</h2>
        <div className="mt-2 note-grid">
          {notes.length===0 && <p className="small">No notes available yet.</p>}
          {notes.map(note => (
            <div key={note.id} className="card">
              <div className="space-between">
                <div>
                  <p className="note-title">{note.title}</p>
                  <p className="note-content">{note.content}</p>
                  <p className="small mt-2">{new Date(note.created_at).toLocaleString()}</p>
                </div>
              </div>

              <div className="row mt-2">
                <button className="btn" onClick={()=>generateAI(note)} disabled={loadingId && loadingId!==note.id}>
                  {loadingId===note.id ? "Generating..." : "✨ Generate AI"}
                </button>
                <button className="btn btn-danger" onClick={()=>deleteNote(note.id)}>Delete</button>
                <div style={{flex:1}} />
              </div>

              {note.ai_summary && (
                <div className="ai-box">
                  <strong>AI Summary</strong>
                  <p className="small">{note.ai_summary}</p>
                  <p className="small">Tags: {note.ai_tags}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <Modal open={modalOpen} title="AI Result" onClose={()=>setModalOpen(false)}>
        <pre style={{whiteSpace:"pre-wrap"}}>{modalContent}</pre>
      </Modal>
    </div>
  );
}
