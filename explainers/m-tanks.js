// Tanks: glass tanks on plinths, joined by pipes along the bench. Each step sets every tank's level
// and opens the pipes it names, so a story of flows plays out step by step: units through a process
// with its losses, a joint cost split between products, credits set off against tax. Levels are true
// to scale (one scale for every tank unless a tank gives its own max).
//
// spec: { type:"tanks", tanks:[{key, label, row?:0|1, max?}], pipes:[[from,to],...],
//   steps:[{label, note, levels:{key:value}, start?:{key:value}, flow:[[from,to],...]}] }
// A step's levels name only the tanks that change; the others keep their level. A step's start, if
// given, replaces the whole state first (tanks it leaves out are empty).
// A tank with r < 1 is narrower: its level still shows volume, so a small loss reads clearly in a slim tank.
// A pipe carries flow either way.
import { k, W, H, S, L, D, clamp, lerp, smooth, halo, plate, poly, ubox, driveSteps } from "./engine.js";

export function tanks(spec) {
  const T = spec.tanks, steps = spec.steps, pipes = spec.pipes || [];
  const two = T.some((t) => t.row === 1);
  const rowOf = (t) => (two ? t.row || 0 : 0);
  const rows = [T.filter((t) => rowOf(t) === 0), T.filter((t) => rowOf(t) === 1)];
  const most = Math.max(rows[0].length, rows[1].length);
  const R = most > 4 ? 10 : most > 3 ? 13 : 15, PH = 5, TH = two ? 42 : 50, PW = R + 3;
  const YR = two ? [-44, 22] : [-16, 0];
  const pos = {};
  rows.forEach((list, r) => {
    const n = list.length, spread = Math.min(118, 26 * (n - 1) + 30);
    list.forEach((t, i) => { pos[t.key] = { x: n === 1 ? 0 : lerp(-spread, spread, i / (n - 1)), y: YR[r], row: r, n: T.indexOf(t) + 1 }; });
  });
  const PL = two ? { x: -152, y: -66, w: 304, d: 128, r: 9 } : { x: -152, y: -46, w: 304, d: 100, r: 9 };
  const zero = Object.fromEntries(T.map((t) => [t.key, 0]));
  const froms = [], tos = [];
  steps.forEach((s, i) => {
    const base = s.start ? { ...zero, ...s.start } : i ? tos[i - 1] : { ...zero, ...s.levels };
    froms.push(base); tos.push({ ...base, ...s.levels });
  });
  const all = [...froms, ...tos];
  const rf = (key) => (T.find((t) => t.key === key) || {}).r || 1;
  const gmax = Math.max(...all.flatMap((l) => Object.entries(l).map(([key, v]) => v / (rf(key) * rf(key))))) || 1;
  const maxOf = (t) => t.max || gmax * (t.r || 1) * (t.r || 1);
  const rad = (t) => R * (t.r || 1);
  const P = k.fitProjection([...k.boxCorners(PL, -17, 0), ...T.map((t) => [pos[t.key].x, pos[t.key].y, PH + TH + 6])], W, H, { pad: 22, azimuth: 50 });
  const at = (p) => k.iso(p, P);
  const { sinA, cosA } = k.cameraOf(P);
  const perp = [-sinA, cosA];

  // pipe routes: leave the tank on the side facing the lane, run along a lane, come in the same way
  const lanes = { c: 0, f: 0 };
  const attach = {};
  const routes = pipes.map(([a, b], j) => {
    const A = pos[a], B = pos[b];
    const corridor = !two || A.row === 0 || B.row === 0;
    const lane = corridor ? lanes.c++ : lanes.f++;
    const ly = two ? (corridor ? YR[0] + PW + 5 + lane * 3.4 : YR[1] + PW + 5 + lane * 3.4) : YR[0] + PW + 5 + lane * 3.4;
    const side = (p) => (two && corridor && p.row === 1 ? -1 : 1);
    const slot = (key) => { attach[key] = (attach[key] || 0) + 1; return attach[key] - 1; };
    return { a, b, j, ly, sa: side(A), sb: side(B), ia: slot(a), ib: slot(b), layer: two && !corridor ? 1 : 0 };
  });
  const offs = (key, i) => { const n = attach[key] || 1; return n === 1 ? 0 : lerp(-(R - 4), R - 4, i / (n - 1)); };
  const routePts = (r) => {
    const A = pos[r.a], B = pos[r.b], ax = A.x + offs(r.a, r.ia), bx = B.x + offs(r.b, r.ib);
    const ay = A.y + r.sa * PW, by = B.y + r.sb * PW;
    return [[ax, ay], [ax, r.ly], [bx, r.ly], [bx, by]];
  };
  function pipeSolids(r, lit = false) {
    const pts = routePts(r), out = [], tone = lit ? "lit" : "mid";
    for (let i = 0; i < 3; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.5) continue;
      const x0 = Math.min(p[0], q[0]) - 1.2, x1 = Math.max(p[0], q[0]) + 1.2, y0 = Math.min(p[1], q[1]) - 1.2, y1 = Math.max(p[1], q[1]) + 1.2;
      out.push({ d: k.depthOf([(x0 + x1) / 2, (y0 + y1) / 2, 0], P) - 0.5, svg: poly(ubox(x0, y0, x1, y1, 0, 2.4), P, { tone, crease: "none", lit }) });
    }
    for (const c of [pts[1], pts[2]]) out.push({ d: k.depthOf([c[0], c[1], 0], P), svg: poly(ubox(c[0] - 1.8, c[1] - 1.8, c[0] + 1.8, c[1] + 1.8, 0, 3.2), P, { tone, lit }) });
    for (const c of [pts[0], pts[3]]) out.push({ d: k.depthOf([c[0], c[1], 0], P), svg: poly(ubox(c[0] - 2, c[1] - 0.8, c[0] + 2, c[1] + 0.8, 0, 3.6), P, { tone, lit }) });
    return out;
  }
  const pipeLayer = (layer) => routes.filter((r) => r.layer === layer).flatMap(pipeSolids).sort((a, b) => a.d - b.d).map((s) => s.svg).join("");
  const flowSvg = (r, back) => {
    const pts = back ? routePts(r).reverse() : routePts(r);
    let d = "";
    for (let i = 0; i < 3; i++) d += k.lineOnTop(pts[i], pts[i + 1], 2.5, P);
    return pipeSolids(r, true).sort((a, b) => a.d - b.d).map((q) => q.svg).join("") + L(d, { tone: "lit", flow: true }) + D([at([...pts[0], 3.6]), at([...pts[3], 3.6])], { size: 0.5, tone: "hi" });
  };

  function tankStatic(t) {
    const { x, y, n } = pos[t.key], out = [];
    const pl = { x: x - PW, y: y - PW, w: PW * 2, d: PW * 2, r: 2 };
    out.push(halo(pl, 0, P, 3), S(k.slabOf(pl, 0, PH, P, 3, 0.6), { tone: "mid" }), L(k.sideSeam(pl, 2.2, P, 3), { tone: "faint" }));
    out.push(D(k.corners(pl, 2.4).map(([a, b]) => at([a, b, PH])), { size: 0.4 }));
    out.push(k.faceTextSvg(k.sideMatrix([x - PW + 5, y + PW, 0], 1.4, P, "left"), String(n), { size: 3.6, tone: "lo" }));
    const r = rad(t);
    out.push(S(k.cylinder(x, y, r + 1.6, PH, 2.2, P, 40, 0.4), { tone: "mid" }));
    out.push(`<g data-tank="${t.key}"></g>`);
    out.push(S(k.cylinder(x, y, r + 1.6, PH + TH, 2.6, P, 40, 0.5), { tone: "mid" }), L(k.ring(x, y, Math.max(1.5, r - 1), PH + TH + 2.6, P, 36), { tone: "lo" }));
    out.push(D([0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2 + Math.PI / 4; return at([x + Math.cos(a) * (r + 0.2), y + Math.sin(a) * (r + 0.2), PH + TH + 2.6]); }), { size: 0.35 }));
    return out.join("");
  }
  function tankLevel(t, v) {
    const { x, y } = pos[t.key], z0 = PH + 2.2, z1 = PH + TH, out = [], R = rad(t);
    const top = z0 + clamp(v / maxOf(t), 0, 1) * (z1 - z0 - 1);
    if (top > z0 + 0.15) {
      out.push(S(k.cylinder(x, y, R - 1.4, z0, top - z0, P, 36), { tone: "mid", crease: "none", className: "xp-fluid" }));
      if (R > 6) out.push(L(k.ring(x, y, R - 3.4, top, P, 32), { tone: "mid" }));
    }
    const sa = [x + perp[0] * R, y + perp[1] * R], sb = [x - perp[0] * R, y - perp[1] * R];
    out.push(L(k.segment([...sa, z0], [...sa, z1], P) + k.segment([...sb, z0], [...sb, z1], P), { tone: "mid" }));
    const tk = [];
    for (let i = 1; i < 10; i++) { const z = z0 + (i / 10) * (z1 - z0 - 1); tk.push(k.segment([...sb, z], [sb[0] + perp[0] * (i % 5 ? 1.6 : 3), sb[1] + perp[1] * (i % 5 ? 1.6 : 3), z], P)); }
    out.push(L(tk.join(""), { tone: "lo" }));
    const hx = x + perp[0] * R * 0.6 + cosA * R * 0.33, hy = y + perp[1] * R * 0.6 + sinA * R * 0.33;
    out.push(L(k.segment([hx, hy, z0 + 5], [hx, hy, z1 - 6], P), { tone: "faint", free: true }));
    return out.join("");
  }
  const byDepth = (list) => [...list].sort((a, b) => k.depthOf([pos[a.key].x, pos[a.key].y, 0], P) - k.depthOf([pos[b.key].x, pos[b.key].y, 0], P));
  const body = [
    plate(P, PL, { label: [12, 8] }),
    ...byDepth(rows[0]).map(tankStatic),
    pipeLayer(0),
    `<g data-flow="0"></g>`,
    ...byDepth(rows[1]).map(tankStatic),
    pipeLayer(1),
    `<g data-flow="1"></g>`,
  ];
  if (!spec.keys) spec.keys = [
    { mark: "raised", label: "Tanks: " + T.map((t, i) => `${i + 1} ${t.label}`).join(", ") + "." },
    { mark: "lit", label: "Lit pipe: what moves in this step." },
  ];
  const svg = k.figureSvg({ width: W, height: H, label: spec.label || spec.title, body });
  const levelsAt = (i) => tos[i];
  return {
    svg, readout: `1/${steps.length} · ${steps[0].label}`, note: steps[0].note, role: "button", label: (spec.label || spec.title) + ". Tap for the next step.",
    mount(ui) {
      const el = ui.svg;
      const slots = Object.fromEntries(T.map((t) => [t.key, el.querySelector(`[data-tank="${t.key}"]`)]));
      const flows = [el.querySelector('[data-flow="0"]'), el.querySelector('[data-flow="1"]')];
      const shown = {};
      let from = froms[0], lastI = -1, flowKey = "";
      driveSteps(ui, {
        count: steps.length, dur: spec.dur || 4.8,
        onFrame(i, t) {
          if (i !== lastI) {
            const jump = lastI < 0 || (i === 0 && lastI === steps.length - 1);
            from = steps[i].start ? froms[i] : jump ? (i === 0 ? froms[0] : tos[i]) : levelsAt(lastI);
            lastI = i; ui.readout(`${i + 1}/${steps.length} · ${steps[i].label}`); ui.note(steps[i].note);
          }
          const u = smooth((t - 0.08) / 0.6), to = levelsAt(i);
          for (const tk of T) {
            const v = lerp(from[tk.key] || 0, to[tk.key] || 0, u), key = v.toFixed(1);
            if (shown[tk.key] !== key) { slots[tk.key].innerHTML = tankLevel(tk, v); shown[tk.key] = key; }
          }
          const open = t < 0.86 ? steps[i].flow || [] : [];
          const fk = i + ":" + open.length;
          if (fk !== flowKey) {
            flowKey = fk;
            const dir = (r) => open.find(([a, b]) => (a === r.a && b === r.b) || (a === r.b && b === r.a));
            const on = routes.filter(dir);
            flows.forEach((g, layer) => (g.innerHTML = on.filter((r) => r.layer === layer).map((r) => flowSvg(r, dir(r)[0] !== r.a)).join("")));
          }
        },
      });
    },
  };
}
