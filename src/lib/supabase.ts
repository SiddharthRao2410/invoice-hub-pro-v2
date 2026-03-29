import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL!;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY!;

export const supabase = createClient(
  "https://diajtnzksvburgqlahkp.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpYWp0bnprc3ZidXJncWxhaGtwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyMTYwNzMsImV4cCI6MjA4NTc5MjA3M30.t4j4RmnPnxy_bsR4sL6eUgeXuO7KY-xUl4v2tX_d6hE"
);
