// Break-even explainer: a slider sets units sold; the left tower is total cost (a fixed-cost
// block plus variable-cost coins), the right tower is sales revenue; a pallet holds the boxes
// shipped; a dial reads profit or loss, on its zero mark at the break-even point. All from model().
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const KIT = "C:/Users/karthikeyan/.claude/skills/anatomy";
const k = await import("file:///" + KIT + "/kit/iso-kit.mjs");
const { kitScript } = await import("file:///" + KIT + "/scripts/inline-kit.mjs");

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = process.argv.find((a) => a.startsWith("--out="))?.slice(6) || HERE;
const theme = process.argv.includes("--light") ? "light" : "dark";

// ---- the model (true numbers) ----
const SP = 50, VC = 30, F = 40000;            // selling price, variable cost per unit, fixed cost
const EOQ = F / (SP - VC);                     // break-even units: 2,000 (name kept for the shared slider code)
const Q_MIN = 0, Q_MAX = 4000;
const model = (q) => ({ revenue: SP * q, variable: VC * q, cost: F + VC * q, profit: (SP - VC) * q - F });
const COIN = 10000;                            // one coin = Rs 10,000
const MAX_COINS = Math.round((SP * Q_MAX) / COIN); // 20
const FIXED_COINS = F / COIN;                  // the fixed block is as tall as 4 coins

// ---- world ----
const WIDTH = 620, HEIGHT = 400;
const PLATE = { x: -150, y: -70, w: 300, d: 140, r: 9 };
const PLATE_H = 12, FOOT_H = 5;
const RAIL = { from: -128, to: 128, y1: 34, y2: 52 };
const SLIDE_Y = 43;
const xOfQ = (q) => RAIL.from + 14 + ((q - Q_MIN) / (Q_MAX - Q_MIN)) * (RAIL.to - RAIL.from - 28);
const TOWER_L = [-62, -18], TOWER_R = [12, -18];
const COIN_R = 15, COIN_H = 3.2, TRAY_H = 3;
const DIAL = [96, -26], DIAL_R = 24, DIAL_Z = 70, DIAL_H = 9, DIAL_TOP = DIAL_Z + DIAL_H;
const COST_TURN = 12000;                       // one full turn of the needle = Rs 12,000
const PALLET = { x: 42, y: -48, w: 30, d: 26, r: 1.2 }, CRATE_H = 9, CRATE_UNITS = 1000;
const MAX_CRATES = Math.round(Q_MAX / CRATE_UNITS);    // 4 crates of 1,000 units sold
const MAX_VAR = Math.round((VC * Q_MAX) / COIN);        // 12 variable-cost coins

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), [TOWER_L[0], TOWER_L[1], MAX_COINS * COIN_H + 14], [DIAL[0] + DIAL_R, DIAL[1], DIAL_TOP + 2], [DIAL[0], DIAL[1] - DIAL_R, DIAL_TOP]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 40 },
);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

