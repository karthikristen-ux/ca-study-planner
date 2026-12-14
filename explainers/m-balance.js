// Balance, in two forms.
// scale (default): an equal-arm beam balance. Each pan carries its items as stacked blocks, true to
//   scale. The beam tilts toward the heavier pan, and the part of the heavier stack that the other pan
//   does not match is lit: that excess is the answer (goodwill, impairment loss, capital reserve).
//   A slider drives it (x, model), or steps do (each step sets the items).
// lever: a ruler beam on a sliding fulcrum. Weights stand on the ruler at their value (a cost in %)
//   and are as heavy as their share; the fulcrum slides to the balance point, the weighted average.
//
// spec (scale): { type:"balance", left:[{key,label}], right:[{key,label}],
//   x:{min,max,step,start,tick,major,mark,markText}, model:(x)=>({key:value}), readout:(x,m,diff)=>string, tour,
//   or steps:[{label, note, m:{key:value}}] in place of x/model; excess: "what the lit block is" }
// spec (lever): { type:"balance", mode:"lever", ruler:{min,max,tick,major,unit}, x:{...},
//   weights:(x)=>[{label, at, mass}], readout:(x, avg, list)=>string, tour }
import { k, W, H, S, L, D, clamp, lerp, smooth, halo, plate, poly, obox, ubox, prism, driveSlider, driveSteps, tickList, railsSvg, carriageSvg, rs } from "./engine.js";

const sum = (list, m) => list.reduce((a, it) => a + (m[it.key] || 0), 0);

export function balance(spec) {
  return spec.mode === "lever" ? lever(spec) : scale(spec);
}

