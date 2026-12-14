// Financial Reporting: chapter explainers. Facts follow the chapter's lesson pack.
import { rs, num } from "../engine.js";
export default {
  p1c10: {
    type: "balance", fig: "Fig 10", title: "Goodwill balances the scale",
    hint: "Hover to change the cost of investment",
    left: [{ key: "cost", label: "cost of investment" }],
    right: [{ key: "cap", label: "80% of share capital" }, { key: "pre", label: "80% of capital profits" }],
    x: { min: 300000, max: 500000, step: 5000, start: 460000, tick: 10000, major: 5, mark: 460000, markText: "4.6L" },
    model: (c) => ({ cost: c, cap: 240000, pre: 160000 }),
    tiltAt: 100000,
    excess: "goodwill when the cost is heavier, capital reserve when the share of net assets is",
    readout: (c, m, diff) => `Cost ${rs(c)} · ${diff < -1 ? "goodwill " + rs(-diff) : diff > 1 ? "capital reserve " + rs(diff) : "no goodwill"}`,
    tour: [460000, 360000, 400000, 490000],
    caption: "Hari Ltd bought 80% of Shiv Ltd on 1 October 2025. Against the cost of investment stands Hari's share of Shiv's net assets on that date: 80% of share capital Rs 3,00,000 = Rs 2,40,000 and 80% of capital profits Rs 2,00,000 = Rs 1,60,000. At a cost of Rs 4,60,000 the excess Rs 60,000 is goodwill; pay less than Rs 4,00,000 and the shortfall is a capital reserve.",
  },
};