function plate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 22))) {
    out.push(S(k.cylinder(x, y, 7, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 9, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  // order-size ruler strip along the front edge, ticks every 100 units, major every 500
  const strip = { x: RAIL.from, y: PLATE.y + PLATE.d - 14, w: RAIL.to - RAIL.from, d: 7, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const minor = [], major = [];
  for (let q = Q_MIN; q <= Q_MAX; q += 200) {
    const x = xOfQ(q), long = q % 1000 === 0;
    (long ? major : minor).push(k.lineOnTop([x, strip.y + 0.8], [x, strip.y + 0.8 + (long ? 3.8 : 2)], 0.6, P));
  }
  out.push(L(minor.join(""), { tone: "lo" }), L(major.join(""), { tone: "mid" }));
  // the EOQ notch on the ruler: the one place the reader should look
  const ex = xOfQ(EOQ);
  out.push(L(k.lineOnTop([ex, strip.y + 0.8], [ex, strip.y + strip.d - 0.8], 0.6, P), { tone: "hi" }));
  out.push(D([at([strip.x + 2, strip.y + 3.5, 0.6]), at([strip.x + strip.w - 2, strip.y + 3.5, 0.6])], { size: 0.45 }));
  out.push(k.faceTextSvg(k.topMatrix([ex, strip.y + strip.d + 3.4], 0, P, "x"), "BEP", { size: 2.6, tone: "lo", anchor: "middle" }));
  // label plate with three rule lines, back left
  const lp = { x: PLATE.x + 12, y: PLATE.y + 10, w: 34, d: 16, r: 1.5 };
  out.push(S(k.slabOf(lp, 0, 0.8, P, 3, 0.3), { tone: "lo" }));
  out.push(L([4, 8, 12].map((dy) => k.lineOnTop([lp.x + 4, lp.y + dy], [lp.x + lp.w - (dy === 12 ? 14 : 4), lp.y + dy], 0.8, P)).join(""), { tone: "faint", free: true }));
  out.push(D([[lp.x + 1.6, lp.y + 1.6], [lp.x + lp.w - 1.6, lp.y + 1.6], [lp.x + 1.6, lp.y + lp.d - 1.6], [lp.x + lp.w - 1.6, lp.y + lp.d - 1.6]].map(([x, y]) => at([x, y, 0.8])), { size: 0.35 }));
  return out.join("");
}

function rails() {
  const out = [];
  for (const y of [RAIL.y1, RAIL.y2 - 5]) {
    out.push(S(k.slabOf({ x: RAIL.from, y, w: RAIL.to - RAIL.from, d: 5, r: 1 }, 0, 3, P, 3, 0.4), { tone: "mid" }));
    out.push(D([RAIL.from + 6, (RAIL.from + RAIL.to) / 2, RAIL.to - 6].map((x) => at([x, y + 2.5, 3])), { size: 0.4 }));
  }
  for (const x of [RAIL.from - 6, RAIL.to + 1]) {
    out.push(S(k.slabOf({ x, y: RAIL.y1 - 3, w: 5, d: RAIL.y2 - RAIL.y1 + 6, r: 1.2 }, 0, 7, P, 3, 0.5), { tone: "mid" }));
    out.push(D([at([x + 2.5, RAIL.y1, 7]), at([x + 2.5, RAIL.y2, 7])], { size: 0.45 }));
  }
  return out.join("");
}

function slider() {
  const plan = { x: -14, y: RAIL.y1 - 2, w: 28, d: RAIL.y2 - RAIL.y1 + 4, r: 2.5 };
  const out = [`<path class="iso-halo" d="${k.haloOf(k.insetPlan(plan, 2), 3, 0.1, P)}" style="filter:blur(3px)"/>`];
  out.push(S(k.slabOf(plan, 3, 6, P, 4, 0.6), { tone: "mid" }));
  out.push(L(k.lineOnTop([plan.x, SLIDE_Y], [plan.x + plan.w, SLIDE_Y], 9, P), { tone: "faint" }));
  out.push(D([[-10, RAIL.y1 + 1], [10, RAIL.y1 + 1], [-10, RAIL.y2 - 1], [10, RAIL.y2 - 1]].map(([x, y]) => at([x, y, 9])), { size: 0.4, tone: "lo" }));
  // index pointer reaching to the ruler: the lit part
  out.push(S(k.slabOf({ x: -1.4, y: plan.y + plan.d, w: 2.8, d: PLATE.y + PLATE.d - 14 - plan.y - plan.d + 1, r: 0.6 }, 3.4, 1.2, P, 2), { tone: "hi", lit: true }));
  // knurled knob
  out.push(S(k.cylinder(0, SLIDE_Y, 6, 9, 6, P, 32), { tone: "mid" }));
  out.push(L(k.knurl(0, SLIDE_Y, 6, 9, 15, 36, P), { tone: "lo" }));
  out.push(D([at([0, SLIDE_Y, 15])], { size: 0.5, tone: "hi" }));
  return out.join("");
}

function tray(x, y) {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: x - COIN_R - 4, y: y - COIN_R - 4, w: 2 * COIN_R + 8, d: 2 * COIN_R + 8, r: COIN_R + 4 }, 0, 0.1, P)}" style="filter:blur(3px)"/>`);
  out.push(S(k.cylinder(x, y, COIN_R + 4, 0, TRAY_H, P, 48, 0.6), { tone: "mid" }));
  out.push(L(k.ring(x, y, COIN_R + 1.6, TRAY_H, P, 48), { tone: "lo" }));
  out.push(D([0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2 + Math.PI / 4; return at([x + Math.cos(a) * (COIN_R + 2.8), y + Math.sin(a) * (COIN_R + 2.8), TRAY_H]); }), { size: 0.4 }));
  // guide post behind the stack
  out.push(S(k.cylinder(x, y - COIN_R - 2, 1.6, TRAY_H, MAX_COINS * COIN_H + 6, P, 16), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(x, y - COIN_R - 2, 2.4, TRAY_H + MAX_COINS * COIN_H + 6, 1.6, P, 16), { tone: "mid" }));
  // height scale on the post: a tick every 4 coins (Rs 1,000)
  const ticks = [];
  for (let i = 4; i <= MAX_COINS; i += 4) ticks.push(k.sideArc(x, y - COIN_R - 2, 1.6, TRAY_H + i * COIN_H, P, 8));
  out.push(L(ticks.join(""), { tone: "lo" }));
  return out.join("");
}

