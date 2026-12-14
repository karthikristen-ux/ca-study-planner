// Financial Management and Strategic Management: chapter explainers. Facts follow the chapter's lesson pack.
import { rs, num } from "../engine.js";
export default {
  p6c4: {
    type: "balance", mode: "lever", fig: "Fig 4", title: "WACC is a balance point",
    hint: "Hover to change the share price",
    ruler: { min: 6, max: 18, tick: 0.5, major: 4, unit: "%" },
    x: { min: 10, max: 30, step: 0.5, start: 24, tick: 1, major: 5, mark: 24, markText: "Rs 24" },
    weights: (p) => [
      { label: "Equity with retained earnings", at: 15, mass: 500000 * p },
      { label: "Preference", at: 10.5, mass: 1100000 },
      { label: "Debentures", at: 9, mass: 2100000 },
    ],
    readout: (p, avg) => `Share price Rs ${num(p, 1)} · WACC ${num(avg, 2)}%`,
    tour: [24, 12, 24, 30],
    caption: "Halden Ltd: equity including retained earnings costs 15%, preference 10.5% and debentures 9% after 25% tax. With market value weights each source weighs what it is worth: 5,00,000 shares at the share price, preference Rs 11,00,000 and debentures Rs 21,00,000. At Rs 24 a share the fulcrum rests at 13.85%; book value weights give 13.35%. As the share price rises the dearest source weighs more, so WACC moves toward 15%.",
  },
};
