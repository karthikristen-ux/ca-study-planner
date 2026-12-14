// Bench: a slider sets one quantity; up to three coin towers, an order spike and a pallet of crates
// show what the model makes of it, and a dial gauge reads the result. Generalised from the EOQ and
// break-even benches.
//
// spec: { type:"bench", x:{min,max,step,start,tick,major,mark,markText}, model:(x)=>({...}),
//   towers:[{key, coin, base, name}], spike:{key, per, max}, pallet:{key, per, max},
//   dial:{key, mode:"signed"|"gauge"|"turn", range, mark, text}, readout:(x,m)=>string, tour:[...] }
import { k, W, H, S, L, D, clamp, halo, plate, card, driveSlider, tickList, towerSvg, showFirst, dialSvg, dialAngle, needleD, railsSvg, carriageSvg } from "./engine.js";

export function bench(spec) {
  const X = spec.x, towers = spec.towers || [];
  const PL = { x: -150, y: -70, w: 300, d: 140, r: 9 };
  const RAIL = { from: -128, to: 128, y1: 34, y2: 52 };
  const STRIP_Y = PL.y + PL.d - 14;
  const xOf = (v) => RAIL.from + 14 + ((v - X.min) / (X.max - X.min)) * (RAIL.to - RAIL.from - 28);
  const items = [];
  if (spec.spike) items.push({ kind: "spike" });
  towers.forEach((t, i) => items.push({ kind: "tower", t, i }));
  if (spec.pallet) items.push({ kind: "pallet" });
  const n = items.length;
  items.forEach((it, i) => {
    const right = items[n - 1].kind === "pallet" ? 58 : 30;
    const cx = n === 1 ? -40 : -108 + ((right + 108) * i) / (n - 1);
    it.at = it.kind === "pallet" ? [cx, -35] : it.kind === "spike" ? [cx, -12] : [cx, -18];
  });
  const R = towers.length > 2 ? 12.5 : 15, CH = 3.2, TH = 3, MAXC = spec.maxCoins || 20;
  const MAXS = spec.spike?.max || 25, SLIP = 1.3, SPIKE_TOP = 3 + MAXS * SLIP + 8;
  const MAXK = spec.pallet?.max || 5, CRATE = 9;
  const DIAL = [96, -26], DR = 24, DZ = 70, DH = 9, DT = DZ + DH;
  const P = k.fitProjection([...k.boxCorners(PL, -17, 0), [-108, -18, MAXC * CH + 14], [DIAL[0] + DR, DIAL[1], DT + 2], [DIAL[0], DIAL[1] - DR, DT]], W, H, { pad: 26, azimuth: 40 });
  const at = (p) => k.iso(p, P);
  const dial = spec.dial || {};
  const dmode = dial.mode || "signed";
  const markAngle = dial.mark === undefined ? 0 : dialAngle(dmode, dial.mark, dial.range);

  function spikeSvg([x, y]) {
    const out = [halo({ x: x - 8, y: y - 8, w: 16, d: 16, r: 8 }, 0, P, 2)];
    out.push(S(k.cylinder(x, y, 7, 0, 3, P, 36, 0.6), { tone: "mid" }));
    out.push(L(k.ring(x, y, 5, 3, P, 32), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 0.8, 3, SPIKE_TOP - 3, P, 12), { tone: "mid", crease: "none" }));
    out.push(D([at([x, y, SPIKE_TOP])], { size: 0.5, tone: "hi" }));
    for (let i = 0; i < MAXS; i++) {
      const z = 3 + i * SLIP, jx = ((i * 7) % 5) - 2, jy = ((i * 3) % 4) - 1.5;
      const pl = { x: x - 6 + jx * 0.6, y: y - 7 + jy * 0.6, w: 12, d: 14, r: 0.4 };
      out.push(`<g data-slip data-i="${i}">${S(k.slabOf(pl, z, 0.5, P, 1), { tone: "hi", crease: "none" })}${L([3.5, 6, 8.5].map((dy) => k.lineOnTop([pl.x + 2, pl.y + dy], [pl.x + pl.w - (dy > 8 ? 5 : 2), pl.y + dy], z + 0.5, P)).join(""), { tone: "faint", free: true })}${S(k.cylinder(x, y, 0.8, z + 0.5, SPIKE_TOP - z - 0.5, P, 12), { tone: "mid", crease: "none" })}</g>`);
    }
    return out.join("");
  }
  function palletSvg([cx, cy]) {
    const PA = { x: cx - 15, y: cy - 13, w: 30, d: 26, r: 1.2 };
    const out = [`<path class="iso-halo" d="${k.haloOf(PA, 0, 0.1, P)}" style="filter:blur(3px)"/>`];
    for (const x of [PA.x + 1, PA.x + PA.w / 2 - 2, PA.x + PA.w - 5]) out.push(S(k.slabOf({ x, y: PA.y, w: 4, d: PA.d, r: 0.4 }, 0, 2, P, 2), { tone: "lo" }));
    out.push(S(k.slabOf(PA, 2, 1.4, P, 2, 0.3), { tone: "mid" }));
    out.push(L([6, 13, 20].map((dy) => k.lineOnTop([PA.x, PA.y + dy], [PA.x + PA.w, PA.y + dy], 3.4, P)).join(""), { tone: "lo" }));
    const c = k.insetPlan(PA, 2);
    for (let i = 0; i < MAXK; i++) {
      const z = 3.4 + i * CRATE, top = z + CRATE - 0.3;
      out.push(`<g data-crate data-i="${i}">${S(k.slabOf(c, z, CRATE - 0.3, P, 1.2, 0.5), { tone: "hi", crease: "lo" })}${L(k.planOutline(k.insetPlan(c, 2.4), top, P, 1), { tone: "faint" })}${L(k.lineOnTop([c.x + 2.4, c.y + c.d / 2], [c.x + c.w - 2.4, c.y + c.d / 2], top, P), { tone: "faint" })}${D(k.corners(c, 2).map(([xx, yy]) => at([xx, yy, top])), { size: 0.35 })}</g>`);
    }
    return out.join("");
  }

  const body = [
    plate(P, PL, { ruler: { x0: RAIL.from, x1: RAIL.to, y: STRIP_Y, ticks: tickList(X.min, X.max, X.tick, X.major || 5, xOf), marks: X.mark !== undefined ? [{ x: xOf(X.mark), text: X.markText || "" }] : [] } }),
    railsSvg(P, RAIL),
    ...items.map((it) => ({
      at: it.at,
      svg: it.kind === "spike" ? spikeSvg(it.at) : it.kind === "pallet" ? palletSvg(it.at)
        : towerSvg(P, it.at[0], it.at[1], { R, CH, TH, max: MAXC, base: Math.round((it.t.base || 0) / it.t.coin), name: "t" + it.i }),
    })).sort((a, b) => k.depthOf([a.at[0], a.at[1], 0], P) - k.depthOf([b.at[0], b.at[1], 0], P)).map((x) => x.svg),
    dialSvg(P, DIAL, { R: DR, Z: DZ, h: DH, mode: dmode, mark: markAngle, text: dial.text || "" }),
    `<path data-part="needle" class="iso-line" data-tone="lit" data-free="start" d="${needleD(P, DIAL, DT, 0)}" style="stroke-width:1.1"/>`,
    `<g data-part="slider">${carriageSvg(P, RAIL, STRIP_Y)}</g>`,
  ];
  const svg = k.figureSvg({ width: W, height: H, label: spec.label || spec.title, body });
  const m0 = spec.model(X.start);
  return {
    svg, readout: spec.readout(X.start, m0), role: "slider", min: X.min, max: X.max, now: X.start,
    mount(ui) {
      const el = ui.svg;
      const slider = el.querySelector('[data-part="slider"]'), needle = el.querySelector('[data-part="needle"]');
      const coins = towers.map((_, i) => [...el.querySelectorAll(`[data-coin="t${i}"]`)]);
      const slips = [...el.querySelectorAll("[data-slip]")], crates = [...el.querySelectorAll("[data-crate]")];
      const memo = {};
      driveSlider(ui, P, {
        min: X.min, max: X.max, step: X.step || 0, start: X.start, tour: spec.tour || [], mark: X.mark,
        railA: [xOf(X.min), RAIL.y2, 3], railB: [xOf(X.max), RAIL.y2, 3],
        valueText: (x) => spec.readout(x, spec.model(x)),
        set(v, x) {
          slider.setAttribute("transform", k.translateAlong(P, [xOf(v), 0, 0]));
          const m = spec.model(x);
          towers.forEach((t, i) => showFirst(coins[i], clamp(Math.round(((m[t.key] || 0) - (t.base || 0)) / t.coin), 0, coins[i].length), memo, "t" + i));
          if (spec.spike) showFirst(slips, clamp(Math.round((m[spec.spike.key] || 0) / (spec.spike.per || 1)), 0, MAXS), memo, "s");
          if (spec.pallet) showFirst(crates, clamp(Math.round((m[spec.pallet.key] || 0) / (spec.pallet.per || 1)), 0, MAXK), memo, "k");
          if (dial.key) needle.setAttribute("d", needleD(P, DIAL, DT, dialAngle(dmode, m[dial.key] || 0, dial.range)));
          ui.readout(spec.readout(x, m));
        },
      });
    },
  };
}