function fixedBlock(x, y) {
  const out = [], h = FIXED_COINS * COIN_H - 0.15;
  out.push(S(k.cylinder(x, y, COIN_R, TRAY_H, h, P, 48, 0.8), { tone: "mid", crease: "lo" }));
  out.push(L([1, 2, 3].map((i) => k.sideArc(x, y, COIN_R, TRAY_H + i * COIN_H, P, 32)).join(""), { tone: "faint" }));
  out.push(L(k.ring(x, y, COIN_R - 3, TRAY_H + h, P, 40), { tone: "lo" }));
  out.push(D([0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2; return at([x + Math.cos(a) * (COIN_R - 6), y + Math.sin(a) * (COIN_R - 6), TRAY_H + h]); }), { size: 0.45 }));
  return out.join("");
}

function coins(x, y, name, base = 0, count = MAX_COINS) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const z = TRAY_H + base + i * COIN_H;
    out.push(`<g data-coin="${name}" data-i="${i}">${S(k.cylinder(x, y, COIN_R, z, COIN_H - 0.15, P, 48, 0.5), { tone: "hi", crease: "lo" })}${L(k.knurl(x, y, COIN_R, z + 0.5, z + COIN_H - 0.6, 60, P, 0.25), { tone: "faint" })}</g>`);
  }
  return out.join("");
}

function spike() {
  const [x, y] = SPIKE, out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: x - 8, y: y - 8, w: 16, d: 16, r: 8 }, 0, 0.1, P)}" style="filter:blur(2px)"/>`);
  out.push(S(k.cylinder(x, y, 7, 0, 3, P, 36, 0.6), { tone: "mid" }));
  out.push(L(k.ring(x, y, 5, 3, P, 32), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, 0.8, 3, SPIKE_TOP - 3, P, 12), { tone: "mid", crease: "none" }));
  out.push(D([at([x, y, SPIKE_TOP])], { size: 0.5, tone: "hi" }));
  return out.join("");
}

function slips() {
  const [x, y] = SPIKE, out = [];
  for (let i = 0; i < MAX_SLIPS; i++) {
    const z = 3 + i * SLIP_H, jx = ((i * 7) % 5) - 2, jy = ((i * 3) % 4) - 1.5;
    const plan = { x: x - 6 + jx * 0.6, y: y - 7 + jy * 0.6, w: 12, d: 14, r: 0.4 };
    out.push(`<g data-slip data-i="${i}">${S(k.slabOf(plan, z, 0.5, P, 1), { tone: "hi", crease: "none" })}${L([3.5, 6, 8.5].map((dy) => k.lineOnTop([plan.x + 2, plan.y + dy], [plan.x + plan.w - (dy > 8 ? 5 : 2), plan.y + dy], z + 0.5, P)).join(""), { tone: "faint", free: true })}${S(k.cylinder(x, y, 0.8, z + 0.5, SPIKE_TOP - z - 0.5, P, 12), { tone: "mid", crease: "none" })}</g>`);
  }
  return out.join("");
}

