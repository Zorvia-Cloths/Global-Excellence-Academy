// =========================================================
// SUPABASE CONFIGURATION — edit these two lines only.
// Used by BOTH the public website (script.js) and the
// admin panel (admin.js), so you only update credentials here.
// =========================================================
const SUPABASE_URL = "https://wnkkekiuygzygpoktegs.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indua2tla2l1eWd6eWdwb2t0ZWdzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc0OTM4OTMsImV4cCI6MjEwMzA2OTg5M30.vfxdcS4d5_OztQO9FMPXM7-cc86DBoW0IJywJPkimUI";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
