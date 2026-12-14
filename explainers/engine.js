// Explainer engine for the CA Inter planner. Each chapter's figure is drawn in the page from a small
// spec (specs/p1.js .. p6.js) with the anatomy kit (iso-kit.js). The machines live in m-*.js; this
// file holds what they share: the bench plate, a convex-solid painter for tilted parts, the card,
// and the two drivers (a slider and a stepper). Every number a figure shows comes from its spec.
import * as k from "./iso-kit.js";
export { k };

export const W = 620, H = 400;
export const S = (p, s) => k.solidSvg(p, s);
export const L = (d, s) => k.lineSvg(d, s);
export const D = (p, s) => k.dotsSvg(p, s);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const rs = (n) => (n < -0.5 ? "-" : "") + "Rs " + Math.round(Math.abs(n)).toLocaleString("en-IN");
export const num = (n, d = 0) => Number(n).toLocaleString("en-IN", { maximumFractionDigits: d, minimumFractionDigits: d });
export const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const halo = (plan, z, P, blur = 3) => `<path class="iso-halo" d="${k.haloOf(plan, z, 0.1, P)}" style="filter:blur(${blur}px)"/>`;
export const byDepth = (items, P, at = (i) => i.at) => [...items].sort((a, b) => k.depthOf([...at(a).slice(0, 2), at(a)[2] || 0], P) - k.depthOf([...at(b).slice(0, 2), at(b)[2] || 0], P));