function pallet() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PALLET, 0, 0.1, P)}" style="filter:blur(3px)"/>`];
  for (const x of [PALLET.x + 1, PALLET.x + PALLET.w / 2 - 2, PALLET.x + PALLET.w - 5]) out.push(S(k.slabOf({ x, y: PALLET.y, w: 4, d: PALLET.d, r: 0.4 }, 0, 2, P, 2), { tone: "lo" }));
  out.push(S(k.slabOf(PALLET, 2, 1.4, P, 2, 0.3), { tone: "mid" }));
  out.push(L([6, 13, 20].map((dy) => k.lineOnTop([PALLET.x, PALLET.y + dy], [PALLET.x + PALLET.w, PALLET.y + dy], 3.4, P)).join(""), { tone: "lo" }));
  return out.join("");
}

function crates() {
  const out = [], c = k.insetPlan(PALLET, 2);
  for (let i = 0; i < MAX_CRATES; i++) {
    const z = 3.4 + i * CRATE_H;
    out.push(`<g data-crate data-i="${i}">${S(k.slabOf(c, z, CRATE_H - 0.3, P, 1.2, 0.5), { tone: "hi", crease: "lo" })}${L(k.planOutline(k.insetPlan(c, 2.4), z + CRATE_H - 0.3, P, 1), { tone: "faint" })}${L([c.y + c.d / 2].map((yy) => k.lineOnTop([c.x + 2.4, yy], [c.x + c.w - 2.4, yy], z + CRATE_H - 0.3, P)).join(""), { tone: "faint" })}${D([[c.x + 2, c.y + 2], [c.x + c.w - 2, c.y + 2], [c.x + 2, c.y + c.d - 2], [c.x + c.w - 2, c.y + c.d - 2]].map(([xx, yy]) => at([xx, yy, z + CRATE_H - 0.3])), { size: 0.35 })}</g>`);
  }
  return out.join("");
}

function dial() {
  const out = [];
  const [x, y] = DIAL;
  out.push(S(k.cylinder(x, y + DIAL_R + 6, 9, 0, 4, P, 32, 0.6), { tone: "mid" }));
  out.push(S(k.cylinder(x, y + DIAL_R + 6, 3, 4, DIAL_Z - 2, P, 20), { tone: "mid", crease: "none" }));
  out.push(L([20, 40].map((z) => k.sideArc(x, y + DIAL_R + 6, 3, z, P, 12)).join(""), { tone: "faint" }));
  out.push(S(k.slabOf({ x: x - 4, y: y + DIAL_R - 2, w: 8, d: 10, r: 1.5 }, DIAL_Z - 4, 6, P, 3, 0.4), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, DIAL_R, DIAL_Z, DIAL_H, P, 64, 0.8), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(x, y, DIAL_R, DIAL_TOP - 3.2, DIAL_TOP, 90, P, 0.3), { tone: "lo" }));
  out.push(L(k.ring(x, y, DIAL_R - 2.2, DIAL_TOP, P, 64), { tone: "lo" }));
  const ticks = k.radialTicks(x, y, DIAL_R - 3, 48, 4, DIAL_TOP, [1.3, 2.8], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  // minimum mark at the EOQ total cost
  const a = 0; // break-even: profit is zero with the needle upright
  out.push(L(k.lineOnTop([x + Math.sin(a) * (DIAL_R - 6.5), y - Math.cos(a) * (DIAL_R - 6.5)], [x + Math.sin(a) * (DIAL_R - 2.4), y - Math.cos(a) * (DIAL_R - 2.4)], DIAL_TOP, P), { tone: "hi" }));
  out.push(L(k.ring(x, y, 1.8, DIAL_TOP, P, 16), { tone: "mid" }));
  out.push(k.faceTextSvg(k.topMatrix([x, y + 10], DIAL_TOP, P, "x"), "Rs", { size: 2.6, tone: "lo", anchor: "middle" }));
  return out.join("");
}

