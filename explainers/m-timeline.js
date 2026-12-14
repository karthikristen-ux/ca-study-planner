// Timeline: a calendar rail on pedestals with a cursor carriage. Numbered flags stand behind the rail
// at the dates that matter; steps in front of it rise zone by zone as the consequences escalate.
// Three modes:
//   slider (default)  the reader drags the carriage through time; spec.readout(t) explains the zone
//   stages            the carriage steps from flag to flag; each stage has a note
//   stops             "least of": stop pins stand on the rail at each candidate amount and a spring
//                     pushes the carriage until it meets the nearest one
// spec: { type:"timeline", span:[min,max], step, tick, major, unit, start, marks:[{at}], zones:[{from,to}],
//   readout:(t)=>string, tour, meter:{value:(t)=>v, coin, max},
//   stages:[{label, note}], stops:{span, tick, major, x:{min,max,start,step}, model:(x)=>[{value}], readout, tour} }
import { k, W, H, S, L, D, clamp, lerp, smooth, halo, plate, poly, ubox, driveSlider, driveSteps, towerSvg, showFirst, tickList } from "./engine.js";

export function timeline(spec) {
  const mode = spec.stops ? "stops" : spec.stages ? "stages" : "slider";
  const meter = mode === "slider" ? spec.meter : null;
  const PL = { x: -150, y: -46, w: 300, d: 94, r: 9 };
  const RX0 = -132, RX1 = meter ? 98 : 132, RY0 = -12, RY1 = 12, RZ0 = 4, RZ1 = 12;
  let min, max;
  if (mode === "stages") { min = -0.5; max = spec.stages.length - 0.5; }
  else if (mode === "stops") { [min, max] = spec.stops.span; }
  else { [min, max] = spec.span; }
  const xOf = (t) => RX0 + 9 + ((t - min) / (max - min)) * (RX1 - RX0 - 18);
  const HH = meter ? 340 : 300;
  const P = k.fitProjection([...k.boxCorners(PL, -17, 0), [0, -22, 42], [124, 0, meter ? 80 : 20]], W, HH, { pad: 20, azimuth: 58 });
  const at = (p) => k.iso(p, P);
  const marks = mode === "stages" ? spec.stages.map((s, i) => ({ at: i })) : spec.marks || [];
  const zones = mode === "stages" ? spec.stages.map((s, i) => ({ from: i - 0.5, to: i + 0.5 })) : mode === "slider" ? spec.zones || [] : [];
  const FY = -23, SY0 = 18, SY1 = 40;

  // the rail: pedestals, end blocks with thumbscrews, scale along the back edge, a guide groove
  const rail = [halo({ x: RX0 - 8, y: RY0 - 4, w: RX1 - RX0 + 16, d: RY1 - RY0 + 8, r: 2 }, 0, P, 4)];
  const peds = [RX0 + 20, (RX0 + RX1) / 2, RX1 - 20];
  for (const x of peds) {
    rail.push(poly(ubox(x - 7, RY0 + 3, x + 7, RY1 - 3, 0, RZ0), P, { tone: "lo" }));
    rail.push(D([at([x - 4.5, RY1 - 3, RZ0 - 1.4]), at([x + 4.5, RY1 - 3, RZ0 - 1.4])], { size: 0.35 }));
  }
  for (const [x0, x1] of [[RX0 - 9, RX0], [RX1, RX1 + 9]]) {
    rail.push(S(k.slabOf({ x: x0, y: RY0 - 5, w: x1 - x0, d: RY1 - RY0 + 10, r: 1.4 }, 0, 17, P, 3, 0.6), { tone: "mid" }));
    rail.push(L(k.sideSeam({ x: x0, y: RY0 - 5, w: x1 - x0, d: RY1 - RY0 + 10, r: 1.4 }, 8, P, 3), { tone: "faint" }));
    rail.push(S(k.cylinder((x0 + x1) / 2, 0, 3, 17, 3.4, P, 24), { tone: "mid" }), L(k.knurl((x0 + x1) / 2, 0, 3, 17, 20.4, 24, P), { tone: "lo" }));
    rail.push(D([at([(x0 + x1) / 2, RY0 - 2.4, 17]), at([(x0 + x1) / 2, RY1 + 2.4, 17])], { size: 0.45 }));
  }
  rail.push(S(k.slabOf({ x: RX0, y: RY0, w: RX1 - RX0, d: RY1 - RY0, r: 1.6 }, RZ0, RZ1 - RZ0, P, 3, 0.7), { tone: "mid" }));
  rail.push(L(k.sideSeam({ x: RX0, y: RY0, w: RX1 - RX0, d: RY1 - RY0, r: 1.6 }, RZ0 + 3, P, 3), { tone: "faint" }));
  const stops = spec.stops;
  const ticks = mode === "stages" ? marks.map((m) => ({ x: xOf(m.at), major: true })) : tickList(min, max, (stops ? stops.tick : spec.tick) || 1, (stops ? stops.major : spec.major) || 5, xOf);
  const tm = [], tM = [];
  for (const t of ticks) (t.major ? tM : tm).push(k.lineOnTop([t.x, RY0 + 0.9], [t.x, RY0 + (t.major ? 5.6 : 3)], RZ1, P));
  rail.push(L(tm.join(""), { tone: "lo" }), L(tM.join(""), { tone: "mid" }));
  rail.push(L(k.lineOnTop([RX0 + 3, -4.6], [RX1 - 3, -4.6], RZ1, P) + k.lineOnTop([RX0 + 3, -2.6], [RX1 - 3, -2.6], RZ1, P), { tone: "faint" }));
  rail.push(D([at([RX0 + 3, -3.6, RZ1]), at([RX1 - 3, -3.6, RZ1])], { size: 0.4 }));
  if (spec.unit) rail.push(k.faceTextSvg(k.topMatrix([RX1 - 4, RY1 - 2], RZ1, P, "x"), spec.unit.toUpperCase(), { size: 2.8, tone: "lo", anchor: "end" }));

  // flags behind the rail, two tones, shown by state
  const flagSvg = (m, i, tone) => {
    const x = xOf(m.at);
    return S(k.cylinder(x, FY, 2.6, 0, 1.4, P, 16), { tone: "lo" }) +
      poly(ubox(x - 0.9, FY - 0.9, x + 0.9, FY + 0.9, 1.4, 41), P, { tone, crease: "none" }) +
      poly(ubox(x + 0.9, FY - 0.7, x + 15, FY + 0.7, 31.5, 40.5), P, { tone }) +
      D([at([x + 13.2, FY + 0.7, 39]), at([x + 13.2, FY + 0.7, 33])], { size: 0.3 }) +
      k.faceTextSvg(k.sideMatrix([x + 7.6, FY + 0.7, 0], 33.6, P, "left"), String(i + 1), { size: 5, tone: tone === "hi" ? "hi" : "lo", anchor: "middle" });
  };
  const flags = marks.map((m, i) => `<g data-flag="${i}"><g data-on style="display:none">${flagSvg(m, i, "hi")}</g><g data-off>${flagSvg(m, i, "lo")}</g></g>`);
  // zone steps in front of the rail, each one higher than the last
  const zoneSvg = (z, i, tone) => {
    const x0 = xOf(clamp(z.from, min, max)) + 0.7, x1 = xOf(clamp(z.to, min, max)) - 0.7, h = 3 + 3.2 * i;
    const pl = { x: x0, y: SY0, w: Math.max(3, x1 - x0), d: SY1 - SY0, r: 1.2 };
    return halo(pl, 0, P, 2) + S(k.slabOf(pl, 0, h, P, 2, 0.5), { tone, crease: "lo" }) +
      L(k.planOutline(k.insetPlan(pl, 2.2), h, P, 2), { tone: "faint" }) +
      (pl.w > 12 ? k.faceTextSvg(k.topMatrix([x0 + 4.4, SY1 - 5], h, P, "x"), String(i + 1), { size: 4.4, tone: tone === "hi" ? "hi" : "lo" }) : "");
  };
  const steps = zones.map((z, i) => `<g data-zone="${i}"><g data-on style="display:none">${zoneSvg(z, i, "hi")}</g><g data-off>${zoneSvg(z, i, "lo")}</g></g>`);

  // the cursor carriage, built at x = 0: body, window with a lit hairline, a pointer over the scale, thumb wheel
  const cz = RZ1;
  const cursor = [
    `<path class="iso-halo" d="${k.haloOf({ x: -8, y: -3, w: 16, d: 14, r: 1.5 }, cz, 0.1, P)}" style="filter:blur(2px)"/>`,
    S(k.slabOf({ x: -9.5, y: -1.6, w: 19, d: 15, r: 1.8 }, cz, 8, P, 3, 0.6), { tone: "mid" }),
    L(k.sideSeam({ x: -9.5, y: -1.6, w: 19, d: 15, r: 1.8 }, cz + 3, P, 3), { tone: "faint" }),
    L(k.planOutline({ x: -6.4, y: 0.8, w: 12.8, d: 8, r: 0.8 }, cz + 8, P, 2), { tone: "lo" }),
    L(k.lineOnTop([0, 0.8], [0, 8.8], cz + 8, P), { tone: "lit" }),
    S(k.slabOf({ x: -1, y: RY0 + 0.7, w: 2, d: 10.4, r: 0.4 }, cz + 0.15, 0.9, P, 1), { tone: "hi", lit: true }),
    S(k.cylinder(0, 11.2, 3.6, cz + 8, 4.6, P, 24), { tone: "mid" }),
    L(k.knurl(0, 11.2, 3.6, cz + 8, cz + 12.6, 24, P), { tone: "lo" }),
    D([at([0, 11.2, cz + 12.6])], { size: 0.45, tone: "hi" }),
    D([[-8, -0.2], [8, -0.2], [-8, 12], [8, 12]].map(([x, y]) => at([x, y, cz + 8])), { size: 0.35 }),
  ].join("");

  const meterSvg = meter ? towerSvg(P, 122, -2, { R: 12, max: meter.max || 20, name: "meter" }) : "";
  const body = [
    plate(P, PL, { label: [10, 8] }),
    ...flags,
    rail.join(""),
    meterSvg,
    `<g data-part="pins"></g>`,
    `<g data-part="spring"></g>`,
    `<g data-part="cursor">${cursor}</g>`,
    ...steps,
  ];
  const svg = k.figureSvg({ width: W, height: HH, label: spec.label || spec.title, body });

  const setFlags = (el, t) => marks.forEach((m, i) => { const g = el.querySelector(`[data-flag="${i}"]`); const on = t >= m.at - 1e-6; g.children[0].style.display = on ? "" : "none"; g.children[1].style.display = on ? "none" : ""; });
  const setZones = (el, t) => zones.forEach((z, i) => { const g = el.querySelector(`[data-zone="${i}"]`); const on = t >= z.from - 1e-6 && (t < z.to - 1e-6 || (i === zones.length - 1 && t <= z.to + 1e-6)); g.children[0].style.display = on ? "" : "none"; g.children[1].style.display = on ? "none" : ""; });

  if (mode === "stages") {
    const list = spec.stages;
    return {
      svg, readout: `Stage 1 of ${list.length}`, note: list[0].note, role: "button", label: (spec.label || spec.title) + ". Tap for the next stage.",
      mount(ui) {
        const el = ui.svg, cur = el.querySelector('[data-part="cursor"]');
        let from = 0, lastI = -1;
        driveSteps(ui, {
          count: list.length, dur: spec.dur || 4.4,
          onFrame(i, t) {
            if (i !== lastI) { from = lastI < 0 || (i === 0 && lastI === list.length - 1) ? i : lastI; lastI = i; ui.note(list[i].note); ui.readout(`${i + 1}/${list.length} · ${list[i].label}`); }
            const pos = lerp(from, i, smooth(t / 0.3));
            cur.setAttribute("transform", k.translateAlong(P, [xOf(pos), 0, 0]));
            setFlags(el, pos + 0.02); setZones(el, pos);
          },
        });
      },
    };
  }
  if (mode === "stops") {
    const X = stops.x;
    const PY = 6;
    const pinSvg = (x, i, tone) => S(k.cylinder(x, PY, 2.8, RZ1, 13, P, 20), { tone, crease: "none" }) + S(k.cylinder(x, PY, 3.9, RZ1 + 13, 1.8, P, 22), { tone }) +
      k.faceTextSvg(k.topMatrix([x, PY + 1.1], RZ1 + 14.8, P, "x"), String(i + 1), { size: 3, tone: tone === "hi" ? "hi" : "lo", anchor: "middle" });
    return {
      svg, readout: stops.readout(X.start, stops.model(X.start).map((p, i) => ({ ...p, i }))), role: "slider", min: X.min, max: X.max, now: X.start,
      mount(ui) {
        const el = ui.svg, pins = el.querySelector('[data-part="pins"]'), spring = el.querySelector('[data-part="spring"]'), cur = el.querySelector('[data-part="cursor"]');
        driveSlider(ui, P, {
          min: X.min, max: X.max, step: X.step || 0, start: X.start, tour: stops.tour || [],
          railA: [xOf(X.min), 30, 0], railB: [xOf(X.max), 30, 0],
          valueText: (x) => stops.readout(x, stops.model(x).map((p, i) => ({ ...p, i }))),
          set(v, x) {
            const list = stops.model(x).map((p, i) => ({ ...p, i, X: xOf(clamp(p.value, min, max)) }));
            const low = list.reduce((a, b) => (b.value < a.value ? b : a));
            const cx = low.X - 2.8 - 9.5;
            const order = [...list].sort((a, b) => k.depthOf([a.X, PY, 0], P) - k.depthOf([b.X, PY, 0], P));
            pins.innerHTML = order.map((p) => pinSvg(p.X, p.i, p === low ? "hi" : "lo")).join("");
            const c = k.coil(RX0 + 0.4, cx - 9.5, [PY, RZ1 + 4.2], 3, Math.max(3, (cx - RX0) / 5.5), "x", P, 14);
            spring.innerHTML = L(c.back, { tone: "lo" }) + L(c.front, { tone: "mid" });
            cur.setAttribute("transform", k.translateAlong(P, [cx, 0, 0]));
            ui.readout(stops.readout(x, list));
          },
        });
      },
    };
  }
  const t0 = spec.start ?? min;
  return {
    svg, readout: spec.readout(t0), role: "slider", min, max, now: t0,
    mount(ui) {
      const el = ui.svg, cur = el.querySelector('[data-part="cursor"]');
      const coins = meter ? [...el.querySelectorAll('[data-coin="meter"]')] : [];
      const memo = {};
      driveSlider(ui, P, {
        min, max, step: spec.step || 0, start: t0, tour: spec.tour || [],
        railA: [xOf(min), 30, 0], railB: [xOf(max), 30, 0],
        valueText: (t) => spec.readout(t),
        set(v, t) {
          cur.setAttribute("transform", k.translateAlong(P, [xOf(v), 0, 0]));
          setFlags(el, t); setZones(el, t);
          if (meter) showFirst(coins, clamp(Math.round(meter.value(t) / meter.coin), 0, coins.length), memo, "m");
          ui.readout(spec.readout(t));
        },
      });
    },
  };
}
