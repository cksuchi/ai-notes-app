// app/auth/register/page.js
"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const router = useRouter();

  const handle = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return alert(error.message);
    alert("Registered. Check your email for verification (or disable confirm-email for dev).");
    router.push("/auth/login");
  };

  return (
    <div className="container">
      <div className="card" style={{maxWidth:520, margin:"0 auto"}}>
        <h2>Register</h2>
        <form onSubmit={handle} className="mt-2">
          <input className="input" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <div style={{height:8}} />
          <input className="input" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
          <div style={{height:8}} />
          <button className="btn" type="submit">Create account</button>
        </form>
      </div>
    </div>
  );
}