const needleAt = (cost) => {
  const ang = Math.max(-1, Math.min(1, cost / 40000)) * Math.PI * 0.75;
  const [x, y] = [96, -26];
  return k.lineOnTop([x - Math.sin(ang) * 3.4, y + Math.cos(ang) * 3.4], [x + Math.sin(ang) * 20, y - Math.cos(ang) * 20], 79.2, P);
};

const startQ = EOQ;

const m0 = model(startQ);
const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "A break-even bench. A slider sets the units sold. The left tower is total cost: a fixed block of Rs 40,000 with variable-cost coins on top; the right tower is sales revenue. A dial reads profit or loss and sits on its zero mark at 2,000 units, where the towers are equal.",
  body: [
    plate(), rails(),
    ...[
      { at: TOWER_L, svg: tray(...TOWER_L) + fixedBlock(...TOWER_L) + coins(...TOWER_L, "order", FIXED_COINS * COIN_H, MAX_VAR) },
      { at: TOWER_R, svg: tray(...TOWER_R) + coins(...TOWER_R, "carry") },
      { at: [PALLET.x + PALLET.w / 2, PALLET.y + PALLET.d / 2], svg: pallet() + crates() },
    ].sort((a, b) => k.depthOf([a.at[0], a.at[1], 0], P) - k.depthOf([b.at[0], b.at[1], 0], P)).map((x) => x.svg),
    dial(),
    `<path data-part="needle" class="iso-line" data-tone="lit" data-free="start" d="${needleAt(m0.profit)}" style="stroke-width:1.1"/>`,
    `<g data-part="slider" transform="${k.translateAlong(P, [xOfQ(startQ), 0, 0])}">${slider()}</g>`,
  ],
});

