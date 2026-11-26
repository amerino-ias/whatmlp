"""Build the GitHub Pages site: copy site/ to dist/ and write config.js.

  python3 tools/build.py [--supabase-url https://xyz.supabase.co --supabase-key <anon key>]
Defaults come from the env vars SUPABASE_URL / SUPABASE_ANON_KEY (set as GitHub repo variables).
"""
import argparse, json, os, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "site", ROOT / "dist"
ap = argparse.ArgumentParser()
ap.add_argument("--supabase-url", default=os.getenv("SUPABASE_URL") or None)
ap.add_argument("--supabase-key", default=os.getenv("SUPABASE_ANON_KEY") or None)
a = ap.parse_args()

shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(SRC, OUT)
cfg = {"supabaseUrl": a.supabase_url, "supabaseAnonKey": a.supabase_key}
(OUT / "config.js").write_text(f"window.WHATMLP_CONFIG = {json.dumps(cfg, indent=2)};\n")
(OUT / ".nojekyll").write_text("")
print(f"Built {OUT} (herd stats {'ON' if a.supabase_url and a.supabase_key else 'OFF: browser-only'})")