function scale(spec) {
  const left = spec.left, right = spec.right, X = spec.x, steps = spec.steps;
  const RAIL = { from: -128, to: 128, y1: 30, y2: 48 };
  const PL = steps ? { x: -150, y: -60, w: 300, d: 96, r: 9 } : { x: -150, y: -64, w: 300, d: 128, r: 9 };
  const STRIP_Y = PL.y + PL.d - 14;
  const xOf = (v) => RAIL.from + 14 + ((v - X.min) / (X.max - X.min)) * (RAIL.to - RAIL.from - 28);
  const PY = -16, ZB = 98, BL = 104, HANG = 54, PR = 27, HMAX = 34, TILT = (9 * Math.PI) / 180;
  // the largest pan total across the range sets the scale of the blocks
  const states = steps ? steps.map((s) => s.m) : Array.from({ length: 41 }, (_, i) => spec.model(X.min + ((X.max - X.min) * i) / 40));
  const peak = Math.max(...states.map((m) => Math.max(sum(left, m), sum(right, m)))) || 1;
  const hOf = (v) => (Math.max(0, v) / peak) * HMAX;
  const tiltOf = (diff) => clamp(diff / (spec.tiltAt || peak * 0.5), -1, 1) * TILT;
  const P = k.fitProjection([...k.boxCorners(PL, -17, 0), [-BL, PY - PR, ZB - HANG - 16], [BL, PY + PR, ZB - HANG - 16], [-BL, PY, ZB + 14], [BL, PY, ZB + 14], [0, PY - 5, ZB + 32]], W, H, { pad: 22, azimuth: 40 });
  const at = (p) => k.iso(p, P);

  // fixed parts: base with levelling screws and a spirit vial, the column, the bearing and the scale plate
  const base = { x: -18, y: PY - 13, w: 36, d: 26, r: 2.5 };
  const fixed = [halo(base, 0, P, 4), S(k.slabOf(base, 0, 7, P, 4, 0.8), { tone: "mid" }), L(k.sideSeam(base, 3, P, 4), { tone: "faint" })];
  for (const [x, y] of [[-13, PY + 9], [13, PY + 9]]) fixed.push(S(k.cylinder(x, y, 3, 7, 2.2, P, 20), { tone: "mid" }), L(k.knurl(x, y, 3, 7, 9.2, 18, P), { tone: "lo" }));
  fixed.push(S(k.slabOf({ x: -6, y: PY + 4, w: 12, d: 4, r: 1.8 }, 7, 1.4, P, 4, 0.4), { tone: "lo" }), D([at([0, PY + 6, 8.4])], { size: 0.6, tone: "hi" }));
  fixed.push(D(k.corners(base, 3).map(([x, y]) => at([x, y, 7])), { size: 0.4 }));
  fixed.push(S(k.cylinder(0, PY, 6, 7, 3, P, 32, 0.5), { tone: "mid" }), S(k.cylinder(0, PY, 3.6, 10, ZB - 15, P, 24), { tone: "mid", crease: "none" }));
  fixed.push(L([30, 50].map((z) => k.sideArc(0, PY, 3.6, z, P, 14)).join(""), { tone: "faint" }));
  fixed.push(S(k.slabOf({ x: -6, y: PY - 5, w: 12, d: 10, r: 1.2 }, ZB - 5, 4, P, 3, 0.5), { tone: "mid" }));
  // scale plate behind the needle, in the plane of the beam
  const SPY = PY - 4.2, plateFaces = ubox(-13, SPY - 1, 13, SPY, ZB + 6, ZB + 31);
  fixed.push(poly(plateFaces, P, { tone: "mid" }));
  const tm = [], tM = [];
  for (let a = -12; a <= 12; a += 3) {
    const r0 = a === 0 ? 19 : a % 6 === 0 ? 20.5 : 21.6, ra = (a * Math.PI) / 180;
    (a % 6 === 0 ? tM : tm).push(k.segment([Math.sin(ra) * r0, SPY, ZB + Math.cos(ra) * r0], [Math.sin(ra) * 23.5, SPY, ZB + Math.cos(ra) * 23.5], P));
  }
  fixed.push(L(tm.join(""), { tone: "lo" }), L(tM.join(""), { tone: "mid" }));
  fixed.push(L(k.segment([0, SPY, ZB + 18.4], [0, SPY, ZB + 24], P), { tone: "hi" }));
  fixed.push(D([at([-11, SPY, ZB + 29]), at([11, SPY, ZB + 29])], { size: 0.35 }));

  function blocks(cx, z0, list, m, lit, otherH) {
    const out = [], pl = { x: cx - 14, y: PY - 14, w: 28, d: 28, r: 1.8 };
    let z = z0, acc = 0;
    list.forEach((it, j) => {
      const h = hOf(m[it.key] || 0);
      if (h < 0.05) return;
      const seg = (a, b, tone, on) => { if (b - a < 0.05) return; out.push(S(k.slabOf(pl, z0 + a, b - a - 0.2, P, 2, Math.min(0.5, (b - a) / 4)), { tone, crease: "lo", className: on ? "xp-on" : undefined })); };
      const a = acc, b = acc + h, cut = lit ? clamp(otherH, a, b) : b;
      seg(a, cut, j % 2 ? "mid" : "hi", false);
      if (lit) seg(cut, b, "hi", true);
      if (h > 4) out.push(L(k.planOutline(k.insetPlan(pl, 2.4), z0 + b - 0.2, P, 2), { tone: "faint" }));
      acc = b;
    });
    return out.join("");
  }
  function pan(end, m, list, lit, otherH) {
    const [ex, , ez] = end, pz = ez - HANG, out = [];
    const hook = [ex, PY, ez - 3.2];
    const rim = [90, 210, 330].map((a) => { const r = (a * Math.PI) / 180; return [ex + (PR - 1.5) * Math.cos(r), PY + (PR - 1.5) * Math.sin(r), pz]; });
    const back = rim.filter((p) => p[1] < PY - 1), front = rim.filter((p) => p[1] >= PY - 1);
    out.push(L(back.map((p) => k.segment(hook, p, P)).join(""), { tone: "lo" }));
    out.push(S(k.cylinder(ex, PY, PR, pz - 2.2, 2.2, P, 48, 0.6), { tone: "mid" }), L(k.ring(ex, PY, PR - 2.6, pz, P, 44), { tone: "lo" }));
    out.push(blocks(ex, pz, list, m, lit, otherH));
    out.push(L(front.map((p) => k.segment(hook, p, P)).join(""), { tone: "lo" }));
    out.push(D(rim.map(at), { size: 0.45 }), S(k.cylinder(ex, PY, 1.6, ez - 4.4, 1.8, P, 14), { tone: "mid" }));
    return out.join("");
  }
  function moving(m) {
    const lt = sum(left, m), rt = sum(right, m), diff = rt - lt, th = tiltOf(diff);
    const u = [BL * Math.cos(th), 0, -BL * Math.sin(th)], w = [2.6 * Math.sin(th), 0, 2.6 * Math.cos(th)];
    const c = [0, PY, ZB], lend = [-u[0], PY, ZB - u[2]], rend = [u[0], PY, ZB + u[2]];
    const lh = hOf(lt), rh = hOf(rt);
    const beam = poly(obox(c, u, [0, 2.2, 0], w), P, { tone: "mid" });
    const caps = [lend, rend].map((e) => poly(obox([e[0] + Math.sign(e[0]) * -1.2, PY, e[2]], [1.6 * Math.cos(th), 0, -1.6 * Math.sin(th)], [0, 3, 0], [3.4 * Math.sin(th), 0, 3.4 * Math.cos(th)]), P, { tone: "mid" })).join("");
    const nd = [Math.sin(th), 0, Math.cos(th)], ny = PY - 2.6;
    const needle = L(k.segment([-nd[0] * 2, ny, ZB - nd[2] * 2], [nd[0] * 24, ny, ZB + nd[2] * 24], P), { tone: "lit" }) + D([at([0, ny, ZB])], { size: 0.7, tone: "hi" });
    return {
      back: pan(lend, m, left, lh > rh + 1e-6, rh),
      mid: beam + caps + needle + D([at([-BL * 0.5 * Math.cos(th), PY + 2.2, ZB + BL * 0.5 * Math.sin(th)]), at([BL * 0.5 * Math.cos(th), PY + 2.2, ZB - BL * 0.5 * Math.sin(th)])], { size: 0.35 }),
      front: pan(rend, m, right, rh > lh + 1e-6, lh),
      lt, rt, diff,
    };
  }
  if (!spec.keys) spec.keys = [
    { mark: "raised", label: "Left pan: " + left.map((i) => i.label).join(" + ") + "." },
    { mark: "raised", label: "Right pan: " + right.map((i) => i.label).join(" + ") + "." },
    { mark: "lit", label: "Solid block: " + (spec.excess || "the excess of the heavier pan") + "." },
  ];
  const m0 = steps ? steps[0].m : spec.model(X.start);
  const g0 = moving(m0);
  const body = [
    plate(P, PL, steps ? { label: [PL.w / 2 - 17, 6] } : { ruler: { x0: RAIL.from, x1: RAIL.to, y: STRIP_Y, ticks: tickList(X.min, X.max, X.tick, X.major || 5, xOf), marks: X.mark !== undefined ? [{ x: xOf(X.mark), text: X.markText || "" }] : [] }, label: [PL.w / 2 - 17, 6] }),
    `<g data-part="back">${g0.back}</g>`,
    fixed.join(""),
    `<g data-part="mid">${g0.mid}</g>`,
    `<g data-part="front">${g0.front}</g>`,
    steps ? "" : railsSvg(P, RAIL) + `<g data-part="slider">${carriageSvg(P, RAIL, STRIP_Y)}</g>`,
  ];
  const svg = k.figureSvg({ width: W, height: H, label: spec.label || spec.title, body });
  const paint = (el, m) => {
    const g = moving(m);
    for (const part of ["back", "mid", "front"]) el.querySelector(`[data-part="${part}"]`).innerHTML = g[part];
    return g;
  };
  if (steps) {
    return {
      svg, readout: `${1}/${steps.length} · ${steps[0].label}`, note: steps[0].note, role: "button", label: (spec.label || spec.title) + ". Tap for the next step.",
      mount(ui) {
        const el = ui.svg;
        let from = steps[0].m, lastI = -1, key = "";
        driveSteps(ui, {
          count: steps.length, dur: spec.dur || 4.6,
          onFrame(i, t) {
            if (i !== lastI) { from = lastI < 0 || (i === 0 && lastI === steps.length - 1) ? steps[i].m : steps[lastI].m; lastI = i; ui.readout(`${i + 1}/${steps.length} · ${steps[i].label}`); ui.note(steps[i].note); }
            const u = smooth(t / 0.45), to = steps[i].m, m = {};
            for (const kk of new Set([...Object.keys(from), ...Object.keys(to)])) m[kk] = lerp(from[kk] || 0, to[kk] || 0, u);
            const nk = i + ":" + u.toFixed(3);
            if (nk !== key) { paint(el, m); key = nk; }
          },
        });
      },
    };
  }
  return {
    svg, readout: spec.readout(X.start, m0, g0.diff), role: "slider", min: X.min, max: X.max, now: X.start,
    mount(ui) {
      const el = ui.svg, slider = el.querySelector('[data-part="slider"]');
      driveSlider(ui, P, {
        min: X.min, max: X.max, step: X.step || 0, start: X.start, tour: spec.tour || [], mark: X.mark,
        railA: [xOf(X.min), RAIL.y2, 3], railB: [xOf(X.max), RAIL.y2, 3],
        valueText: (x) => { const m = spec.model(x); return spec.readout(x, m, sum(right, m) - sum(left, m)); },
        set(v, x) {
          slider.setAttribute("transform", k.translateAlong(P, [xOf(v), 0, 0]));
          const g = paint(el, spec.model(v));
          ui.readout(spec.readout(x, spec.model(x), g.diff));
        },
      });
    },
  };
}