const live = `
const P=${JSON.stringify(P)};
const SP=${SP},VC=${VC},F=${F},EOQ=${EOQ},QMIN=${Q_MIN},QMAX=${Q_MAX},COIN=${COIN};
const xOfQ=${xOfQ.toString().replace(/RAIL\.from/g, RAIL.from).replace(/RAIL\.to/g, RAIL.to).replace(/Q_MIN/g, Q_MIN).replace(/Q_MAX/g, Q_MAX)};
const model=(q)=>({revenue:SP*q,variable:VC*q,cost:F+VC*q,profit:(SP-VC)*q-F});
const needleAt=${needleAt.toString().replace("k.lineOnTop", "lineOnTop")};
const stage=document.querySelector(".iso-stage"),svg=stage.querySelector("svg");
const slider=svg.querySelector('[data-part="slider"]'),needle=svg.querySelector('[data-part="needle"]');
const order=[...svg.querySelectorAll('[data-coin="order"]')],carry=[...svg.querySelectorAll('[data-coin="carry"]')];
const slipEls=[...svg.querySelectorAll('[data-slip]')],crateEls=[...svg.querySelectorAll('[data-crate]')];
const readout=document.querySelector("[data-readout]");const still=matchMedia("(prefers-reduced-motion: reduce)");
const fmt=(n)=>"Rs "+Math.round(n).toLocaleString("en-IN");
let q=EOQ,target=q,shown={o:0,c:0,s:-1,k:-1},frame=0,last=0,clock=0,touring=true,visible=false,idle=0;
const tour=[2000,3500,2000,800];
function draw(){slider.setAttribute("transform",translateAlong(P,[xOfQ(q),0,0]));const m=model(q);
 const no=Math.round(m.variable/COIN),nc=Math.round(m.revenue/COIN);
 if(no!==shown.o){order.forEach((g,i)=>g.style.display=i<no?"":"none");shown.o=no}
 if(nc!==shown.c){carry.forEach((g,i)=>g.style.display=i<nc?"":"none");shown.c=nc}
 const nk=Math.round(q/${CRATE_UNITS});
 if(nk!==shown.k){crateEls.forEach((g,i)=>g.style.display=i<nk?"":"none");shown.k=nk}
 needle.setAttribute("d",needleAt(m.profit));
 const pr=Math.round(m.profit);const t=Math.round(q).toLocaleString("en-IN")+" units · "+(Math.abs(pr)<1?"break-even":(pr>0?"profit ":"loss ")+fmt(Math.abs(pr)));
 if(readout.textContent!==t)readout.textContent=t;stage.setAttribute("aria-valuenow",String(Math.round(q)));stage.setAttribute("aria-valuetext",t)}
function tick(now){const dt=last?Math.min((now-last)/1000,1/30):1/60;last=now;
 if(touring){clock+=dt;target=tour[Math.floor(clock/2.6)%tour.length]}
 q=still.matches?target:q+(target-q)*(1-Math.exp(-dt/0.35));if(Math.abs(target-q)<0.5)q=target;draw();
 frame=visible&&(touring||q!==target)?requestAnimationFrame(tick):0}
const run=()=>{if(!frame&&visible){last=0;frame=requestAnimationFrame(tick)}};
const steer=(n)=>{touring=false;target=Math.min(QMAX,Math.max(QMIN,n));clearTimeout(idle);idle=setTimeout(()=>{touring=!still.matches;clock=0;run()},4000);run()};
new IntersectionObserver((e)=>{visible=e[e.length-1].isIntersecting;if(visible)run()},{rootMargin:"120px 0px"}).observe(stage);
if(still.matches)touring=false;
stage.addEventListener("pointermove",(e)=>{const b=svg.getBoundingClientRect();const s=Math.min(1,Math.max(0,((e.clientX-b.left)/b.width-0.12)/0.62));steer(QMIN+s*(QMAX-QMIN))});
stage.addEventListener("keydown",(e)=>{let n=null;if(e.key==="ArrowRight"||e.key==="ArrowUp")n=target+200;if(e.key==="ArrowLeft"||e.key==="ArrowDown")n=target-200;if(e.key==="Home")n=QMIN;if(e.key==="End")n=QMAX;if(e.key==="e"||e.key==="E")n=EOQ;if(n===null)return;e.preventDefault();steer(n)});
draw();
`;

const body = k.plateHtml({
  fig: "Fig 2",
  title: "Break-even point",
  hint: "Hover to change units sold",
  readout: "2,000 units · break-even",
  keys: [
    { mark: "raised", label: "Left tower: total cost. The dark block is fixed cost, Rs 40,000; each coin on it is Rs 10,000 of variable cost (Rs 30 a unit)." },
    { mark: "raised", label: "Right tower: sales revenue, Rs 50 a unit, one coin per Rs 10,000. Pallet: one crate per 1,000 units sold." },
    { mark: "lit", label: "Needle: profit or loss. On the raised zero mark is break-even; clockwise from it is profit, anticlockwise is loss." },
  ],
  caption: "Selling price Rs 50, variable cost Rs 30, so each unit contributes Rs 20 towards the fixed cost of Rs 40,000. Break-even = 40,000 ÷ 20 = 2,000 units (sales Rs 1,00,000; P/V ratio 40%). Below 2,000 units the cost tower is taller and the needle shows a loss; above it, every unit adds Rs 20 of profit.",
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Break-even bench: arrow keys change units sold" aria-valuemin="${Q_MIN}" aria-valuemax="${Q_MAX}" aria-valuenow="2000">${svg}</div>`,
});

mkdirSync(OUT, { recursive: true });
const name = theme === "light" ? "breakeven-light.html" : "breakeven.html";
writeFileSync(join(OUT, name), k.pageHtml({ title: "Break-even explainer", theme, body, script: kitScript() + live }));
console.log("wrote", join(OUT, name));
