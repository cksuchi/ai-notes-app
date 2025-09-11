// lib/supabaseClient.js
import { createClient } from "@supabase/supabase-js";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY || null;

// client-side safe supabase
export const supabase = createClient(URL, ANON);

// server-side client (use only in server/API files)
export const supabaseServer = SERVICE_ROLE
  ? createClient(URL, SERVICE_ROLE)
  : null;
