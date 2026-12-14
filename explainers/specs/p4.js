// Cost and Management Accounting: chapter explainers. Facts follow the chapter's lesson pack.
import { rs, num } from "../engine.js";
export default {
  p4c10: {
    type: "tanks", fig: "Fig 10", title: "Units through two processes",
    hint: "Tap for the next step",
    tanks: [
      { key: "I", label: "Process I" }, { key: "II", label: "Process II" },
      { key: "NL", label: "Normal loss", row: 1, r: 0.5 }, { key: "AL", label: "Abnormal loss", row: 1, r: 0.45 }, { key: "FS", label: "Finished stock", row: 1 },
    ],
    pipes: [["I", "NL"], ["I", "AL"], ["I", "II"], ["II", "NL"], ["II", "FS"]],
    steps: [
      { label: "Input", start: { I: 0 }, levels: { I: 10000 }, flow: [], note: "10,000 units enter Process I at Rs 20; with labour Rs 64,000 and overhead Rs 46,000 the process costs Rs 3,10,000." },
      { label: "Normal loss", levels: { I: 9000, NL: 1000 }, flow: [["I", "NL"]], note: "Normal loss is 10% of input: 1,000 units, sold as scrap at Rs 4 (Rs 4,000). Cost per unit = (3,10,000 - 4,000) / 9,000 = Rs 34." },
      { label: "Abnormal loss", levels: { I: 8800, NL: 1000, AL: 200 }, flow: [["I", "AL"]], note: "Only 8,800 come out against 9,000 expected: 200 units of abnormal loss, valued like good units at Rs 34 = Rs 6,800." },
      { label: "Transfer", levels: { I: 0, II: 8800, NL: 1000, AL: 200 }, flow: [["I", "II"]], note: "8,800 units move to Process II at Rs 34 = Rs 2,99,200." },
      { label: "Normal loss II", levels: { II: 8360, NL: 1440, AL: 200 }, flow: [["II", "NL"]], note: "Normal loss is 5% of input: 440 units at Rs 10 scrap. Cost per unit = (3,55,520 - 4,400) / 8,360 = Rs 42." },
      { label: "Abnormal gain", levels: { II: 8500, NL: 1300, AL: 200 }, flow: [["NL", "II"]], note: "Output is 8,500, not the 8,360 expected: 140 units that were expected to be lost came out good. Abnormal gain 140 x Rs 42 = Rs 5,880." },
      { label: "Finished stock", levels: { II: 0, NL: 1300, AL: 200, FS: 8500 }, flow: [["II", "FS"]], note: "8,500 units reach finished stock at Rs 42 = Rs 3,57,000." },
    ],
    keys: [
      { mark: "raised", label: "Tanks: 1 Process I, 2 Process II, 3 Normal loss, 4 Abnormal loss, 5 Finished stock. The slim loss tanks show volume, so small losses still read." },
      { mark: "lit", label: "Lit pipe: the units that move in this step." },
    ],
    caption: "Ganga Chemicals. Normal loss carries no cost, only its scrap value; abnormal loss and abnormal gain are valued at the same rate as good units, Rs 34 in Process I and Rs 42 in Process II. The rate is (total cost - scrap value of normal loss) / expected output.",
  },
  p4c11: {
    type: "tanks", fig: "Fig 11", title: "Splitting a joint cost",
    hint: "Tap for the next method",
    tanks: [{ key: "J", label: "Joint cost" }, { key: "P", label: "P", row: 1 }, { key: "Q", label: "Q", row: 1 }, { key: "R", label: "R", row: 1 }],
    pipes: [["J", "P"], ["J", "Q"], ["J", "R"]],
    steps: [
      { label: "Physical units", start: { J: 480000 }, levels: { J: 0, P: 240000, Q: 160000, R: 80000 }, flow: [["J", "P"], ["J", "Q"], ["J", "R"]], note: "By physical units, 6,000 : 4,000 : 2,000 kg at Rs 40 a kg: P Rs 2,40,000, Q Rs 1,60,000, R Rs 80,000." },
      { label: "Sales value at split-off", start: { J: 480000 }, levels: { J: 0, P: 192000, Q: 128000, R: 160000 }, flow: [["J", "P"], ["J", "Q"], ["J", "R"]], note: "By sales value at split-off, 2,40,000 : 1,60,000 : 2,00,000 (6 : 4 : 5): P Rs 1,92,000, Q Rs 1,28,000, R Rs 1,60,000." },
      { label: "Net realisable value", start: { J: 480000 }, levels: { J: 0, P: 200000, Q: 160000, R: 120000 }, flow: [["J", "P"], ["J", "Q"], ["J", "R"]], note: "By NRV, final sales less further costs, 3,00,000 : 2,40,000 : 1,80,000 (5 : 4 : 3): P Rs 2,00,000, Q Rs 1,60,000, R Rs 1,20,000." },
      { label: "Process further?", levels: { J: 0, P: 200000, Q: 160000, R: 120000 }, flow: [], note: "The joint cost is sunk, so it does not decide further processing. P gains Rs 60,000 and Q Rs 80,000 from further processing; R would lose Rs 20,000, so sell R at split-off." },
    ],
    caption: "A joint process costs Rs 4,80,000 and yields P 6,000 kg, Q 4,000 kg and R 2,000 kg. Each method pours the same Rs 4,80,000 into the three products in a different ratio, so a product's profit depends on the method chosen.",
  },
  p4c6: {
    type: "cascade", fig: "Fig 6", title: "The cost sheet, stage by stage",
    hint: "Tap for the next stage",
    stations: [
      { label: "Prime cost", parts: [{ label: "materials consumed", v: 800000 }, { label: "direct wages", v: 400000 }, { label: "direct expenses", v: 50000 }] },
      { label: "Gross works cost", parts: [{ label: "works overheads", v: 300000 }] },
      { label: "Works cost", parts: [{ label: "opening WIP", v: 70000 }, { label: "closing WIP", v: -120000 }] },
      { label: "Cost of production", parts: [{ label: "quality control", v: 30000 }, { label: "process R&D", v: 20000 }, { label: "production admin", v: 50000 }, { label: "primary packing", v: 25000 }, { label: "scrap sold", v: -25000 }] },
      { label: "Cost of goods sold", parts: [{ label: "opening finished stock", v: 150000 }, { label: "closing finished stock", v: -320000 }] },
      { label: "Cost of sales", parts: [{ label: "administration", v: 110000 }, { label: "selling", v: 90000 }, { label: "distribution", v: 60000 }] },
      { label: "Sales", parts: [{ label: "profit", v: 200000 }] },
    ],
    summary: "Prime cost Rs 12,50,000, works cost Rs 15,00,000, cost of production Rs 16,00,000 (Rs 80 a unit), cost of sales Rs 16,90,000, sales Rs 18,90,000: profit Rs 2,00,000.",
    caption: "Nirmal Fabricators made 20,000 units and sold 18,000 at Rs 105. Each pedestal carries the last total forward as one block, drops its own items on top and lifts deductions (closing stock, scrap) onto its tray, so every stack is as tall as its total. Interest, income tax, the donation, the abnormal fire loss and cash discount stay out of the cost sheet.",
  },
  p4c3: {
    type: "bench", fig: "Fig 3", title: "Halsey vs Rowan",
    hint: "Hover to change the time taken",
    x: { min: 2, max: 10, step: 0.1, start: 5, tick: 0.5, major: 2, mark: 5, markText: "50%" },
    model: (tt) => {
      const TA = 10, R = 50, saved = TA - tt;
      const halsey = tt * R + 0.5 * saved * R, rowan = tt * R + (saved / TA) * tt * R;
      return { halsey, rowan, saved, diff: rowan - halsey };
    },
    towers: [{ key: "halsey", coin: 25 }, { key: "rowan", coin: 25 }],
    spike: { key: "saved", per: 0.5, max: 16 },
    dial: { key: "diff", mode: "signed", range: 125, text: "Rs" },
    readout: (tt, m) => `${num(tt, 1)} h · Halsey ${rs(m.halsey)} · Rowan ${rs(m.rowan)}`,
    tour: [5, 3, 5, 8],
    keys: [
      { mark: "raised", label: "Spike: one slip for every half hour saved against the 10 hours allowed." },
      { mark: "raised", label: "Left coins: Halsey earnings; right coins: Rowan earnings. Each coin is Rs 25." },
      { mark: "lit", label: "Needle: Rowan minus Halsey. Clockwise from the raised mark, Rowan pays more." },
    ],
    caption: "Time allowed 10 hours, rate Rs 50 an hour. Halsey adds 50% of the time saved x rate; Rowan adds (time saved / time allowed) x time taken x rate. At 5 hours (50% saved) both pay Rs 375. Save less than half and Rowan pays more; save more and Halsey does, because Rowan's bonus can never reach the time wage.",
  },
};