function lever(spec) {
  const X = spec.x, R = spec.ruler;
  const PL = { x: -150, y: -60, w: 300, d: 120, r: 9 };
  const RAIL = { from: -128, to: 128, y1: 28, y2: 46 };
  const STRIP_Y = PL.y + PL.d - 14;
  const xOf = (v) => RAIL.from + 14 + ((v - X.min) / (X.max - X.min)) * (RAIL.to - RAIL.from - 28);
  const FY = -16, ZB = 34, BX = 124, WMAX = 34;
  const rx = (v) => -108 + ((v - R.min) / (R.max - R.min)) * 216;
  const lists = Array.from({ length: 41 }, (_, i) => spec.weights(X.min + ((X.max - X.min) * i) / 40));
  const maxMass = Math.max(...lists.flat().map((w) => w.mass)) || 1;
  const P = k.fitProjection([...k.boxCorners(PL, -17, 0), [-BX, FY, ZB + WMAX + 10], [BX, FY, ZB + WMAX + 10]], W, H, { pad: 22, azimuth: 52 });
  const at = (p) => k.iso(p, P);
  const avgOf = (list) => { const m = list.reduce((a, w) => a + w.mass, 0) || 1; return list.reduce((a, w) => a + w.at * w.mass, 0) / m; };

  // the fulcrum track: two rails on the plate with end blocks
  const track = [];
  for (const y of [FY - 7, FY + 4]) {
    track.push(S(k.slabOf({ x: -116, y, w: 232, d: 3, r: 0.8 }, 0, 2, P, 3, 0.3), { tone: "mid" }));
    track.push(D([-104, 0, 104].map((x) => at([x, y + 1.5, 2])), { size: 0.35 }));
  }
  for (const x of [-122, 117]) track.push(S(k.slabOf({ x, y: FY - 9, w: 5, d: 15, r: 1 }, 0, 5, P, 3, 0.4), { tone: "mid" }));
  // guard forks at the ends: back posts, beam, front posts and top bars
  const fork = (x, side) => {
    const y0 = side < 0 ? FY - 7.5 : FY + 5.5;
    return poly(ubox(x - 1.2, y0, x + 1.2, y0 + 2, 0, ZB + 7), P, { tone: "mid", crease: "none" });
  };
  const forkTop = (x) => poly(ubox(x - 1.4, FY - 7.5, x + 1.4, FY + 7.5, ZB + 7, ZB + 9), P, { tone: "mid" });
  const beamPl = { x: -BX, y: FY - 3.5, w: BX * 2, d: 7, r: 1 };
  const beam = [S(k.slabOf(beamPl, ZB - 1.6, 3.2, P, 3, 0.5), { tone: "mid" })];
  const tks = tickList(R.min, R.max, R.tick, R.major || 5, rx), tm = [], tM = [];
  for (const t of tks) (t.major ? tM : tm).push(k.lineOnTop([t.x, FY + 3.5 - 0.5], [t.x, FY + 3.5 - (t.major ? 2.8 : 1.6)], ZB + 1.6, P));
  beam.push(L(tm.join(""), { tone: "lo" }), L(tM.join(""), { tone: "mid" }));
  for (let v = R.min; v <= R.max + 1e-9; v += R.tick * (R.major || 5)) beam.push(k.faceTextSvg(k.topMatrix([rx(v), FY - 0.4], ZB + 1.6, P, "x"), String(+v.toFixed(2)), { size: 2.4, tone: "lo", anchor: "middle" }));
  if (R.unit) beam.push(k.faceTextSvg(k.topMatrix([BX - 4, FY - 0.4], ZB + 1.6, P, "x"), R.unit, { size: 2.4, tone: "lo", anchor: "end" }));
  beam.push(D([at([-BX + 3, FY, ZB + 1.6]), at([BX - 3, FY, ZB + 1.6])], { size: 0.4 }));

  function fulcrum(x) {
    const out = [`<path class="iso-halo" d="${k.haloOf({ x: x - 9, y: FY - 9, w: 18, d: 15, r: 2 }, 2, 0.1, P)}" style="filter:blur(2px)"/>`];
    out.push(S(k.slabOf({ x: x - 9, y: FY - 9, w: 18, d: 15, r: 1.6 }, 2, 4, P, 3, 0.5), { tone: "mid" }));
    out.push(poly(prism([[x - 7, FY - 6, 6], [x + 7, FY - 6, 6], [x, FY - 6, ZB - 1.7]], [0, 9, 0]), P, { tone: "hi" }));
    out.push(D([[x - 7, FY - 7.5], [x + 7, FY - 7.5], [x - 7, FY + 4.5], [x + 7, FY + 4.5]].map(([a, b]) => at([a, b, 6])), { size: 0.35 }));
    return out.join("");
  }
  function weights(list) {
    const groups = new Map();
    list.forEach((w, i) => { const key = w.at.toFixed(3); if (!groups.has(key)) groups.set(key, []); groups.get(key).push({ ...w, i }); });
    const out = [];
    const sorted = [...groups.values()].sort((a, b) => k.depthOf([rx(a[0].at), FY, 0], P) - k.depthOf([rx(b[0].at), FY, 0], P));
    for (const g of sorted) {
      let z = ZB + 1.6;
      const x = rx(g[0].at);
      for (const w of g) {
        const h = Math.max(1.2, (w.mass / maxMass) * WMAX), pl = { x: x - 5.5, y: FY - 5.5, w: 11, d: 11, r: 1.2 };
        out.push(S(k.slabOf(pl, z, h - 0.25, P, 2, 0.5), { tone: w.i % 2 ? "mid" : "hi", crease: "lo" }));
        if (h > 7) out.push(k.faceTextSvg(k.sideMatrix([x, FY + 5.5, 0], z + h / 2 - 1.6, P, "left"), String(w.i + 1), { size: 3.4, tone: "lo", anchor: "middle" }));
        z += h;
      }
      out.push(L(k.ring(x, FY, 1.4, z, P, 12), { tone: "mid" }));
    }
    return out.join("");
  }
  const l0 = spec.weights(X.start), a0 = avgOf(l0);
  const indexMark = (avg) => L(k.lineOnTop([rx(avg), FY - 3.5], [rx(avg), FY + 3.5], ZB + 1.7, P), { tone: "lit" });
  const body = [
    plate(P, PL, { ruler: { x0: RAIL.from, x1: RAIL.to, y: STRIP_Y, ticks: tickList(X.min, X.max, X.tick, X.major || 5, xOf), marks: X.mark !== undefined ? [{ x: xOf(X.mark), text: X.markText || "" }] : [] }, label: [12, 8] }),
    track.join(""),
    fork(-BX + 4, -1), fork(BX - 4, -1),
    `<g data-part="fulcrum">${fulcrum(rx(a0))}</g>`,
    beam.join(""),
    `<g data-part="index">${indexMark(a0)}</g>`,
    `<g data-part="weights">${weights(l0)}</g>`,
    fork(-BX + 4, 1), fork(BX - 4, 1), forkTop(-BX + 4), forkTop(BX - 4),
    railsSvg(P, RAIL),
    `<g data-part="slider">${carriageSvg(P, RAIL, STRIP_Y)}</g>`,
  ];
  if (!spec.keys) spec.keys = [
    { mark: "raised", label: "Weights: " + l0.map((w, i) => `${i + 1} ${w.label}`).join(", ") + "; each stands at its cost and is as heavy as its share." },
    { mark: "lit", label: "Fulcrum: it slides to the balance point, which is the weighted average." },
  ];
  const svg = k.figureSvg({ width: W, height: H, label: spec.label || spec.title, body });
  return {
    svg, readout: spec.readout(X.start, a0, l0), role: "slider", min: X.min, max: X.max, now: X.start,
    mount(ui) {
      const el = ui.svg, slider = el.querySelector('[data-part="slider"]');
      const fz = el.querySelector('[data-part="fulcrum"]'), wz = el.querySelector('[data-part="weights"]'), iz = el.querySelector('[data-part="index"]');
      driveSlider(ui, P, {
        min: X.min, max: X.max, step: X.step || 0, start: X.start, tour: spec.tour || [], mark: X.mark,
        railA: [xOf(X.min), RAIL.y2, 3], railB: [xOf(X.max), RAIL.y2, 3],
        valueText: (x) => { const l = spec.weights(x); return spec.readout(x, avgOf(l), l); },
        set(v, x) {
          slider.setAttribute("transform", k.translateAlong(P, [xOf(v), 0, 0]));
          const l = spec.weights(v), a = avgOf(l);
          fz.innerHTML = fulcrum(rx(a)); wz.innerHTML = weights(l); iz.innerHTML = indexMark(a);
          const lx = spec.weights(x);
          ui.readout(spec.readout(x, avgOf(lx), lx));
        },
      });
    },
  };
}
