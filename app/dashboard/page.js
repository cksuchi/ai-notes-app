// app/dashboard/page.js
"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const [title,setTitle]=useState("");
  const [content,setContent]=useState("");
  const [user,setUser]=useState(null);
  const router = useRouter();

  useEffect(()=>{
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) router.push("/auth/login");
      else setUser(session.user);
    });
  },[router]);

  const save = async (e) => {
    e.preventDefault();
    if (!title || !content) return alert("Fill title & content");

    // ensure user present
    const { data: { session } } = await supabase.auth.getSession();
    const u = session?.user;
    if (!u) return router.push("/auth/login");

    const { data, error } = await supabase.from("notes").insert([{
      title, content, user_id: u.id
    }]);

    if (error) return alert("Save failed: " + error.message);
    setTitle(""); setContent("");
    alert("Saved! Go to Saved Notes to manage.");
  };
  async function generateAiNote(content) {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: content }),
  });

  const data = await res.json();
  if (data.success) {
    alert("AI Suggestion: " + data.data);
  } else {
    alert("AI Error: " + data.error);
  }
}


  return (
    <div className="container">
      <div className="card" style={{maxWidth:800, margin:"0 auto"}}>
        <h2>Create Note</h2>
        <form onSubmit={save} className="mt-2">
          <input className="input" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
          <div style={{height:8}} />
          <textarea className="input" placeholder="Write your note..." value={content} onChange={e=>setContent(e.target.value)} style={{minHeight:160}} />
          <div style={{height:12}} />
          <div className="row">
            <button className="btn" type="submit">Save Note</button>
            <a href="/notes" className="btn secondary" style={{textDecoration:"none",display:"inline-flex",alignItems:"center"}}>View Saved</a>
            <button 
  onClick={() => generateAiNote(note.content)} 
  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
>
  Generate AI
</button>

          </div>
        </form>
      </div>
    </div>
  );
}
