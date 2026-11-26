# 🦄 What MLP are you? 🎄

A festive, 2-minute quiz for tech and non-tech colleagues. **MLP** = our **Machine Learning Platform** team = **My Little Pony**.
Six quick steps → your pony, your "MLP role", superpower, kryptonite and Christmas tradition → share it and check the herd board.

Fully static: **GitHub Pages** hosts it, and a free **Supabase** Postgres stores results (optional). No server, no VPN, no login.

```
 browser (localStorage keeps progress)
   │  site/ on GitHub Pages
   ├── POST /rest/v1/results          ─┐  Supabase (anon key, row-level security:
   └── POST /rest/v1/rpc/herd_stats   ─┘  insert-only + an aggregate stats function)
```

## Quick start

```bash
make dev        # http://localhost:8000  (results stay in the browser)
make test       # balance check + full playthrough in headless Chrome (desktop + mobile)
make preview    # build dist/ and serve exactly what GitHub Pages will serve
```

Pushing to `main` deploys to GitHub Pages (`.github/workflows/pages.yml`).

## Turn on herd stats (Supabase, free tier)

1. Create a project at [supabase.com](https://supabase.com).
2. Apply the schema: paste `supabase/schema.sql` into the SQL Editor, or run `SUPABASE_DB_URL=postgresql://… make db`.
3. In the GitHub repo, go to **Settings → Secrets and variables → Actions → Variables** and add `SUPABASE_URL` (`https://<ref>.supabase.co`) and `SUPABASE_ANON_KEY` (Project Settings → API → anon/publishable key).
4. Re-run the "Deploy quiz to GitHub Pages" workflow.

The anon key is public by design. Row-level security lets it only **insert** validated rows and call `herd_stats()`.
Nobody can read raw rows, edit them or delete them through the page.

## The herd (16 ponies)

| Pony | Mark | MLP role |
|---|---|---|
| Twilight Sparkle | ✨ | Principal Architect of Friendship |
| Rainbow Dash | ⚡ | 10x Latency Slayer |
| Pinkie Pie | 🎈 | Chief Morale & Emoji Officer |
| Applejack | 🍎 | On-Call Hero |
| Rarity | 💎 | Data-Viz Couturier |
| Fluttershy | 🦋 | Data Quality Whisperer |
| Princess Celestia | ☀️ | Head of Platform (Day Shift) |
| Princess Luna | 🌙 | Nightly Batch Guardian |
| Discord | 🌀 | Chaos Engineer |
| Derpy (Muffins) | 🧁 | Chief Muffin Delivery Officer |
| Spike (honorary pony) | 🐉 | The Agent Who Actually Runs the Scripts |
| Starlight Glimmer | ✳️ | The Great Refactorer |
| The Great and Powerful Trixie | 🎩 | Great and Powerful Demo Engineer |
| Zecora | 🧪 | Prompt Alchemist |
| Big McIntosh | 🍏 | Senior Minimalist ("Eeyup.") |
| DJ Pon-3 | 🎧 | Streaming & Throughput DJ |

Bench for later: Princess Cadance, Shining Armor, Queen Chrysalis, Octavia, Sunset Shimmer, Maud Pie, the Cutie Mark Crusaders, Granny Smith.

## The 6 steps

1. **Wardrobe check:** pick your ugly Christmas sweater
2. **Christmas Eve, 23:47:** something broke, what do you do?
3. **Mini-game:** squash the 🐛 bugs before they eat the gingerbread, without popping the 🎁 presents (10 s)
4. **Puzzle:** bake the Gingerbread Model by putting the steps in order (secretly an ML pipeline: ingest → features → train → evaluate → deploy)
5. **Secret Santa:** your gift strategy
6. **Lightning round:** 3 this-or-that picks, 5 seconds each

Each answer nudges 10 traits (brains, speed, party, grit, style, care, chaos, royal, night, show). The pony whose profile best
matches yours (centred cosine, after subtracting the average player) wins. `make simulate` plays every combination: each pony wins 3–10% of the time.

## Layout

```
site/            the whole app (index.html quiz, herd.html board, js/data.js content + scoring, js/app.js UI, js/api.js Supabase)
supabase/        schema.sql (table, RLS, herd_stats function)
tools/           build.py (site → dist + config), simulate.js, e2e.py
```

## Later: MLP team ↔ pony analogy
Each pony in `site/js/data.js` can get a `teamTwin` field. The result page and herd board already show a "coming soon" teaser.

Fan-made parody for an internal holiday event. Not affiliated with Hasbro.
