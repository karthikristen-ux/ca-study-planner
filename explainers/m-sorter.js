// Sorter: a parcel sorter on a bench. Each case is a parcel; it rides the belt, a scanner reads it,
// a deflector arm swings across the belt at its station and pushes it into a lettered bin, or it
// rides off the end into the last bin. The rule decides which arm swings; the note says why.
//
// spec: { type:"sorter", bins:[{key:"A", label:"..."}], cases:[{text, to:"A", why}] }
import { k, W, H, S, L, D, clamp, lerp, smooth, halo, plate, card, poly, obox, ubox, driveSteps } from "./engine.js";

export function sorter(spec) {
  const bins = spec.bins, cases = spec.cases, nb = bins.length, nd = nb - 1;
  const PL = { x: -152, y: -66, w: 304, d: 100, r: 9 };
  if (!spec.keys) spec.keys = bins.map((b) => ({ mark: "raised", label: `${b.key}: ${b.label}` }));
  const BX0 = -136, BX1 = 92, BY0 = -50, BY1 = -28, BZ = 24, CY = -39;
  const GX = -106;
  const BW = nd >= 4 ? 22 : 26;
  const stations = nd === 1 ? [-6] : Array.from({ length: nd }, (_, i) => lerp(nd >= 4 ? -80 : -72, nd >= 4 ? 52 : 46, i / (nd - 1)));
  const binPlan = (i) => (i < nd ? { x: stations[i] - BW / 2, y: -24, w: BW, d: 24 } : { x: BX1 + 6, y: -58, w: 30, d: 32 });
  const P = k.fitProjection([...k.boxCorners(PL, -17, 0), [GX, BY0 - 8, 50], [GX, BY1 + 8, 50], [BX0 - 12, BY0 - 10, 30]], W, H, { pad: 22, azimuth: 50 });
  const at = (p) => k.iso(p, P);
  const BH = 11, WT = 1.2;
  const angleOn = (48 * Math.PI) / 180;
  const pivot = (i) => [stations[i] - 15, BY0 + 1.6];
  const ARM = 30;

  // ---- static parts ----
  const legs = (y) => [-128, -50, 28, 84].map((x) => S(k.cylinder(x, y, 1.8, 0, 17, P, 14), { tone: "mid", crease: "none" }) + S(k.cylinder(x, y, 3, 0, 1, P, 18), { tone: "lo" })).join("");
  const back = [];
  back.push(halo({ x: BX0 - 12, y: BY0 - 10, w: BX1 - BX0 + 16, d: BY1 - BY0 + 16, r: 4 }, 0, P, 5));
  back.push(legs(BY0 + 1.5));
  // motor at the head of the belt
  back.push(S(k.cylinder(BX0 - 6, BY0 - 8, 5.5, 10, 14, P, 28, 0.6), { tone: "mid" }), L(k.knurl(BX0 - 6, BY0 - 8, 5.5, 13, 21, 28, P, 0.3), { tone: "faint" }));
  back.push(poly(ubox(BX0 - 13, BY0 - 4, BX0 - 1, BY1 + 4, 8, 27), P, { tone: "mid" }));
  back.push(L([12, 15, 18, 21].map((z) => k.segment([BX0 - 10, BY1 + 4, z], [BX0 - 4, BY1 + 4, z], P)).join(""), { tone: "lo" }));
  back.push(D([[BX0 - 11.5, BY1 + 4, 25.5], [BX0 - 2.5, BY1 + 4, 25.5], [BX0 - 11.5, BY1 + 4, 9.5], [BX0 - 2.5, BY1 + 4, 9.5]].map(at), { size: 0.4 }));
  // arm actuators behind the back rail, the gantry's back post
  for (let i = 0; i < nd; i++) {
    const [px] = pivot(i);
    back.push(poly(ubox(px - 5, BY0 - 10, px + 5, BY0 - 3, 14, 26), P, { tone: "mid" }));
    back.push(L(k.segment([px - 3, BY0 - 3, 22], [px + 3, BY0 - 3, 22], P), { tone: "lo" }));
    back.push(D([at([px - 3.6, BY0 - 3, 24.5]), at([px + 3.6, BY0 - 3, 24.5])], { size: 0.35 }));
  }
  back.push(poly(ubox(GX - 2, BY0 - 9, GX + 2, BY0 - 5, 0, 46), P, { tone: "mid" }));
  back.push(poly(ubox(BX0, BY0 - 3, BX1, BY0, 17, 25.6), P, { tone: "mid" }));
  back.push(S(k.slabOf({ x: BX0 + 1, y: BY0, w: BX1 - BX0 - 2, d: BY1 - BY0, r: 1 }, 21.5, 2.5, P, 3), { tone: "mid", crease: "lo" }));
  const belt = back.join("");
  const front = [legs(BY1 + 1.5), poly(ubox(BX0, BY1, BX1, BY1 + 3, 17, 22.8), P, { tone: "mid" }), poly(ubox(BX1 - 1, BY0 - 3, BX1 + 3, BY1 + 3, 16, 25.6), P, { tone: "mid" })];
  front.push(D([BX0 + 8, -40, 20, 70].map((x) => at([x, BY1 + 3, 20])), { size: 0.35 }));
  for (let i = 0; i < nd; i++) {
    const [px, py] = pivot(i);
    front.push(S(k.cylinder(px, py, 1.9, 24, 9, P, 16), { tone: "mid", crease: "none" }), S(k.cylinder(px, py, 2.8, 33, 1.4, P, 18), { tone: "mid" }));
  }
  const gantry = [
    poly(ubox(GX - 2, BY1 + 5, GX + 2, BY1 + 9, 0, 46), P, { tone: "mid" }),
    poly(ubox(GX - 3, BY0 - 9, GX + 3, BY1 + 9, 46, 50), P, { tone: "mid" }),
    D([at([GX, BY0 - 7, 50]), at([GX, BY1 + 7, 50])], { size: 0.4 }),
    poly(ubox(GX - 4.5, CY - 6, GX + 4.5, CY + 6, 40, 46), P, { tone: "mid" }),
    L(k.segment([GX - 3, CY + 6, 41.2], [GX + 3, CY + 6, 41.2], P), { tone: "lo" }),
    `<g data-part="lamp">${S(k.cylinder(GX, CY - 2, 1.6, 50, 1.6, P, 14), { tone: "mid" })}</g>`,
  ].join("");
  function binSvg(i) {
    const b = binPlan(i), x1 = b.x + b.w, y1 = b.y + b.d;
    const lead = [halo({ x: b.x, y: b.y, w: b.w, d: b.d, r: 1 }, 0, P, 3), S(k.slabOf({ x: b.x, y: b.y, w: b.w, d: b.d, r: 0.8 }, 0, 1.2, P, 2), { tone: "mid" }),
      poly(ubox(b.x, b.y, x1, b.y + WT, 1.2, BH), P, { tone: "mid" }), poly(ubox(b.x, b.y + WT, b.x + WT, y1 - WT, 1.2, BH), P, { tone: "mid" })];
    const tail = [poly(ubox(x1 - WT, b.y + WT, x1, y1 - WT, 1.2, BH), P, { tone: "mid" }), poly(ubox(b.x, y1 - WT, x1, y1, 0, BH), P, { tone: "mid" }),
      D([at([b.x + 1.6, y1, BH - 1.6]), at([x1 - 1.6, y1, BH - 1.6])], { size: 0.35 }),
      k.faceTextSvg(k.sideMatrix([b.x + b.w / 2, y1, 0], 3.2, P, "left"), bins[i].key, { size: 4.4, tone: "mid", anchor: "middle" })];
    return `${lead.join("")}<g data-bin="${i}"></g>${tail.join("")}`;
  }
  const binOrder = bins.map((_, i) => i).sort((a, b) => { const pa = binPlan(a), pb = binPlan(b); return k.depthOf([pa.x + pa.w / 2, pa.y + pa.d / 2, 0], P) - k.depthOf([pb.x + pb.w / 2, pb.y + pb.d / 2, 0], P); });
  const PL2 = { ...PL };
  const body = [
    plate(P, PL2, { label: [PL.w - 50, PL.d - 24] }),
    belt,
    `<path data-part="ribs" class="iso-line" data-tone="lo" d=""/>`,
    front.join(""),
    `<g data-part="arms"></g>`,
    `<g data-part="onbelt"></g>`,
    gantry,
    `<g data-part="beam"></g>`,
    ...binOrder.map(binSvg),
  ];
  const svg = k.figureSvg({ width: W, height: H, label: spec.label || spec.title, body });

  // ---- moving parts ----
  const parcel = ([x, y, z], tag) => {
    const pl = { x: x - 4.5, y: y - 4.5, w: 9, d: 9, r: 0.6 }, top = z + 7;
    return S(k.slabOf(pl, z, 7, P, 2, 0.4), { tone: "hi", crease: "lo" }) +
      L(k.lineOnTop([x - 4.5, y], [x + 4.5, y], top, P) + k.segment([x + 4.5, y, top], [x + 4.5, y, z + 0.6], P), { tone: "faint" }) +
      (tag ? S(k.slabOf({ x: x - 3.4, y: y + 0.9, w: 4.4, d: 2.8, r: 0.3 }, top, 0.25, P, 1), { tone: "lit", lit: true, crease: "none" }) : "");
  };
  const slotOf = (i, j) => {
    const b = binPlan(i), cx = b.x + b.w / 2, cy = b.y + b.d / 2;
    const s = [[cx - 5.5, cy - 4, 1.2], [cx + 5.5, cy + 3, 1.2], [cx, cy - 0.5, 8.2], [cx - 5.5, cy + 5, 1.2]][j % 4];
    return s;
  };
  const armD = (i, th) => {
    const [px, py] = pivot(i), u = [Math.cos(th) * ARM / 2, Math.sin(th) * ARM / 2, 0];
    const c = [px + u[0], py + u[1], 27.6];
    return poly(obox(c, u, [-Math.sin(th) * 0.8, Math.cos(th) * 0.8, 0], [0, 0, 3]), P, { tone: th > 0.05 ? "hi" : "mid" });
  };
  const binIndex = (key) => Math.max(0, bins.findIndex((b) => b.key === key));
  const plan = cases.map((c, n) => {
    const bi = binIndex(c.to);
    const before = cases.slice(0, n).filter((d) => binIndex(d.to) === bi).length;
    return { bi, slot: slotOf(bi, before) };
  });
  function parcelAt(ci, t) {
    const { bi, slot } = plan[ci];
    const start = [BX0 + 8, CY, BZ], scan = [GX, CY, BZ];
    if (t < 0.08) return { p: [start[0], CY, lerp(BZ + 10, BZ, smooth(t / 0.08))], where: "belt" };
    if (t < 0.2) return { p: [lerp(start[0], GX, smooth((t - 0.08) / 0.12)), CY, BZ], where: "belt" };
    if (t < 0.32) return { p: scan, where: "belt", scanning: true };
    if (bi < nd) {
      const sx = stations[bi], C = [sx - 9, CY], E = [sx + 2, BY1 + 1];
      if (t < 0.55) return { p: [lerp(GX, C[0], smooth((t - 0.32) / 0.23)), CY, BZ], where: "belt" };
      if (t < 0.66) { const u = smooth((t - 0.55) / 0.11); return { p: [lerp(C[0], E[0], u), lerp(C[1], E[1], u), BZ], where: "belt" }; }
      if (t < 0.76) { const u = (t - 0.66) / 0.1; return { p: [lerp(E[0], slot[0], u), lerp(E[1] + 3, slot[1], u), lerp(BZ, slot[2], u * u)], where: bi }; }
      return { p: slot, where: bi, done: true };
    }
    const E = [BX1 + 3, CY];
    if (t < 0.62) return { p: [lerp(GX, E[0], smooth((t - 0.32) / 0.3)), CY, BZ], where: "belt" };
    if (t < 0.74) { const u = (t - 0.62) / 0.12; return { p: [lerp(E[0], slot[0], u), lerp(CY, slot[1], u), lerp(BZ, slot[2], u * u)], where: bi }; }
    return { p: slot, where: bi, done: true };
  }
  const shortOf = (b) => b.short || b.label;
  return {
    svg, readout: `Case 1 of ${cases.length}`, note: cases[0].text, role: "button", label: (spec.label || spec.title) + ". Tap for the next case.",
    mount(ui) {
      const el = ui.svg;
      const ribs = el.querySelector('[data-part="ribs"]'), arms = el.querySelector('[data-part="arms"]');
      const onbelt = el.querySelector('[data-part="onbelt"]'), beam = el.querySelector('[data-part="beam"]');
      const lamp = el.querySelector('[data-part="lamp"] .iso-solid');
      const binEls = bins.map((_, i) => el.querySelector(`[data-bin="${i}"]`));
      let lastCase = -1, ribOff = 0, lastT = 0, lastSig = "";
      const armState = new Array(nd).fill(-1);
      const drawArms = (angles) => {
        const sig = angles.map((a) => a.toFixed(3)).join(",");
        if (sig === armState.sig) return; armState.sig = sig;
        const order = angles.map((a, i) => i).sort((a, b) => k.depthOf([...pivot(a), 0], P) - k.depthOf([...pivot(b), 0], P));
        arms.innerHTML = order.map((i) => armD(i, angles[i])).join("");
      };
      const fillBins = (ci, includeCurrent) => {
        const counts = binEls.map(() => []);
        for (let n = 0; n < ci + (includeCurrent ? 1 : 0); n++) counts[plan[n].bi].push(plan[n].slot);
        return counts;
      };
      driveSteps(ui, {
        count: cases.length, dur: 6.2,
        onFrame(ci, t) {
          const c = cases[ci], { bi } = plan[ci];
          const pos = parcelAt(ci, t);
          // belt ribs run while the parcel rides
          const moving = !pos.done && pos.where === "belt" && !pos.scanning;
          if (moving) ribOff = (ribOff + Math.max(0, t - lastT) * 60) % 7;
          lastT = t;
          let d = "";
          for (let x = BX0 + 4 + ribOff; x < BX1 - 3; x += 7) d += k.lineOnTop([x, BY0 + 1.6], [x, BY1 - 1.6], BZ, P);
          ribs.setAttribute("d", d);
          // the arm for this parcel's bin swings out before it arrives and back after
          const angles = new Array(nd).fill(0);
          if (bi < nd) angles[bi] = angleOn * smooth((t - 0.36) / 0.1) * (1 - smooth((t - 0.84) / 0.08));
          drawArms(angles);
          // bins hold the parcels already sorted this round
          const sig = ci + ":" + (pos.where === "belt" ? "b" : "x");
          if (sig !== lastSig || ci !== lastCase) {
            const counts = fillBins(ci, false);
            counts.forEach((slots, i) => (binEls[i].innerHTML = slots.map((s) => parcel(s, false)).join("")));
            lastSig = sig;
          }
          const html = parcel(pos.p, true);
          if (pos.where === "belt") { onbelt.innerHTML = html; } else { onbelt.innerHTML = ""; const counts = fillBins(ci, false); binEls[pos.where].innerHTML = counts[pos.where].map((s) => parcel(s, false)).join("") + html; }
          // the scanner lights while it reads
          if (lamp) lamp.toggleAttribute("data-lit", !!pos.scanning);
          beam.innerHTML = pos.scanning ? L(k.segment([GX, CY, 40], [GX, CY, BZ + 7.4], P), { tone: "lit", free: true }) : "";
          const b = bins[bi];
          ui.readout(pos.done ? `${ci + 1}/${cases.length} · ${b.key}: ${shortOf(b)}` : pos.scanning ? `${ci + 1}/${cases.length} · reading` : `Case ${ci + 1} of ${cases.length}`);
          if (ci !== lastCase || pos.done !== ui._done) {
            ui.note(pos.done ? `${c.text}  →  ${b.key}. ${c.why || ""}`.trim() : c.text);
            ui._done = pos.done; lastCase = ci;
          }
        },
      });
    },
  };
}
