"use client";
import { useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    const handleSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (data?.session) {
        router.push("/dashboard"); // redirect logged in users
      } else {
        router.push("/auth/login"); // fallback if no session
      }
    };
    handleSession();
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-lg text-gray-600">Finishing login... ⏳</p>
    </div>
  );
}
