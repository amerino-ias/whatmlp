// Local/dev config. The GitHub Pages build (tools/build.py) overwrites this from repo variables.
// Supabase anon keys are meant to be public: row-level security only allows inserting results.
window.WHATMLP_CONFIG = {
  supabaseUrl: null,     // e.g. "https://abcdefgh.supabase.co"
  supabaseAnonKey: null, // Supabase → Project Settings → API → anon / publishable key
};
