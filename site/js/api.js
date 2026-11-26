/* Tiny Supabase REST client (no SDK). With no config, everything is a no-op and results stay in the browser. */
(function () {
  const CFG = window.WHATMLP_CONFIG || {};
  const base = (CFG.supabaseUrl || "").replace(/\/$/, "");
  const key = CFG.supabaseAnonKey;
  const enabled = Boolean(base && key);
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };

  async function saveResult(r) {
    if (!enabled) return false;
    const res = await fetch(`${base}/rest/v1/results`, {
      method: "POST",
      headers: { ...headers, Prefer: "return=minimal" },
      body: JSON.stringify({
        session_id: r.sessionId, nickname: r.nickname, segment: r.segment, pony: r.pony,
        runner_up: r.runnerUp, match_pct: r.matchPct, traits: r.traits, answers: r.answers,
      }),
    });
    return res.ok;
  }

  async function herdStats() {
    if (!enabled) return null;
    const res = await fetch(`${base}/rest/v1/rpc/herd_stats`, { method: "POST", headers, body: "{}" });
    if (!res.ok) throw new Error(`stats ${res.status}`);
    return res.json();
  }

  window.WHATMLP_API = { enabled, saveResult, herdStats };
})();
