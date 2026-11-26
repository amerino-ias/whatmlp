/* What MLP are you? — UI. State lives in localStorage so a refresh never loses progress. */
(function () {
  const W = window.WHATMLP;
  const API = window.WHATMLP_API;
  const KEY = "whatmlp:v1";
  const $app = document.getElementById("app");
  const STEPS = W.STEPS;
  const N = STEPS.length;
  const SEGMENTS = [
    { id: "tech", label: "🧑‍💻 Tech" },
    { id: "nontech", label: "🎅 Non-tech" },
    { id: "brony", label: "🦄 Certified pony expert" },
  ];

  // ---------- state ----------
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
  const fresh = () => ({ sid: uid(), nickname: "", segment: null, step: 0, answers: {}, result: null, submitted: false });
  let state = load() || fresh();
  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode: fine */ } }

  // ---------- helpers ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let toastTimer;
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg; el.classList.add("on");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("on"), 2200);
  }
  const progress = (i) => `<div class="progress" aria-label="Step ${i + 1} of ${N}">${STEPS.map((_, k) => `<span class="${k < i ? "done" : k === i ? "now" : ""}"></span>`).join("")}</div>`;
  const medal = (p) => `background: conic-gradient(${p.colors[0]}, ${p.colors[1]}, ${p.colors[2]}, ${p.colors[0]})`;

  function answer(step, a, quip) {
    state.answers[step.id] = a;
    state.step += 1;
    save();
    if (quip) toast(quip);
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------- screens ----------
  function render() {
    stopTimers();
    if (state.step === 0) return renderIntro();
    if (state.step > N) return renderResult();
    const step = STEPS[state.step - 1];
    ({ choice: renderChoice, bugs: renderBugs, order: renderOrder, lightning: renderLightning })[step.type](step, state.step - 1);
  }

  function renderIntro() {
    const preview = shuffle(W.PONIES).slice(0, 8).map((p) => p.mark).join(" ");
    $app.innerHTML = `
      <section class="card">
        <div class="kicker">🎄 Holiday edition · 6 quick steps · ~2 minutes</div>
        <h1>What MLP are you?</h1>
        <p>At work, <b>MLP</b> means the <b>Machine Learning Platform</b> team. Everywhere else it means <b>My Little Pony</b>.
        This season, we're finding out which pony you really are. Expect a quiz, a mini-game and a gingerbread puzzle.</p>
        <p style="font-size:28px; letter-spacing:4px; text-align:center">${preview}</p>
        <label class="lbl" for="nick">Your name or nickname (optional, shown in the herd stats)</label>
        <input id="nick" type="text" maxlength="40" placeholder="e.g. Sparkly Steve" value="${esc(state.nickname)}" />
        <label class="lbl">You are…</label>
        <div class="chips" id="seg">${SEGMENTS.map((s) => `<button class="chip ${state.segment === s.id ? "on" : ""}" data-id="${s.id}">${s.label}</button>`).join("")}</div>
        <div class="row"><button class="btn" id="go">Saddle up 🦄</button></div>
      </section>`;
    $app.querySelectorAll("#seg .chip").forEach((b) => b.onclick = () => {
      state.segment = b.dataset.id; save();
      $app.querySelectorAll("#seg .chip").forEach((x) => x.classList.toggle("on", x === b));
    });
    $app.querySelector("#go").onclick = () => {
      state.nickname = $app.querySelector("#nick").value.trim().slice(0, 40);
      state.step = 1; save(); render();
    };
  }

  function renderChoice(step, i) {
    $app.innerHTML = `${progress(i)}
      <section class="card">
        <div class="kicker">${esc(step.kicker)}</div>
        <h2>${esc(step.title)}</h2>
        <div class="grid" style="margin-top:14px">
          ${step.options.map((o, k) => `<button class="opt" data-k="${k}"><span class="e">${o.e}</span><span>${esc(o.label)}</span></button>`).join("")}
        </div>
        ${backRow()}
      </section>`;
    $app.querySelectorAll(".opt").forEach((b) => b.onclick = () => {
      const o = step.options[+b.dataset.k];
      b.classList.add("picked");
      setTimeout(() => answer(step, { d: o.d, pick: +b.dataset.k }, o.quip), 180);
    });
    wireBack();
  }

  const backRow = () => `<div class="row"><button class="btn ghost" id="back">← Back</button></div>`;
  function wireBack() {
    const b = $app.querySelector("#back");
    if (b) b.onclick = () => { state.step = Math.max(0, state.step - 1); save(); render(); };
  }

  // ---------- mini-game: squash the bugs ----------
  let timers = [];
  function stopTimers() { timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); timers = []; }

  function renderBugs(step, i) {
    $app.innerHTML = `${progress(i)}
      <section class="card">
        <div class="kicker">${esc(step.kicker)}</div>
        <h2>${esc(step.title)}</h2>
        <p class="sub">${esc(step.sub)}</p>
        <div class="hud"><span>🐛 <span id="hits">0</span></span><span>🎁 popped: <span id="gifts">0</span></span></div>
        <div class="timer"><i id="bar"></i></div>
        <div class="arena" id="arena"><div class="gb">🍪</div></div>
        <div class="row" id="ctl"><button class="btn green" id="start">Start! 🔨</button>${'<button class="btn ghost" id="back">← Back</button>'}</div>
      </section>`;
    wireBack();
    $app.querySelector("#start").onclick = startBugs;

    function startBugs() {
      const arena = $app.querySelector("#arena");
      const bar = $app.querySelector("#bar");
      $app.querySelector("#ctl").innerHTML = "";
      let hits = 0, gifts = 0, over = false;
      const $hits = $app.querySelector("#hits"), $gifts = $app.querySelector("#gifts");
      const DURATION = 10000, t0 = performance.now();
      const spawn = () => {
        const isGift = Math.random() < 0.2;
        const el = document.createElement("button");
        el.className = "it"; el.type = "button";
        el.textContent = isGift ? "🎁" : "🐛";
        el.setAttribute("aria-label", isGift ? "present, don't tap" : "bug");
        const r = arena.getBoundingClientRect();
        el.style.left = Math.random() * (r.width - 56) + "px";
        el.style.top = Math.random() * (r.height - 56) + "px";
        el.addEventListener("pointerdown", (ev) => {
          ev.preventDefault();
          if (over || el.classList.contains("gone")) return;
          el.classList.add("gone");
          if (isGift) { gifts++; $gifts.textContent = gifts; }
          else { hits++; $hits.textContent = hits; el.textContent = "💥"; }
        });
        arena.appendChild(el);
        timers.push(setTimeout(() => el.remove(), 1150));
      };
      timers.push(setInterval(spawn, 520));
      spawn();
      timers.push(setInterval(() => {
        const left = Math.max(0, 1 - (performance.now() - t0) / DURATION);
        bar.style.width = left * 100 + "%";
      }, 50));
      timers.push(setTimeout(() => {
        over = true;
        stopTimers();
        arena.querySelectorAll(".it").forEach((e) => e.remove());
        const meta = { hits, gifts };
        answer(step, { d: W.bugsDelta(meta), meta }, W.bugsQuip(meta));
      }, DURATION));
    }
  }

  // ---------- puzzle: bake the gingerbread model ----------
  function renderOrder(step, i) {
    const correct = step.items.map((x) => x.id);
    let deck; do { deck = shuffle(step.items); } while (deck.every((x, k) => x.id === correct[k]));
    const picked = [];
    const t0 = performance.now();
    $app.innerHTML = `${progress(i)}
      <section class="card">
        <div class="kicker">${esc(step.kicker)}</div>
        <h2>${esc(step.title)}</h2>
        <p class="sub">${esc(step.sub)}</p>
        <div class="grid" id="deck"></div>
        <div class="tray" id="tray"></div>
        <div class="row"><button class="btn ghost" id="undo" disabled>↶ Undo</button><button class="btn ghost" id="back">← Back</button></div>
      </section>`;
    wireBack();
    const $deck = $app.querySelector("#deck"), $tray = $app.querySelector("#tray"), $undo = $app.querySelector("#undo");
    const tech = state.segment !== "nontech";
    const draw = () => {
      $deck.innerHTML = deck.filter((x) => !picked.includes(x)).map((x) =>
        `<button class="opt" data-id="${x.id}"><span class="e">${x.e}</span><span>${esc(x.label)}${tech ? `<br><span class="tech">${esc(x.tech)}</span>` : ""}</span></button>`).join("");
      $tray.innerHTML = picked.map((x, k) => `<div class="slot"><span class="n">${k + 1}</span>${x.e} ${esc(x.label)}</div>`).join("");
      $undo.disabled = picked.length === 0;
      $deck.querySelectorAll(".opt").forEach((b) => b.onclick = () => {
        picked.push(step.items.find((x) => x.id === b.dataset.id));
        if (picked.length === step.items.length) finish(); else draw();
      });
    };
    $undo.onclick = () => { picked.pop(); draw(); };
    draw();

    function finish() {
      const seconds = (performance.now() - t0) / 1000;
      const ids = picked.map((x) => x.id);
      const ok = ids.every((id, k) => id === correct[k]);
      const servedUntasted = ids.indexOf("serve") < ids.indexOf("taste");
      $deck.innerHTML = "";
      $tray.innerHTML = picked.map((x, k) => `<div class="slot ${x.id === correct[k] ? "" : "bad"}"><span class="n">${k + 1}</span>${x.e} ${esc(x.label)}${x.id === correct[k] ? " ✅" : " ❌"}</div>`).join("");
      const meta = { correct: ok, seconds: Math.round(seconds * 10) / 10, servedUntasted };
      toast(W.orderQuip(meta));
      timers.push(setTimeout(() => answer(step, { d: W.orderDelta(meta), meta }), 1600));
    }
  }

  // ---------- lightning round ----------
  function renderLightning(step, i) {
    let q = 0; const picks = []; const d = {};
    const add = (x) => { for (const k in x) d[k] = (d[k] || 0) + x[k]; };
    const next = () => {
      stopTimers();
      if (q >= step.pairs.length) return answer(step, { d, meta: { picks } }, "⚡ Lightning round complete!");
      const p = step.pairs[q];
      $app.innerHTML = `${progress(i)}
        <section class="card">
          <div class="kicker">${esc(step.kicker)} · ${q + 1}/${step.pairs.length}</div>
          <h2>${esc(step.title)}</h2>
          <div class="timer"><i id="bar"></i></div>
          <div class="duel">
            <button class="opt" data-s="a"><span class="e">${p.a.e}</span>${esc(p.a.label)}</button>
            <button class="opt" data-s="b"><span class="e">${p.b.e}</span>${esc(p.b.label)}</button>
          </div>
        </section>`;
      const t0 = performance.now(), bar = $app.querySelector("#bar");
      timers.push(setInterval(() => { bar.style.width = Math.max(0, 1 - (performance.now() - t0) / 5000) * 100 + "%"; }, 50));
      timers.push(setTimeout(() => { picks.push("timeout"); add(step.timeout); toast("⏰ Frozen like a snowman!"); q++; next(); }, 5000));
      $app.querySelectorAll(".opt").forEach((b) => b.onclick = () => { picks.push(b.dataset.s); add(p[b.dataset.s].d); q++; next(); });
    };
    next();
  }

  // ---------- result ----------
  function renderResult() {
    if (!state.result) {
      const { traits, ranked } = W.score(state.answers);
      const top = ranked[0];
      // map similarity (-1..1) to a friendly %
      const pct = (s) => Math.max(1, Math.min(99, Math.round(50 + s * 49)));
      state.result = {
        pony: top.pony.id,
        matchPct: pct(top.sim),
        top3: ranked.slice(0, 3).map((r) => ({ id: r.pony.id, pct: pct(r.sim) })),
        traits,
        at: new Date().toISOString(),
      };
      save();
    }
    const r = state.result;
    const p = W.PONIES.find((x) => x.id === r.pony);
    const others = r.top3.slice(1).map((x) => ({ ...x, p: W.PONIES.find((y) => y.id === x.id) }));
    const herdLink = API.enabled ? "herd.html" : null;
    $app.innerHTML = `
      <section class="card result-hero">
        <div class="kicker">${state.nickname ? esc(state.nickname) + ", you are…" : "You are…"}</div>
        <div class="medallion" style="${medal(p)}">${p.mark}</div>
        <p class="pony-name">${esc(p.name)}</p>
        <p class="pony-title">MLP role: ${esc(p.title)}</p>
        <p class="tagline">“${esc(p.tagline)}”</p>
        <p><b>${r.matchPct}%</b> pony match</p>
        <div class="facts">
          <div class="fact"><b>🦸 Superpower</b>${esc(p.superpower)}</div>
          <div class="fact"><b>🧊 Kryptonite</b>${esc(p.kryptonite)}</div>
          <div class="fact"><b>🎄 Christmas tradition</b>${esc(p.xmas)}</div>
        </div>
        <div style="text-align:left">
          <b>Runners-up in the herd</b>
          <div class="bars">${others.map((o) => `<div class="bar"><span>${o.p.mark} ${esc(o.p.name)}</span><span class="track"><span class="fill" style="display:block;width:${o.pct}%"></span></span><span>${o.pct}%</span></div>`).join("")}</div>
        </div>
        <div id="herd" style="text-align:left"></div>
        <div class="gift">
          ${herdLink
            ? `<h2 style="color:#fff">🎁 Unwrap the herd board</h2>
               <p>See which pony your colleagues got, and how the tech and non-tech herds compare.</p>`
            : `<h2 style="color:#fff">🎁 Spread the holiday magic</h2>
               <p>Challenge your colleagues: who's the Rainbow Dash of your team, and who is secretly Discord?</p>`}
          <div class="row">
            ${herdLink ? `<a class="btn gold" href="${esc(herdLink)}">See the whole herd →</a>` : ""}
            <button class="btn ghost" style="color:#fff;box-shadow:inset 0 0 0 2px #fff8" id="share">Share my pony 📣</button>
          </div>
          <div class="teaser">🔒 <b>Coming soon:</b> find out which member of the MLP team shares your pony. Your teammate twin is still in the stable…</div>
        </div>
        <div class="row" style="justify-content:center"><button class="btn ghost" id="again">🔁 Take it again</button></div>
      </section>`;
    $app.querySelector("#again").onclick = () => { const nick = state.nickname, seg = state.segment; state = fresh(); state.nickname = nick; state.segment = seg; state.step = 1; save(); render(); };
    $app.querySelector("#share").onclick = async () => {
      const text = `I'm ${p.name} ${p.mark}: "${p.title}" of the ML Platform herd! What MLP are you? 🎄`;
      const url = location.href.split("#")[0];
      try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); toast("Copied! Paste it in Slack 📋"); } } catch (e) { /* cancelled */ }
    };
    confetti();
    submit().then(loadHerd);
  }

  async function submit() {
    if (state.submitted || !API.enabled) return;
    const r = state.result;
    const meta = {};
    for (const k in state.answers) meta[k] = state.answers[k].meta ?? state.answers[k].pick;
    try {
      const ok = await API.saveResult({ sessionId: state.sid, nickname: state.nickname || null, segment: state.segment, pony: r.pony,
        runnerUp: r.top3[1]?.id ?? null, matchPct: r.matchPct, traits: r.traits, answers: meta });
      if (ok) { state.submitted = true; save(); }
    } catch (e) { /* offline: keep it local, retry on next visit */ }
  }

  async function loadHerd() {
    if (!API.enabled) return;
    try {
      const s = await API.herdStats();
      const total = s.total || 0;
      if (!total) return;
      const mine = s.ponies?.[state.result.pony] || 0;
      const top = Object.entries(s.ponies || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const p = W.PONIES.find((x) => x.id === state.result.pony);
      document.getElementById("herd").innerHTML = `
        <p style="margin-top:18px"><b>The herd so far:</b> ${total} colleague${total === 1 ? "" : "s"} galloped through. You're one of <b>${mine}</b> ${esc(p.name)}${mine === 1 ? "" : "s"}.</p>
        <div class="bars">${top.map(([id, n]) => { const q = W.PONIES.find((x) => x.id === id); if (!q) return ""; return `<div class="bar"><span>${q.mark} ${esc(q.name)}</span><span class="track"><span class="fill" style="display:block;width:${Math.round((n / top[0][1]) * 100)}%"></span></span><span>${n}</span></div>`; }).join("")}</div>`;
    } catch (e) { /* stats are a bonus */ }
  }

  // ---------- festive extras ----------
  function confetti() {
    const marks = ["🎄", "⭐", "🦄", "❄️", "🎁", "🍬"];
    for (let k = 0; k < 28; k++) {
      const s = document.createElement("span");
      s.textContent = marks[k % marks.length];
      s.style.cssText = `position:fixed;top:-40px;left:${Math.random() * 100}vw;font-size:${18 + Math.random() * 18}px;z-index:20;pointer-events:none;transition:transform ${1.6 + Math.random()}s cubic-bezier(.2,.6,.4,1),opacity 2.4s`;
      document.body.appendChild(s);
      requestAnimationFrame(() => requestAnimationFrame(() => { s.style.transform = `translate(${(Math.random() - 0.5) * 200}px, ${window.innerHeight + 80}px) rotate(${Math.random() * 720}deg)`; s.style.opacity = "0.2"; }));
      setTimeout(() => s.remove(), 3000);
    }
  }

  (function snow() {
    const c = document.getElementById("snow"), ctx = c.getContext("2d");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let flakes = [];
    const resize = () => { c.width = innerWidth; c.height = innerHeight; flakes = Array.from({ length: Math.min(140, innerWidth / 8) }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, r: 1 + Math.random() * 3, s: 0.3 + Math.random() * 1.1, w: Math.random() * 6 })); };
    resize(); addEventListener("resize", resize);
    (function tick() {
      ctx.clearRect(0, 0, c.width, c.height); ctx.fillStyle = "rgba(255,255,255,.8)";
      for (const f of flakes) { f.y += f.s; f.w += 0.01; f.x += Math.sin(f.w) * 0.4; if (f.y > c.height) { f.y = -5; f.x = Math.random() * c.width; } ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); }
      requestAnimationFrame(tick);
    })();
  })();

  render();
})();
