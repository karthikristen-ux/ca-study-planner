// Cascade: a row of numbered pedestals. Each station carries the previous total forward as one block,
// adds its own plates on top and lifts deductions off onto a side tray, so the stack at each pedestal
// is that stage's total. Plate heights are true to scale. The tour builds the row station by station.
//
// spec: { type:"cascade", stations:[{label, parts:[{label, v}]}], fmt?:(n)=>string }
import { k, W, H, S, L, D, clamp, lerp, smooth, halo, plate, poly, ubox, driveSteps, rs } from "./engine.js";

export function cascade(spec) {
  const st = spec.stations, n = st.length, fmt = spec.fmt || rs;
  const totals = [];
  st.forEach((s, i) => totals.push((i ? totals[i - 1] : 0) + s.parts.reduce((a, p) => a + p.v, 0)));
  const peak = Math.max(...st.map((s, i) => (i ? totals[i - 1] : 0) + s.parts.filter((p) => p.v > 0).reduce((a, p) => a + p.v, 0)));
  const HMAX = 78, hOf = (v) => Math.max(1.4, (Math.abs(v) / peak) * HMAX);
  const PL = { x: -152, y: -58, w: 304, d: 110, r: 9 };
  const xs = Array.from({ length: n }, (_, i) => (n === 1 ? 0 : lerp(-112, 112, i / (n - 1))));
  const Y = -10, HALF = n > 5 ? 10 : 12, PZ = 5;
  const P = k.fitProjection([...k.boxCorners(PL, -17, 0), [xs[0], Y - HALF, PZ + HMAX + 4], [xs[n - 1], Y, PZ + HMAX + 4]], W, H, { pad: 22, azimuth: 60 });
  const at = (p) => k.iso(p, P);
  const PR = HALF + 5;

  const pedestal = (i) => {
    const x = xs[i], out = [halo({ x: x - PR, y: Y - PR, w: PR * 2, d: PR * 2, r: PR }, 0, P, 3)];
    out.push(S(k.cylinder(x, Y, PR + 1.5, 0, 2.4, P, 40, 0.5), { tone: "lo" }), S(k.cylinder(x, Y, PR - 1, 2.4, PZ - 2.4, P, 40, 0.5), { tone: "mid" }));
    out.push(L(k.ring(x, Y, PR - 3.5, PZ, P, 36), { tone: "faint" }));
    out.push(D([0, 1, 2, 3].map((j) => { const a = j * Math.PI / 2 + Math.PI / 4; return at([x + Math.cos(a) * (PR - 1.6), Y + Math.sin(a) * (PR - 1.6), PZ]); }), { size: 0.35 }));
    // tray for deductions, in front of the pedestal
    const t = { x: x - 7.5, y: Y + PR + 2.5, w: 15, d: 12, r: 1 };
    out.push(S(k.slabOf(t, 0, 1.6, P, 2, 0.3), { tone: "lo" }), L(k.planOutline(k.insetPlan(t, 1.4), 1.6, P, 2), { tone: "faint" }));
    out.push(k.faceTextSvg(k.topMatrix([x - 13.5, Y + PR + 10], 0, P, "x"), String(i + 1), { size: 4.4, tone: "lo" }));
    return out.join("");
  };
  // transfer rails between pedestals
  const rails = xs.slice(0, -1).map((x, i) => {
    const a = x + PR - 1, b = xs[i + 1] - PR + 1;
    if (b - a < 4) return "";
    return poly(ubox(a, Y - 5, b, Y - 3.6, 0, 3), P, { tone: "lo" }) + poly(ubox(a, Y + 3.6, b, Y + 5, 0, 3), P, { tone: "lo" }) +
      L([0.25, 0.5, 0.75].map((f) => k.lineOnTop([lerp(a, b, f) - 1.5, Y - 2.4], [lerp(a, b, f) + 1.5, Y], 0.2, P) + k.lineOnTop([lerp(a, b, f) + 1.5, Y], [lerp(a, b, f) - 1.5, Y + 2.4], 0.2, P)).join(""), { tone: "faint" });
  }).join("");

  const platePl = (x, y, half) => ({ x: x - half, y: y - half, w: half * 2, d: half * 2, r: 1.2 });
  const plateSvg = (x, y, half, z, h, tone, lit) => S(k.slabOf(platePl(x, y, half), z, h - 0.25, P, 2, Math.min(0.5, h / 4)), { tone, crease: "lo", lit }) +
    (h > 4 ? L(k.planOutline(platePl(x, y, half - 2.4), z + h - 0.25, P, 2), { tone: "faint" }) : "");
  // a station's stack: the carried block and the added plates; a deduction cuts its slice off the
  // top and lifts it onto the tray, so the stack is always as tall as the running total
  const hv = (v) => (Math.abs(v) / peak) * HMAX;
  function stationSvg(i, t) {
    const x = xs[i], carried = i ? totals[i - 1] : 0, out = [];
    const adds = st[i].parts.filter((p) => p.v > 0), subs = st[i].parts.filter((p) => p.v < 0);
    const segs = [];
    if (carried > 0) segs.push({ h: hv(carried), tone: "mid", carried: true, lift: 0 });
    adds.forEach((p, j) => { const drop = smooth((t - j * 0.08) / 0.3); if (drop > 0) segs.push({ h: hv(p.v), tone: "hi", lift: (1 - drop) * 30 }); });
    const s0 = Math.max(0.42, (adds.length - 1) * 0.08 + 0.34);
    const us = subs.map((p, j) => smooth((t - s0 - j * 0.12) / 0.28));
    const full = segs.reduce((a, g) => a + g.h, 0);
    const limit = full - subs.reduce((a, p, j) => a + (us[j] > 0 ? hv(p.v) : 0), 0);
    let acc = 0;
    for (const g of segs) {
      const h = Math.min(g.h, limit - acc);
      if (h <= 0.05) break;
      out.push(plateSvg(x, Y, HALF, PZ + acc + g.lift, h, g.tone, false));
      if (g.carried && h > 8) out.push(L(k.sideSeam(platePl(x, Y, HALF), PZ + acc + h * 0.5, P, 2), { tone: "faint" }));
      acc += h;
    }
    let top = full, tz = 1.6;
    const tx = x, ty = Y + PR + 8.5;
    subs.forEach((p, j) => {
      const h = hv(p.v); top -= h;
      const u = us[j];
      if (u <= 0) return;
      const fz = lerp(PZ + top, tz, u) + Math.sin(u * Math.PI) * 14;
      out.push(plateSvg(lerp(x, tx, u), lerp(Y, ty, u), lerp(HALF, 6, u), fz, Math.max(1.2, h), "hi", false));
      tz += Math.max(1.2, h);
    });
    return out.join("");
  }
  const order = xs.map((_, i) => i);
  const body = [
    plate(P, PL, { label: [12, 8] }),
    rails,
    ...order.map((i) => pedestal(i) + `<g data-st="${i}"></g>`),
  ];
  const svg = k.figureSvg({ width: W, height: H, label: spec.label || spec.title, body });
  const noteOf = (i) => {
    const s = st[i], bits = s.parts.map((p) => `${p.v < 0 ? "less" : "add"} ${p.label} ${fmt(Math.abs(p.v))}`);
    const first = s.parts.map((p) => `${p.label} ${fmt(p.v)}`).join(" + ");
    return i ? `${st[i - 1].label} ${fmt(totals[i - 1])}, ${bits.join(", ")} = ${s.label} ${fmt(totals[i])}.` : `${first[0].toUpperCase()}${first.slice(1)} = ${s.label} ${fmt(totals[i])}.`;
  };
  if (!spec.keys) spec.keys = st.map((s, i) => ({ mark: "raised", label: `${i + 1}: ${s.label}` }));
  return {
    svg, readout: `${st[0].label} ${fmt(totals[0])}`, note: noteOf(0), role: "button", label: (spec.label || spec.title) + ". Tap for the next stage.",
    mount(ui) {
      const el = ui.svg, slots = xs.map((_, i) => el.querySelector(`[data-st="${i}"]`));
      const shown = new Array(n).fill(null);
      let lastI = -1;
      driveSteps(ui, {
        count: n + 1, dur: (i) => (i === n ? 3.5 : 4.4),
        onFrame(i, t) {
          for (let j = 0; j < n; j++) {
            const tt = j < i || i === n ? 1 : j === i ? t : -1;
            const key = tt < 0 ? "x" : tt >= 1 ? "f" : tt.toFixed(3);
            if (shown[j] !== key) { slots[j].innerHTML = tt < 0 ? "" : stationSvg(j, tt); shown[j] = key; }
          }
          if (i !== lastI) {
            lastI = i;
            if (i === n) { ui.readout(`${st[n - 1].label} ${fmt(totals[n - 1])}`); ui.note(spec.summary || st.map((s, j) => `${j + 1}. ${s.label} ${fmt(totals[j])}`).join("   ")); }
            else { ui.readout(`${i + 1}/${n} · ${st[i].label} ${fmt(totals[i])}`); ui.note(noteOf(i)); }
          }
        },
      });
    },
  };
}
