// Gauges: glass test columns on plinths, each with a bright collar at its legal limit. A slider sets
// one quantity, the columns fill from the model, and a verdict box wired to every plinth lights when
// the rule is met (any test, all tests, or a custom rule such as "a, or b and c").
//
// spec: { type:"gauges", x:{min,max,step,start,tick,major,mark,markText}, model:(x)=>({key:value}),
//   columns:[{key, max, limits:[...]}], rule:(m)=>bool, readout:(x,m,ok)=>string, tour }
import { k, W, H, S, L, D, clamp, lerp, halo, plate, poly, ubox, driveSlider, tickList, railsSvg, carriageSvg } from "./engine.js";

export function gauges(spec) {
  const X = spec.x, cols = spec.columns, n = cols.length;
  const PL = { x: -150, y: -66, w: 300, d: 132, r: 9 };
  const RAIL = { from: -128, to: 128, y1: 30, y2: 48 };
  const STRIP_Y = PL.y + PL.d - 14;
  const xOf = (v) => RAIL.from + 14 + ((v - X.min) / (X.max - X.min)) * (RAIL.to - RAIL.from - 28);
  const Z0 = 8, ZB = 11, TOP = 92, TR = 6;
  const cx = (i) => (n === 1 ? -30 : lerp(-104, n >= 4 ? 64 : 50, i / (n - 1)));
  const CY = -26, VB = [108, -22];
  const P = k.fitProjection([...k.boxCorners(PL, -17, 0), [cx(0), CY - 12, TOP + 8], [cx(n - 1), CY, TOP + 8], [VB[0], VB[1], 34]], W, H, { pad: 24, azimuth: 40 });
  const at = (p) => k.iso(p, P);
  const { sinA, cosA } = k.cameraOf(P);
  const perp = [-sinA, cosA];
  const zOf = (c, v) => ZB + clamp(v / c.max, 0, 1) * (TOP - 2 - ZB);

  function column(c, i) {
    const x = cx(i), y = CY, out = [];
    const pl = { x: x - 12, y: y - 12, w: 24, d: 24, r: 2 };
    out.push(halo(pl, 0, P, 3), S(k.slabOf(pl, 0, Z0, P, 3, 0.6), { tone: "mid" }));
    out.push(L(k.sideSeam(pl, 3, P, 3), { tone: "faint" }));
    out.push(D(k.corners(pl, 2.4).map(([a, b]) => at([a, b, Z0])), { size: 0.4 }));
    // backboard with the scale: ten divisions, a long tick every five
    const by = y - 10.4;
    out.push(poly(ubox(x - 10.5, y - 12, x + 10.5, by, Z0, TOP + 2), P, { tone: "mid" }));
    const minor = [], major = [];
    for (let j = 0; j <= 10; j++) {
      const z = ZB + (j / 10) * (TOP - 2 - ZB), big = j % 5 === 0, len = big ? 3.4 : 2;
      (big ? major : minor).push(k.segment([x - 9.6, by, z], [x - 9.6 + len, by, z], P), k.segment([x + 9.6 - len, by, z], [x + 9.6, by, z], P));
    }
    out.push(L(minor.join(""), { tone: "lo" }), L(major.join(""), { tone: "mid" }));
    // the limit marks across the board
    for (const lim of c.limits || []) { const z = zOf(c, lim); out.push(L(k.segment([x - 10.5, by, z], [x + 10.5, by, z], P), { tone: "hi" })); }
    out.push(D([at([x - 8.6, by, TOP]), at([x + 8.6, by, TOP])], { size: 0.35 }));
    // bottom collar, then the fluid slot, glass, limit collars, cap
    out.push(S(k.cylinder(x, y, TR + 1.8, Z0, ZB - Z0, P, 32, 0.4), { tone: "mid" }));
    out.push(`<g data-fluid="${i}"></g>`);
    out.push(S(k.cylinder(x, y, TR + 1.8, TOP - 1, 4, P, 32, 0.5), { tone: "mid" }), S(k.cylinder(x, y, 2.2, TOP + 3, 2, P, 16), { tone: "mid" }));
    out.push(k.faceTextSvg(k.sideMatrix([x, y + 12, 0], 6, P, "left"), String(i + 1), { size: 4.2, tone: "lo", anchor: "middle" }));
    // pass lamp on the plinth
    out.push(S(k.cylinder(x + 7.5, y + 7.5, 2.6, Z0, 0.8, P, 16), { tone: "lo" }));
    out.push(`<g data-lamp="${i}">${S(k.cylinder(x + 7.5, y + 7.5, 1.8, Z0 + 0.8, 1.6, P, 16), { tone: "mid" })}</g>`);
    return out.join("");
  }
  // verdict box with a big lamp, wired to every plinth
  const vb = { x: VB[0] - 15, y: VB[1] - 13, w: 30, d: 26, r: 2 };
  const verdict = [halo(vb, 0, P, 4), S(k.slabOf(vb, 0, 22, P, 3, 0.7), { tone: "mid" }), L(k.sideSeam(vb, 6, P, 3), { tone: "faint" }),
    L([10, 13, 16].map((z) => k.segment([vb.x + 6, vb.y + vb.d, z], [vb.x + vb.w - 6, vb.y + vb.d, z], P)).join(""), { tone: "lo" }),
    D(k.corners(vb, 2.6).map(([a, b]) => at([a, b, 22])), { size: 0.4 }),
    S(k.cylinder(VB[0], VB[1], 7, 22, 2, P, 28, 0.4), { tone: "mid" }),
    `<g data-part="verdict">${S(k.cylinder(VB[0], VB[1], 5, 24, 4.4, P, 28, 1.2), { tone: "mid" })}</g>`].join("");
  const wires = cols.map((c, i) => {
    const x = cx(i), y0 = CY + 12, lane = 6 + i * 3.2;
    const tx = vb.x - 4 - (n - 1 - i) * 3;
    const pts = [[x + 4, y0, 0.2], [x + 4, y0 + lane, 0.2], [tx, y0 + lane, 0.2], [tx, vb.y + 6 + i * 4, 0.2], [vb.x, vb.y + 6 + i * 4, 0.2]].map(at);
    return k.wireSvg(pts[0], pts[pts.length - 1], { via: pts.slice(1, -1), tone: "lo", size: 0.9 });
  }).join("");
  const order = cols.map((c, i) => i).sort((a, b) => k.depthOf([cx(a), CY, 0], P) - k.depthOf([cx(b), CY, 0], P));
  const body = [
    plate(P, PL, { ruler: { x0: RAIL.from, x1: RAIL.to, y: STRIP_Y, ticks: tickList(X.min, X.max, X.tick, X.major || 5, xOf), marks: X.mark !== undefined ? [{ x: xOf(X.mark), text: X.markText || "" }] : [] }, label: [12, 10] }),
    wires,
    ...order.map((i) => column(cols[i], i)),
    verdict,
    railsSvg(P, RAIL),
    `<g data-part="slider">${carriageSvg(P, RAIL, STRIP_Y)}</g>`,
  ];
  const svg = k.figureSvg({ width: W, height: H, label: spec.label || spec.title, body });
  const sil = (x, s) => [x + perp[0] * TR * s, CY + perp[1] * TR * s];
  const fluid = (c, i, v) => {
    const x = cx(i), top = Math.max(ZB + 0.4, zOf(c, v)), out = [];
    const cols = (c.limits || []).map((lim) => zOf(c, lim)).sort((a, b) => a - b);
    const bands = [], edges = [ZB, ...cols.flatMap((z) => [z - 1.1, z + 1.1]), TOP - 1];
    for (let j = 0; j < edges.length; j += 2) bands.push([edges[j], edges[j + 1]]);
    const [ax, ay] = sil(x, 1), [bx, by] = sil(x, -1);
    const [hx, hy] = [x + perp[0] * TR * 0.62 + cosA * 3.2, CY + perp[1] * TR * 0.62 + sinA * 3.2];
    bands.forEach(([z0, z1], j) => {
      if (top > z0) {
        const zt = Math.min(top, z1);
        out.push(S(k.cylinder(x, CY, TR - 1.3, z0, zt - z0, P, 28), { tone: "mid", crease: "none", className: "xp-fluid" }));
        if (top <= z1) out.push(L(k.ring(x, CY, TR - 3, top, P, 24), { tone: "mid" }));
      }
      out.push(L(k.segment([ax, ay, z0], [ax, ay, z1], P) + k.segment([bx, by, z0], [bx, by, z1], P), { tone: "mid" }));
      const h0 = Math.max(z0 + 1.5, ZB + 6), h1 = Math.min(z1 - 1.5, TOP - 8);
      if (h1 > h0) out.push(L(k.segment([hx, hy, h0], [hx, hy, h1], P), { tone: "faint", free: true }));
      if (j < cols.length) {
        const z = cols[j], on = top >= z;
        out.push(S(k.cylinder(x, CY, TR + 1.5, z - 1.1, 2.2, P, 32, 0.3), { tone: on ? "lit" : "hi", lit: true, crease: "none" }));
        out.push(L(k.ring(x, CY, TR, z + 1.1, P, 32), { tone: "mid" }));
      }
    });
    return out.join("");
  };
  const m0 = spec.model(X.start);
  return {
    svg, readout: spec.readout(X.start, m0, spec.rule(m0)), role: "slider", min: X.min, max: X.max, now: X.start,
    mount(ui) {
      const el = ui.svg, slider = el.querySelector('[data-part="slider"]');
      const slots = cols.map((_, i) => el.querySelector(`[data-fluid="${i}"]`));
      const lamps = cols.map((_, i) => el.querySelector(`[data-lamp="${i}"] .iso-solid`));
      const big = el.querySelector('[data-part="verdict"] .iso-solid');
      const last = [];
      driveSlider(ui, P, {
        min: X.min, max: X.max, step: X.step || 0, start: X.start, tour: spec.tour || [], mark: X.mark,
        railA: [xOf(X.min), RAIL.y2, 3], railB: [xOf(X.max), RAIL.y2, 3],
        valueText: (x) => { const m = spec.model(x); return spec.readout(x, m, spec.rule(m)); },
        set(v, x) {
          slider.setAttribute("transform", k.translateAlong(P, [xOf(v), 0, 0]));
          const m = spec.model(x), ok = spec.rule(m);
          cols.forEach((c, i) => {
            const val = m[c.key] || 0, key = val.toFixed(3);
            if (last[i] !== key) { slots[i].innerHTML = fluid(c, i, val); last[i] = key; }
            const pass = c.pass ? c.pass(m) : val >= Math.min(...(c.limits || [Infinity]));
            lamps[i].classList.toggle("xp-on", pass);
          });
          big.classList.toggle("xp-on", ok);
          ui.readout(spec.readout(x, m, ok));
        },
      });
    },
  };
}
