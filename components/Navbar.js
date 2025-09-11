// components/Navbar.js
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState("dark");
  const router = useRouter();

  useEffect(() => {
    // read theme from localStorage
    const t = localStorage.getItem("theme") || "dark";
    setTheme(t);
    document.documentElement.classList.toggle("light", t === "light");
    supabase.auth.getSession().then(({ data: { session } }) => setUser(session?.user ?? null));
    const sub = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  const toggleTheme = () => {
    const t = theme === "dark" ? "light" : "dark";
    setTheme(t);
    localStorage.setItem("theme", t);
    document.documentElement.classList.toggle("light", t === "light");
  };

  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  return (
    <div className="header container">
      <div className="brand">
        <Link href="/dashboard">✨ AI Notes</Link>
      </div>
      <div className="row nav-links">
        <Link href="/dashboard">Create</Link>
        <Link href="/notes">Saved</Link>
        {user ? (
          <>
            <span className="small">{user.email}</span>
            <button className="btn secondary" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link href="/auth/login" className="small">Login</Link>
            <Link href="/auth/register" className="btn">Register</Link>
          </>
        )}
        <button className="btn" onClick={toggleTheme} title="Toggle theme" style={{marginLeft:8}}>
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </div>
    </div>
  );
}
