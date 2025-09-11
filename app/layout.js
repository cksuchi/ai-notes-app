// app/layout.js
import "../styles/globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "AI Notes",
  description: "AI-powered notes with Supabase & Gemini",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
