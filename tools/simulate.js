// Exhaustively plays every answer combo and prints how often each pony wins. Run: node tools/simulate.js
const W = require("../site/js/data.js");
const S = Object.fromEntries(W.STEPS.map((s) => [s.id, s]));
const bugs = [{ hits: 13, gifts: 0 }, { hits: 8, gifts: 0 }, { hits: 4, gifts: 0 }, { hits: 1, gifts: 0 }, { hits: 8, gifts: 3 }];
const order = [{ correct: true, seconds: 8 }, { correct: true, seconds: 20 }, { correct: false, seconds: 9 }, { correct: false, seconds: 9, servedUntasted: true }];
const lc = [];
for (let m = 0; m < 8; m++) { const d = {}; S.lightning.pairs.forEach((p, i) => { const o = (m >> i) & 1 ? p.b : p.a; for (const k in o.d) d[k] = (d[k] || 0) + o.d[k]; }); lc.push(d); }
const c = {}; let n = 0;
for (const a of S.sweater.options) for (const b of S.incident.options) for (const g of bugs) for (const o of order) for (const s of S.santa.options) for (const l of lc) {
  const r = W.score({ a: { d: a.d }, b: { d: b.d }, g: { d: W.bugsDelta(g) }, o: { d: W.orderDelta(o) }, s: { d: s.d }, l: { d: l } });
  const id = r.ranked[0].pony.id; c[id] = (c[id] || 0) + 1; n++;
}
let min = 100, max = 0;
for (const p of W.PONIES) { const pct = ((c[p.id] || 0) / n) * 100; min = Math.min(min, pct); max = Math.max(max, pct); console.log(p.id.padEnd(11), pct.toFixed(1) + "%"); }
console.log(`combos=${n} min=${min.toFixed(1)}% max=${max.toFixed(1)}%`);