// ---- convex solids in any orientation (beams, paddles, wedges, flags) ----
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mean = (pts) => pts.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map((v) => v / pts.length);
export function poly(faces, P, { tone = "hi", crease = "faint", lit = false, flat = false } = {}) {
  const { sinA, cosA, sinE, cosE } = k.cameraOf(P);
  const view = [cosA * cosE, sinA * cosE, sinE];
  const c = mean(faces.flat());
  const proj = (p) => k.iso(p, P);
  const key = (p) => p.map((v) => v.toFixed(2)).join(",");
  const edges = new Map(), fill = [], tops = [], shades = [[], [], [], []];
  for (const f of faces) {
    let n = [0, 0, 0];
    for (let i = 0; i < f.length; i++) {
      const a = f[i], b = f[(i + 1) % f.length];
      n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]);
    }
    if (dot3(n, sub(mean(f), c)) < 0) n = n.map((v) => -v);
    const len = Math.hypot(...n) || 1; n = n.map((v) => v / len);
    if (dot3(n, view) <= 1e-4) continue;
    const d = k.pathOf(f.map(proj), true);
    fill.push(d);
    if (n[2] > 0.72) tops.push(d);
    else {
      const h = Math.hypot(n[0], n[1]) || 1;
      const lv = ((n[0] * -sinA + n[1] * cosA) / h + 1) / 2;
      shades[clamp(Math.floor(lv * 4), 0, 3)].push(d);
    }
    for (let i = 0; i < f.length; i++) {
      const a = f[i], b = f[(i + 1) % f.length], ka = key(a), kb = key(b);
      const id = ka < kb ? ka + "|" + kb : kb + "|" + ka;
      const e = edges.get(id);
      if (e) e.n++; else edges.set(id, { a, b, n: 1 });
    }
  }
  let outline = "", creases = "";
  for (const { a, b, n } of edges.values()) { const d = k.pathOf([proj(a), proj(b)]); if (n === 1) outline += d; else creases += d; }
  const parts = [`<path class="iso-fill" d="${fill.join("")}"/>`];
  if (!flat) {
    shades.forEach((s, i) => { if (s.length) parts.push(`<path class="iso-shade" data-shade="${i}" d="${s.join("")}"/>`); });
    if (tops.length) parts.push(`<path class="iso-top" d="${tops.join("")}"/>`);
  }
  if (crease !== "none" && creases) parts.push(`<path class="iso-line iso-crease" data-tone="${crease}" d="${creases}"/>`);
  parts.push(`<path class="iso-line iso-edge" data-tone="${tone}" d="${outline}"/>`);
  return `<g class="iso-solid"${lit ? " data-lit" : ""}>${parts.join("")}</g>`;
}
// a box from its centre and three half-axis vectors
export function obox(c, u, v, w) {
  const p = (a, b, d) => [c[0] + a * u[0] + b * v[0] + d * w[0], c[1] + a * u[1] + b * v[1] + d * w[1], c[2] + a * u[2] + b * v[2] + d * w[2]];
  const A = p(-1, -1, -1), B = p(1, -1, -1), C = p(1, 1, -1), Dd = p(-1, 1, -1), E = p(-1, -1, 1), F = p(1, -1, 1), G = p(1, 1, 1), Hh = p(-1, 1, 1);
  return [[A, B, C, Dd], [E, F, G, Hh], [A, B, F, E], [B, C, G, F], [C, Dd, Hh, G], [Dd, A, E, Hh]];
}
// an upright box seen from above, from a floor plan and two heights
export const ubox = (x0, y0, x1, y1, z0, z1) => obox([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [(x1 - x0) / 2, 0, 0], [0, (y1 - y0) / 2, 0], [0, 0, (z1 - z0) / 2]);
// a prism: a convex section (points in a plane) pushed along a vector
export function prism(section, along) {
  const back = section, front = section.map((p) => [p[0] + along[0], p[1] + along[1], p[2] + along[2]]);
  const faces = [back, front];
  for (let i = 0; i < section.length; i++) { const j = (i + 1) % section.length; faces.push([back[i], back[j], front[j], front[i]]); }
  return faces;
}

// ---- the bench plate every machine stands on ----
export function plate(P, PL, { h = 12, foot = 5, ruler = null, label = [12, 10] } = {}) {
  const at = (p) => k.iso(p, P);
  const out = [`<path class="iso-halo" d="${k.haloOf(PL, -h - foot, h, P)}"/>`];
  const feet = [...k.corners(PL, 22)].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  for (const [x, y] of feet) {
    out.push(S(k.cylinder(x, y, 7, -h - foot, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -h - foot + 1.6, foot - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PL, -h, h, P, 9, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PL, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PL, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  if (ruler) out.push(rulerSvg(P, ruler));
  if (label) {
    const lp = { x: PL.x + label[0], y: PL.y + label[1], w: 34, d: 16, r: 1.5 };
    out.push(S(k.slabOf(lp, 0, 0.8, P, 3, 0.3), { tone: "lo" }));
    out.push(L([4, 8, 12].map((dy) => k.lineOnTop([lp.x + 4, lp.y + dy], [lp.x + lp.w - (dy === 12 ? 14 : 4), lp.y + dy], 0.8, P)).join(""), { tone: "faint", free: true }));
    out.push(D(k.corners(lp, 1.6).map(([x, y]) => at([x, y, 0.8])), { size: 0.35 }));
  }
  return out.join("");
}
// a ruler strip with ticks; ticks: [{x, major}], marks: [{x, text}] get a bright notch and a tiny engraving
export function rulerSvg(P, { x0, x1, y, d = 7, ticks = [], marks = [], z = 0 }) {
  const out = [], strip = { x: x0, y, w: x1 - x0, d, r: 1 };
  out.push(S(k.slabOf(strip, z, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const minor = [], major = [];
  for (const t of ticks) (t.major ? major : minor).push(k.lineOnTop([t.x, y + 0.8], [t.x, y + 0.8 + (t.major ? 3.8 : 2)], z + 0.6, P));
  out.push(L(minor.join(""), { tone: "lo" }), L(major.join(""), { tone: "mid" }));
  for (const m of marks) {
    out.push(L(k.lineOnTop([m.x, y + 0.8], [m.x, y + d - 0.8], z + 0.6, P), { tone: "hi" }));
    if (m.text) out.push(k.faceTextSvg(k.topMatrix([m.x, y + d + 3.4], z, P, "x"), m.text, { size: 2.6, tone: "lo", anchor: "middle" }));
  }
  out.push(D([k.iso([x0 + 2, y + d / 2, z + 0.6], P), k.iso([x1 - 2, y + d / 2, z + 0.6], P)], { size: 0.45 }));
  return out.join("");
}
export function tickList(min, max, step, every, xOf) {
  const out = [];
  if (!(step > 0)) return out;
  const first = Math.ceil(min / step - 1e-9);
  for (let i = first; i * step <= max + 1e-9; i++) out.push({ x: xOf(i * step), major: i % every === 0 });
  return out;
}

// a coin tower on a tray with a guide post; coins carry data-coin=name, data-i=index
export function towerSvg(P, x, y, { R = 15, CH = 3.2, TH = 3, max = 20, base = 0, name = "a" } = {}) {
  const out = [halo({ x: x - R - 4, y: y - R - 4, w: 2 * R + 8, d: 2 * R + 8, r: R + 4 }, 0, P)];
  out.push(S(k.cylinder(x, y, R + 4, 0, TH, P, 48, 0.6), { tone: "mid" }));
  out.push(L(k.ring(x, y, R + 1.6, TH, P, 48), { tone: "lo" }));
  out.push(D([0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2 + Math.PI / 4; return k.iso([x + Math.cos(a) * (R + 2.8), y + Math.sin(a) * (R + 2.8), TH], P); }), { size: 0.4 }));
  const py = y - R - 2;
  out.push(S(k.cylinder(x, py, 1.6, TH, max * CH + 6, P, 16), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(x, py, 2.4, TH + max * CH + 6, 1.6, P, 16), { tone: "mid" }));
  const ticks = [];
  for (let i = 4; i <= max; i += 4) ticks.push(k.sideArc(x, py, 1.6, TH + i * CH, P, 8));
  out.push(L(ticks.join(""), { tone: "lo" }));
  let z0 = TH;
  if (base > 0) {
    const h = base * CH - 0.15;
    out.push(S(k.cylinder(x, y, R, TH, h, P, 48, 0.8), { tone: "mid", crease: "lo" }));
    const seams = [];
    for (let i = 1; i < base; i++) seams.push(k.sideArc(x, y, R, TH + i * CH, P, 32));
    if (seams.length) out.push(L(seams.join(""), { tone: "faint" }));
    out.push(L(k.ring(x, y, R - 3, TH + h, P, 40), { tone: "lo" }));
    out.push(D([0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2; return k.iso([x + Math.cos(a) * (R - 6), y + Math.sin(a) * (R - 6), TH + h], P); }), { size: 0.45 }));
    z0 = TH + base * CH;
  }
  for (let i = 0; i < max - base; i++) {
    const z = z0 + i * CH;
    out.push(`<g data-coin="${name}" data-i="${i}">${S(k.cylinder(x, y, R, z, CH - 0.15, P, 40, 0.5), { tone: "hi", crease: "lo" })}${L(k.knurl(x, y, R, z + 0.5, z + CH - 0.6, 36, P, 0.25), { tone: "faint" })}</g>`);
  }
  return out.join("");
}
// show the first n of a list of elements
export function showFirst(els, n, memo, keyName) {
  if (memo[keyName] === n) return;
  els.forEach((g, i) => (g.style.display = i < n ? "" : "none"));
  memo[keyName] = n;
}

// ---- dial gauge on a stand; mode: signed (zero at top), gauge (0 at -135deg), turn (one turn per unit) ----
export function dialSvg(P, [x, y], { R = 24, Z = 70, h = 9, mode = "signed", mark = 0, text = "" } = {}) {
  const T = Z + h, out = [];
  out.push(S(k.cylinder(x, y + R + 6, 9, 0, 4, P, 32, 0.6), { tone: "mid" }));
  out.push(S(k.cylinder(x, y + R + 6, 3, 4, Z - 2, P, 20), { tone: "mid", crease: "none" }));
  out.push(L([Z * 0.3, Z * 0.6].map((z) => k.sideArc(x, y + R + 6, 3, z, P, 12)).join(""), { tone: "faint" }));
  out.push(S(k.slabOf({ x: x - 4, y: y + R - 2, w: 8, d: 10, r: 1.5 }, Z - 4, 6, P, 3, 0.4), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, R, Z, h, P, 64, 0.8), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(x, y, R, T - 3.2, T, 90, P, 0.3), { tone: "lo" }));
  out.push(L(k.ring(x, y, R - 2.2, T, P, 64), { tone: "lo" }));
  const t = mode === "turn" ? k.radialTicks(x, y, R - 3, 48, 4, T, [1.3, 2.8], P) : k.radialTicks(x, y, R - 3, 36, 6, T, [1.3, 2.8], P, -0.75 * Math.PI, 1.5 * Math.PI);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(L(k.lineOnTop([x + Math.sin(mark) * (R - 6.5), y - Math.cos(mark) * (R - 6.5)], [x + Math.sin(mark) * (R - 2.4), y - Math.cos(mark) * (R - 2.4)], T, P), { tone: "hi" }));
  out.push(L(k.ring(x, y, 1.8, T, P, 16), { tone: "mid" }));
  if (text) out.push(k.faceTextSvg(k.topMatrix([x, y + 10], T, P, "x"), text, { size: 2.6, tone: "lo", anchor: "middle" }));
  return out.join("");
}
export const dialAngle = (mode, v, range) => mode === "turn" ? (v / range) * Math.PI * 2 : mode === "gauge" ? (clamp(v / range, 0, 1) * 1.5 - 0.75) * Math.PI : clamp(v / range, -1, 1) * 0.75 * Math.PI;
export const needleD = (P, [x, y], T, ang, R = 24) => k.lineOnTop([x - Math.sin(ang) * 3.4, y + Math.cos(ang) * 3.4], [x + Math.sin(ang) * (R - 4), y - Math.cos(ang) * (R - 4)], T + 0.2, P);

// ---- slider carriage on two rails (built at x = 0, moved with translateAlong) ----
export function railsSvg(P, RAIL) {
  const out = [];
  for (const y of [RAIL.y1, RAIL.y2 - 5]) {
    out.push(S(k.slabOf({ x: RAIL.from, y, w: RAIL.to - RAIL.from, d: 5, r: 1 }, 0, 3, P, 3, 0.4), { tone: "mid" }));
    out.push(D([RAIL.from + 6, (RAIL.from + RAIL.to) / 2, RAIL.to - 6].map((x) => k.iso([x, y + 2.5, 3], P)), { size: 0.4 }));
  }
  for (const x of [RAIL.from - 6, RAIL.to + 1]) {
    out.push(S(k.slabOf({ x, y: RAIL.y1 - 3, w: 5, d: RAIL.y2 - RAIL.y1 + 6, r: 1.2 }, 0, 7, P, 3, 0.5), { tone: "mid" }));
    out.push(D([k.iso([x + 2.5, RAIL.y1, 7], P), k.iso([x + 2.5, RAIL.y2, 7], P)], { size: 0.45 }));
  }
  return out.join("");
}
export function carriageSvg(P, RAIL, stripY) {
  const SY = (RAIL.y1 + RAIL.y2) / 2;
  const plan = { x: -14, y: RAIL.y1 - 2, w: 28, d: RAIL.y2 - RAIL.y1 + 4, r: 2.5 };
  const out = [`<path class="iso-halo" d="${k.haloOf(k.insetPlan(plan, 2), 3, 0.1, P)}" style="filter:blur(3px)"/>`];
  out.push(S(k.slabOf(plan, 3, 6, P, 4, 0.6), { tone: "mid" }));
  out.push(L(k.lineOnTop([plan.x, SY], [plan.x + plan.w, SY], 9, P), { tone: "faint" }));
  out.push(D([[-10, RAIL.y1 + 1], [10, RAIL.y1 + 1], [-10, RAIL.y2 - 1], [10, RAIL.y2 - 1]].map(([x, y]) => k.iso([x, y, 9], P)), { size: 0.4, tone: "lo" }));
  out.push(S(k.slabOf({ x: -1.4, y: plan.y + plan.d, w: 2.8, d: stripY - plan.y - plan.d + 1, r: 0.6 }, 3.4, 1.2, P, 2), { tone: "hi", lit: true }));
  out.push(S(k.cylinder(0, SY, 6, 9, 6, P, 32), { tone: "mid" }));
  out.push(L(k.knurl(0, SY, 6, 9, 15, 36, P), { tone: "lo" }));
  out.push(D([k.iso([0, SY, 15], P)], { size: 0.5, tone: "hi" }));
  return out.join("");
}

// ---- the card ----
export function card(spec, svg, { readout = "", note = null, role = "slider", label = "", min, max, now } = {}) {
  const range = role === "slider" ? ` aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${now}"` : "";
  const body = `<div class="iso-stage" tabindex="0" role="${role}" aria-label="${esc(label || spec.title)}"${range}>${svg}</div>` +
    (note !== null ? `<p class="xp-note" data-note aria-live="polite">${esc(note)}</p>` : "");
  return k.plateHtml({ fig: spec.fig || "Fig", title: spec.title, hint: spec.hint || "", readout, keys: spec.keys || [], caption: spec.caption, body });
}

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function svgPoint(svg, e) {
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const m = svg.getScreenCTM();
  return m ? pt.matrixTransform(m.inverse()) : pt;
}

// ---- drivers ----
// A slider: the value follows the pointer along a rail (two world points), arrow keys, or an idle tour.
export function driveSlider(ui, P, { min, max, step = 0, start, tour = [], period = 2.6, railA, railB, mark, set, valueText }) {
  const { stage, svg } = ui;
  let v = start, target = start, touring = !still() && tour.length > 0, clock = 0, last = 0, frame = 0, visible = false, idle = 0;
  const a = k.iso(railA, P), b = k.iso(railB, P);
  const snap = (x) => (step ? Math.round(x / step) * step : x);
  const paint = () => { set(v, snap(v)); stage.setAttribute("aria-valuenow", String(+snap(v).toFixed(4))); if (valueText) stage.setAttribute("aria-valuetext", valueText(snap(v))); };
  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60; last = now;
    if (touring) { clock += dt; target = tour[Math.floor(clock / period) % tour.length]; }
    v = still() ? target : v + (target - v) * (1 - Math.exp(-dt / 0.35));
    if (Math.abs(target - v) < (max - min) * 1e-4) v = target;
    paint();
    frame = visible && (touring || v !== target) ? requestAnimationFrame(tick) : 0;
  }
  const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
  const steer = (n) => {
    touring = false; target = clamp(n, min, max); clearTimeout(idle);
    idle = setTimeout(() => { touring = !still() && tour.length > 0; clock = 0; run(); }, 6000); run();
  };
  const fromPointer = (e) => {
    const p = svgPoint(svg, e), dx = b[0] - a[0], dy = b[1] - a[1];
    const t = clamp(((p.x - a[0]) * dx + (p.y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
    steer(min + t * (max - min));
  };
  stage.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse" && !e.buttons) return; fromPointer(e); });
  stage.addEventListener("pointerdown", fromPointer);
  stage.addEventListener("keydown", (e) => {
    const s = step || (max - min) / 50; let n = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") n = snap(target) + s;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") n = snap(target) - s;
    if (e.key === "Home") n = min; if (e.key === "End") n = max;
    if ((e.key === "m" || e.key === "M") && mark !== undefined) n = mark;
    if (n === null) return; e.preventDefault(); steer(n);
  });
  new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
  paint();
}
// A stepper: steps play in turn (each lasting dur seconds, with t from 0 to 1 inside it); a tap or the
// arrow keys move to the next or previous step, and the tour resumes after a pause.
export function driveSteps(ui, { count, dur = 5, onFrame }) {
  const { stage } = ui;
  let i = 0, el = 0, last = 0, frame = 0, visible = false, hold = 0, auto = !still();
  const durOf = (j) => (typeof dur === "function" ? dur(j) : dur);
  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60; last = now;
    el += dt;
    if (el >= durOf(i)) { if (auto) { i = (i + 1) % count; el = 0; } else el = durOf(i); }
    onFrame(i, clamp(el / durOf(i), 0, 1), i === 0 && el < dt * 1.5);
    frame = visible && (auto || el < durOf(i)) ? requestAnimationFrame(tick) : 0;
  }
  const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
  const go = (j) => {
    i = (j + count) % count; el = 0; auto = false; clearTimeout(hold);
    hold = setTimeout(() => { auto = !still(); run(); }, 9000);
    if (still()) { onFrame(i, 1, false); return; }
    run();
  };
  stage.addEventListener("click", () => go(i + 1));
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " " || e.key === "Enter") { e.preventDefault(); go(i + 1); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); go(i - 1); }
  });
  new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
  onFrame(0, still() ? 1 : 0, true);
  return { go };
}
