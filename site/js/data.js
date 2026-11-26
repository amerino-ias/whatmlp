/* What MLP are you? — content + scoring (no DOM here, so it can be unit-tested in node). */
(function (root) {
  // Trait axes every answer nudges. Ponies are profiles on the same axes; best cosine match wins.
  const TRAITS = ["brains", "speed", "party", "grit", "style", "care", "chaos", "royal", "night", "show"];

  // t(brains, speed, party, grit, style, care, chaos, royal, night, show)
  const t = (...v) => Object.fromEntries(TRAITS.map((k, i) => [k, v[i] || 0]));

  const PONIES = [
    { id: "twilight", name: "Twilight Sparkle", mark: "✨", colors: ["#a66ebe", "#263773", "#ed438a"],
      title: "Principal Architect of Friendship",
      tagline: "You write the design doc for the design doc.",
      superpower: "You have actually read the documentation. All of it. Twice.",
      kryptonite: "47 open tabs and a checklist about the checklist.",
      xmas: "You colour-code the family gift list by priority and SLA.",
      traits: t(3, 0, 0, 1, 0, 1, 0, 2, 1, 0) },
    { id: "rainbow", name: "Rainbow Dash", mark: "⚡", colors: ["#6aaadd", "#ee4144", "#fde26a"],
      title: "10x Latency Slayer",
      tagline: "Shipped before stand-up ended. p99 is 20% cooler.",
      superpower: "Turning a 3-hour job into 10 seconds flat.",
      kryptonite: "Waiting. For anything. Especially CI.",
      xmas: "All presents delivered in one sonic rainboom. Wrapping optional.",
      traits: t(0, 3, 1, 1, 0, 0, 1, 0, 0, 2) },
    { id: "pinkie", name: "Pinkie Pie", mark: "🎈", colors: ["#f5b7d0", "#ec4f9c", "#9ad6ee"],
      title: "Chief Morale & Emoji Officer",
      tagline: "You throw a party for every green build.",
      superpower: "You know everyone's birthday and their favourite Slack emoji.",
      kryptonite: "A meeting with zero GIFs.",
      xmas: "You've been planning the team party since January.",
      traits: t(0, 1, 3, 0, 0, 1, 2, 0, 0, 1) },
    { id: "applejack", name: "Applejack", mark: "🍎", colors: ["#fbba64", "#fef6af", "#ea4f3c"],
      title: "On-Call Hero",
      tagline: "Honest dashboards. Honest SLAs. Honest apple pie.",
      superpower: "Fixing prod at 3am and still showing up to stand-up.",
      kryptonite: "Anyone fudging the metrics.",
      xmas: "You bake cider for the whole floor and refuse all help.",
      traits: t(1, 1, 0, 3, 0, 1, 0, 0, 0, 0) },
    { id: "rarity", name: "Rarity", mark: "💎", colors: ["#ebeff1", "#5e51a3", "#8a4ea0"],
      title: "Data-Viz Couturier",
      tagline: "Default matplotlib colours? Darling, no.",
      superpower: "Making a pie chart people actually want to look at.",
      kryptonite: "Comic Sans in an exec deck.",
      xmas: "Your wrapping paper costs more than the gift.",
      traits: t(0, 0, 1, 0, 3, 1, 0, 0, 0, 2) },
    { id: "fluttershy", name: "Fluttershy", mark: "🦋", colors: ["#fdf6af", "#f3b6cf", "#7fc8a9"],
      title: "Data Quality Whisperer",
      tagline: "You gently talk angry pipelines down off the ledge.",
      superpower: "Flaky tests just… behave around you.",
      kryptonite: "Being asked to present at the all-hands.",
      xmas: "You adopt every abandoned notebook in the workspace.",
      traits: t(1, 0, 0, 0, 1, 3, 0, 0, 0, 0) },
    { id: "celestia", name: "Princess Celestia", mark: "☀️", colors: ["#fff7fb", "#f6c7e3", "#9edbf9"],
      title: "Head of Platform (Day Shift)",
      tagline: "You raise the sun, the budget and team spirit.",
      superpower: "Answering every approval request with calm, ancient wisdom.",
      kryptonite: "1,000 years old and still asked to fill in the timesheet.",
      xmas: "You give everyone the afternoon off and call it a policy.",
      traits: t(1, 0, 0, 1, 1, 1, 0, 3, 0, 1) },
    { id: "luna", name: "Princess Luna", mark: "🌙", colors: ["#2f3a76", "#4f6fb5", "#a6c8ff"],
      title: "Nightly Batch Guardian",
      tagline: "You watch over the 3am jobs so the herd can sleep.",
      superpower: "Debugging best when the moon is up and Slack is quiet.",
      kryptonite: "Meetings before 10am.",
      xmas: "Presents get opened at midnight. Obviously.",
      traits: t(1, 0, 0, 1, 0, 0, 0, 2, 3, 0) },
    { id: "discord", name: "Discord", mark: "🌀", colors: ["#7f5a3a", "#c0c0c0", "#f0e38c"],
      title: "Chaos Engineer",
      tagline: "It works on my dimension.",
      superpower: "Finding the bug by randomly unplugging things. It works.",
      kryptonite: "A perfectly stable system. Boring.",
      xmas: "Your gift is a box containing a smaller, angrier box.",
      traits: t(1, 0, 1, 0, 0, 0, 3, 1, 0, 1) },
    { id: "derpy", name: "Derpy (Muffins)", mark: "🧁", colors: ["#c9cbd1", "#fdf6a9", "#a7d3ee"],
      title: "Chief Muffin Delivery Officer",
      tagline: "You always deliver. Sometimes to the right address.",
      superpower: "Unstoppable optimism. Prod went down? Muffin?",
      kryptonite: "Doors. Shelves. Staging environments.",
      xmas: "You accidentally deploy the Christmas lights to production. They look great.",
      traits: t(0, 1, 1, 1, 0, 2, 2, 0, 0, 0) },
    { id: "spike", name: "Spike (honorary pony)", mark: "🐉", colors: ["#9b6fce", "#5ecb6e", "#c0f08a"],
      title: "The Agent Who Actually Runs the Scripts",
      tagline: "You do everyone's chores and breathe fire on the backlog.",
      superpower: "Turning a vague request into a merged PR.",
      kryptonite: "Being called “just the assistant”.",
      xmas: "You write and send everyone's cards. By dragon-fire mail.",
      traits: t(1, 1, 0, 1, 0, 3, 0, 0, 2, 0) },
    { id: "starlight", name: "Starlight Glimmer", mark: "✳️", colors: ["#e7aee5", "#7f3b8f", "#59c2c0"],
      title: "The Great Refactorer",
      tagline: "Let's make all the microservices… equal.",
      superpower: "Rewriting the whole codebase over one weekend.",
      kryptonite: "Being told “if it ain't broke…”.",
      xmas: "You re-order the advent calendar for efficiency.",
      traits: t(2, 0, 0, 1, 0, 0, 2, 1, 0, 0) },
    { id: "trixie", name: "The Great and Powerful Trixie", mark: "🎩", colors: ["#7fb4e6", "#e9f0f9", "#4a69a8"],
      title: "Great and Powerful Demo Engineer",
      tagline: "The POC works perfectly. On stage. Once.",
      superpower: "Selling a 2-line notebook as AGI.",
      kryptonite: "Live Q&A.",
      xmas: "Magic-trick gifts. The gift disappears. Forever.",
      traits: t(0, 0, 1, 0, 1, 0, 1, 0, 0, 3) },
    { id: "zecora", name: "Zecora", mark: "🧪", colors: ["#3b3b3b", "#e5e5e5", "#f6b33a"],
      title: "Prompt Alchemist",
      tagline: "You speak in rhyme, and the model obeys in time.",
      superpower: "One mysterious notebook cures any pipeline ailment.",
      kryptonite: "Prompts with no rhyme or reason.",
      xmas: "Your hot cocoa might grant visions.",
      traits: t(2, 0, 0, 0, 1, 1, 0, 0, 2, 0) },
    { id: "bigmac", name: "Big McIntosh", mark: "🍏", colors: ["#e44a3a", "#f6a540", "#7fbf5f"],
      title: "Senior Minimalist",
      tagline: "Eeyup.",
      superpower: "One-word code reviews that are always right.",
      kryptonite: "Stand-ups longer than 15 seconds.",
      xmas: "You carry the whole tree in from the forest. Alone. Saying nothing.",
      traits: t(0, 0, 0, 3, 0, 2, 0, 0, 1, 0) },
    { id: "djpon3", name: "DJ Pon-3", mark: "🎧", colors: ["#f4f7ff", "#3f8fe0", "#78d4f0"],
      title: "Streaming & Throughput DJ",
      tagline: "Real-time pipelines. Drop the bass, not the packets.",
      superpower: "Keeping 400 events/sec and the party going.",
      kryptonite: "Batch jobs that run once a day. Snooze.",
      xmas: "You turn the office party into a rave by 11pm.",
      traits: t(0, 2, 2, 0, 1, 0, 1, 0, 2, 1) },
  ];

  // The 6 steps. `d` = trait deltas.
  const STEPS = [
    { id: "sweater", type: "choice", kicker: "Step 1 · Wardrobe check",
      title: "Pick your ugly Christmas sweater",
      options: [
        { e: "🧶", label: "Hand-knitted, perfectly symmetrical, yarn source documented", d: { brains: 2, style: 1, grit: 1 }, quip: "Peer-reviewed knitwear. Respect." },
        { e: "🏁", label: "Racing stripes, already sweaty from sledding", d: { speed: 2, show: 1 }, quip: "Gotta go fast, even in wool." },
        { e: "💡", label: "LED-blinking, plays Jingle Bells, has a pocket for cake", d: { party: 2, chaos: 1 }, quip: "The battery pack is load-bearing." },
        { e: "💎", label: "Designer cashmere. “It's not ugly, it's avant-garde.”", d: { style: 3 }, quip: "Fashion forward, darling." },
        { e: "🦌", label: "Fluffy hand-me-down with a little reindeer you rescued", d: { care: 2, grit: 1 }, quip: "The reindeer says thank you." },
        { e: "🌌", label: "Black with tiny constellations. Midnight only.", d: { night: 2, royal: 1 }, quip: "Mysterious. Nocturnal. Noted." },
      ] },
    { id: "incident", type: "choice", kicker: "Step 2 · Christmas Eve, 23:47",
      title: "Something important just broke (the model, the website, the oven…). You:",
      options: [
        { e: "📝", label: "Open a doc: “Incident 2026-12-24: root cause (draft v1)”", d: { brains: 2, royal: 1 }, quip: "Section 1: Timeline. Section 2: Feelings." },
        { e: "⚡", label: "Fix it in 4 minutes flat, then brag about it on Slack", d: { speed: 2, show: 2 }, quip: "Screenshot posted before the fix is merged." },
        { e: "🧰", label: "Fix it quietly, no fuss, then back to dinner", d: { grit: 3 }, quip: "Nobody even noticed. That's the point." },
        { e: "🎉", label: "Post a GIF, rally everyone, turn it into a party", d: { party: 2, care: 1 }, quip: "Incident channel renamed #festive-war-room." },
        { e: "🦉", label: "You were awake anyway. The night is your domain.", d: { night: 3 }, quip: "The moon saw everything." },
        { e: "🙃", label: "Honestly? You might be the reason it broke.", d: { chaos: 3 }, quip: "Ho ho… oh no." },
      ] },
    { id: "bugs", type: "bugs", kicker: "Step 3 · Mini-game",
      title: "Squash the bugs before they eat the gingerbread!",
      sub: "Tap the 🐛 bugs. Don't pop the 🎁 presents. You've got 10 seconds." },
    { id: "bake", type: "order", kicker: "Step 4 · Puzzle",
      title: "Bake the Gingerbread Model",
      sub: "Tap the steps in the right order. (Psst, tech folks: it's an ML pipeline.)",
      items: [
        { id: "gather", e: "🥚", label: "Gather the ingredients", tech: "ingest data" },
        { id: "mix", e: "🥣", label: "Mix the dough", tech: "feature engineering" },
        { id: "bake", e: "🔥", label: "Bake it", tech: "train" },
        { id: "taste", e: "😋", label: "Taste test", tech: "evaluate" },
        { id: "serve", e: "🎁", label: "Serve it to the family", tech: "deploy" },
      ] },
    { id: "santa", type: "choice", kicker: "Step 5 · Secret Santa",
      title: "What's your gift strategy?",
      options: [
        { e: "📊", label: "A spreadsheet of everyone's wishlists, cross-referenced", d: { brains: 2, grit: 1 }, quip: "VLOOKUP of love." },
        { e: "🧵", label: "Something handmade that took 40 hours", d: { care: 2, style: 1 }, quip: "They will cry. Happy tears." },
        { e: "🎀", label: "Something glamorous, wrapped better than the gift itself", d: { style: 2, show: 1 }, quip: "Unboxing video incoming." },
        { e: "🥳", label: "A surprise party. The party IS the gift.", d: { party: 3 }, quip: "Balloons are already inflating." },
        { e: "🦆", label: "A rubber duck that is secretly a cursed artifact", d: { chaos: 2, show: 1 }, quip: "It quacks at 3am. Only at 3am." },
        { e: "👑", label: "Generous gifts for everyone, plus next year's budget approved", d: { royal: 3, care: 1 }, quip: "Long live the (budget) crown." },
      ] },
    { id: "lightning", type: "lightning", kicker: "Step 6 · Lightning round",
      title: "Quick! No overthinking. 5 seconds each.",
      pairs: [
        { a: { e: "☀️", label: "Early bird", d: { royal: 1, grit: 1 } }, b: { e: "🌙", label: "Night owl", d: { night: 2 } } },
        { a: { e: "📋", label: "Plan everything", d: { brains: 1, grit: 1 } }, b: { e: "🎲", label: "Wing it", d: { chaos: 1, party: 1 } } },
        { a: { e: "🎤", label: "Centre stage", d: { show: 2 } }, b: { e: "🫖", label: "Behind the scenes", d: { care: 1, grit: 1 } } },
      ],
      timeout: { care: 0.5, chaos: 0.5 } },
  ];

  // Mini-game / puzzle outcomes → trait deltas (kept here so they're testable).
  function bugsDelta({ hits, gifts }) {
    const d = {};
    const add = (k, v) => (d[k] = (d[k] || 0) + v);
    if (hits >= 12) { add("speed", 3); add("show", 1); }
    else if (hits >= 7) { add("speed", 2); add("grit", 1); }
    else if (hits >= 3) { add("grit", 1); add("care", 1); }
    else { add("care", 2); }
    if (gifts >= 2) { add("chaos", 2); add("party", 1); }
    return d;
  }
  function bugsQuip({ hits, gifts }) {
    if (hits < 3) return "You couldn't bring yourself to hurt them. Very gentle.";
    if (gifts >= 2) return `${gifts} presents popped. Someone's getting coal.`;
    if (hits >= 12) return `${hits} bugs squashed. The gingerbread is safe!`;
    return `${hits} bugs squashed. Solid on-call energy.`;
  }

  function orderDelta({ correct, seconds, servedUntasted }) {
    const d = {};
    const add = (k, v) => (d[k] = (d[k] || 0) + v);
    if (correct && seconds < 12) { add("brains", 2); add("speed", 1); }
    else if (correct) { add("brains", 1); add("grit", 2); }
    else { add("chaos", 1); add("party", 1); }
    if (servedUntasted) { add("show", 1); add("chaos", 1); }
    return d;
  }
  function orderQuip({ correct, seconds, servedUntasted }) {
    if (correct && seconds < 12) return `Perfect pipeline in ${seconds.toFixed(1)}s. Michelin-starred MLOps.`;
    if (correct) return "Perfect pipeline. Slow-baked, like all the best things.";
    if (servedUntasted) return "You served it without tasting it. Bold YOLO deploy!";
    return "Creative ordering. The family is… intrigued.";
  }

  function addInto(v, d) { for (const k in d || {}) v[k] = (v[k] || 0) + d[k]; return v; }

  // Centred cosine (Pearson): compares the *shape* of your traits, so all-rounder ponies don't hog the wins.
  function cosine(a, b) {
    const ma = TRAITS.reduce((s, k) => s + (a[k] || 0), 0) / TRAITS.length;
    const mb = TRAITS.reduce((s, k) => s + (b[k] || 0), 0) / TRAITS.length;
    let dot = 0, na = 0, nb = 0;
    for (const k of TRAITS) { const x = (a[k] || 0) - ma, y = (b[k] || 0) - mb; dot += x * y; na += x * x; nb += y * y; }
    return na && nb ? dot / Math.sqrt(na * nb) : 0;
  }

  // Expected trait totals for a "random" player. Subtracting it means rare traits (style, care…) count
  // as much as common ones (grit, speed…), which keeps every pony winnable. Check with tools/simulate.js.
  const BASELINE = (() => {
    const v = Object.fromEntries(TRAITS.map((k) => [k, 0]));
    const avgInto = (ds) => ds.forEach((d) => { for (const k in d) v[k] += d[k] / ds.length; });
    for (const s of STEPS) {
      if (s.type === "choice") avgInto(s.options.map((o) => o.d));
      if (s.type === "lightning") s.pairs.forEach((p) => avgInto([p.a.d, p.b.d]));
      if (s.type === "bugs") avgInto([13, 8, 4, 1].map((hits) => bugsDelta({ hits, gifts: 0 })).concat([bugsDelta({ hits: 8, gifts: 3 })]));
      if (s.type === "order") avgInto([{ correct: true, seconds: 8 }, { correct: true, seconds: 20 }, { correct: false }, { correct: false, servedUntasted: true }].map(orderDelta));
    }
    return v;
  })();

  // answers: { stepId: { d: {...} } } → ranked ponies
  function score(answers) {
    const v = Object.fromEntries(TRAITS.map((k) => [k, 0]));
    for (const id in answers) addInto(v, answers[id].d);
    const rel = Object.fromEntries(TRAITS.map((k) => [k, v[k] - BASELINE[k]]));
    const ranked = PONIES.map((p) => ({ pony: p, sim: cosine(rel, p.traits) })).sort((x, y) => y.sim - x.sim);
    return { traits: v, ranked };
  }

  const api = { TRAITS, PONIES, STEPS, bugsDelta, bugsQuip, orderDelta, orderQuip, score, cosine };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WHATMLP = api;
})(typeof window !== "undefined" ? window : globalThis);
