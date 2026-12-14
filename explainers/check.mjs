// Checks chapter explainer specs without a browser: every spec builds its figure, every readout,
// model and note is a real string or number across the whole range, sorter cases go to real bins,
// and words stay plain ASCII. Usage: node explainers/check.mjs [p1 p2 ...]
import { machines } from "./x.js";

const papers = process.argv.slice(2).length ? process.argv.slice(2) : ["p1", "p2", "p3", "p4", "p5", "p6"];
const bad = (v) => v === undefined || v === null || (typeof v === "number" && !Number.isFinite(v)) || (typeof v === "string" && /NaN|undefined|Infinity|\[object/.test(v));
const ascii = (s) => /^[\x20-\x7E\n]*$/.test(s);
let fails = 0, count = 0;
function texts(spec) {
  const out = [spec.title, spec.hint, spec.caption, spec.summary, ...(spec.keys || []).map((k) => k.label)];
  for (const b of spec.bins || []) out.push(b.label, b.short);
  for (const c of spec.cases || []) out.push(c.text, c.why);
  for (const s of spec.stages || []) out.push(s.label, s.note);
  for (const s of spec.stations || []) { out.push(s.label); for (const p of s.parts) out.push(p.label); }
  for (const s of spec.steps || []) out.push(s.label, s.note);
  for (const t of spec.tanks || []) out.push(t.label);
  if (typeof spec.weights === "function") for (const w of spec.weights(spec.x.start)) out.push(w.label);
  for (const w of [...(spec.left || []), ...(spec.right || [])]) out.push(w.label);
  return out.filter((t) => t !== undefined);
}
function sample(min, max, n = 24) { const out = []; for (let i = 0; i <= n; i++) out.push(min + ((max - min) * i) / n); return out; }
for (const p of papers) {
  let mod;
  try { mod = await import(`./specs/${p}.js`); } catch (e) { console.log(`${p}: cannot load (${e.message})`); fails++; continue; }
  for (const [id, spec] of Object.entries(mod.default)) {
    count++;
    const problems = [];
    try {
      if (!id.startsWith(p + "c")) problems.push("id does not belong to this paper");
      const make = machines[spec.type];
      if (!make) throw new Error("unknown type " + spec.type);
      for (const f of ["title", "caption"]) if (!spec[f]) problems.push("missing " + f);
      const m = make(spec);
      if (!m.svg || bad(m.svg)) problems.push("figure has NaN or undefined");
      if (bad(m.readout)) problems.push("first readout is " + m.readout);
      if (spec.type === "balance" && spec.mode === "lever") for (const x of sample(spec.x.min, spec.x.max)) {
        const list = spec.weights(x), m = list.reduce((a, w) => a + w.mass, 0);
        if (!(m > 0) || list.some((w) => bad(w.at) || bad(w.mass) || !w.label)) problems.push(`weights(${x}) has a bad entry`);
        const avg = list.reduce((a, w) => a + w.at * w.mass, 0) / m, r = spec.readout(x, avg, list);
        if (typeof r !== "string" || bad(r)) problems.push(`readout(${x}) = ${r}`);
        if (list.some((w) => w.at < spec.ruler.min || w.at > spec.ruler.max)) problems.push(`a weight at ${x} sits off the ruler`);
      }
      if (spec.type === "balance" && spec.steps) spec.steps.forEach((st, i) => { if (!st.label || !st.note) problems.push(`step ${i + 1} lacks label or note`); for (const [kk, vv] of Object.entries(st.m || {})) if (bad(vv)) problems.push(`step ${i + 1} ${kk} = ${vv}`); });
      if (spec.type === "tanks") {
        const keys = new Set(spec.tanks.map((t) => t.key));
        spec.steps.forEach((st, i) => {
          if (!st.label || !st.note) problems.push(`step ${i + 1} lacks label or note`);
          for (const l of [st.levels, st.start || {}]) for (const [kk, vv] of Object.entries(l)) { if (!keys.has(kk)) problems.push(`step ${i + 1} names unknown tank ${kk}`); if (bad(vv) || vv < 0) problems.push(`step ${i + 1} ${kk} = ${vv}`); }
          for (const [a, b2] of st.flow || []) if (!(spec.pipes || []).some(([x, y]) => (x === a && y === b2) || (x === b2 && y === a))) problems.push(`step ${i + 1} flows ${a}-${b2} with no pipe`);
        });
      }
      if (spec.type === "bench" || spec.type === "gauges" || (spec.type === "balance" && spec.mode !== "lever" && !spec.steps)) {
        const X = spec.x;
        if (X) for (const x of sample(X.min, X.max)) {
          const v = spec.model(x);
          for (const [kk, vv] of Object.entries(v)) if (bad(vv)) problems.push(`model(${x}).${kk} = ${vv}`);
          const diff = spec.type === "balance" ? spec.right.reduce((q, it) => q + (v[it.key] || 0), 0) - spec.left.reduce((q, it) => q + (v[it.key] || 0), 0) : 0;
          const r = spec.type === "gauges" ? spec.readout(x, v, spec.rule(v)) : spec.type === "balance" ? spec.readout(x, v, diff) : spec.readout(x, v);
          if (typeof r !== "string" || bad(r)) problems.push(`readout(${x}) = ${r}`);
        }
      }
      if (spec.type === "timeline" && !spec.stages && !spec.stops) for (const t of sample(spec.span[0], spec.span[1])) { const r = spec.readout(t); if (typeof r !== "string" || bad(r)) problems.push(`readout(${t}) = ${r}`); }
      if (spec.type === "timeline" && spec.stops) for (const x of sample(spec.stops.x.min, spec.stops.x.max)) {
        const list = spec.stops.model(x).map((q, i) => ({ ...q, i }));
        if (list.some((q) => bad(q.value))) problems.push(`stops.model(${x}) has a bad value`);
        const r = spec.stops.readout(x, list); if (typeof r !== "string" || bad(r)) problems.push(`stops.readout(${x}) = ${r}`);
      }
      if (spec.type === "timeline" && spec.stages && spec.stages.some((s) => !s.label || !s.note)) problems.push("a stage lacks label or note");
      if (spec.type === "sorter") {
        const keys = new Set(spec.bins.map((b) => b.key));
        spec.cases.forEach((c, i) => { if (!keys.has(c.to)) problems.push(`case ${i + 1} goes to unknown bin ${c.to}`); if (!c.text || !c.why) problems.push(`case ${i + 1} lacks text or why`); });
      }
      if (spec.type === "cascade") spec.stations.forEach((s, i) => s.parts.forEach((q) => { if (bad(q.v)) problems.push(`station ${i + 1} part ${q.label} = ${q.v}`); }));
      for (const t of texts(spec)) { if (typeof t !== "string") problems.push("text is not a string: " + t); else if (!ascii(t)) problems.push("non-ASCII text: " + t.replace(/[\x20-\x7E]/g, "").slice(0, 12) + " in \"" + t.slice(0, 40) + "\""); }
      if ((spec.caption || "").length > 700) problems.push("caption over 700 characters");
      console.log(`${problems.length ? "FAIL" : "ok  "} ${id} ${spec.type}${spec.stages ? "/stages" : spec.stops ? "/stops" : ""} ${Math.round(m.svg.length / 1024)} KB`);
    } catch (e) { problems.push(e.stack ? e.stack.split("\n").slice(0, 3).join(" | ") : String(e)); console.log(`FAIL ${id} ${spec.type}`); }
    if (problems.length) { fails++; for (const q of [...new Set(problems)].slice(0, 8)) console.log("     - " + q); }
  }
}
console.log(`${count} specs, ${fails} with problems`);
process.exitCode = fails ? 1 : 0;
