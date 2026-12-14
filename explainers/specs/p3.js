// Taxation: chapter explainers. Facts follow the chapter's lesson pack.
import { rs } from "../engine.js";
export default {
  p3c2: {
    type: "gauges", fig: "Fig 2", title: "Residential status: two tests",
    hint: "Hover to change the days in India",
    x: { min: 0, max: 365, step: 1, start: 120, tick: 10, major: 5, mark: 182, markText: "182" },
    model: (d) => ({ days: d, four: 4 * d, seven: 7 * d }),
    columns: [
      { key: "days", max: 365, limits: [60, 182], pass: (m) => m.days >= 182 },
      { key: "four", max: 1460, limits: [365], pass: (m) => m.days >= 60 && m.four >= 365 },
      { key: "seven", max: 2555, limits: [730] },
    ],
    rule: (m) => m.days >= 182 || (m.days >= 60 && m.four >= 365),
    readout: (d, m, ok) => `${d} days a year · ${!ok ? "non-resident" : m.seven <= 729 ? "resident, RNOR" : "resident, ROR"}`,
    tour: [120, 50, 96, 200],
    keys: [
      { mark: "raised", label: "Column 1: days in India this tax year, collars at 60 and 182. Its lamp lights at 182." },
      { mark: "raised", label: "Column 2: days in the 4 preceding years, collar at 365. Its lamp lights when this year also reaches 60." },
      { mark: "raised", label: "Column 3: days in the 7 preceding years. At 729 or less a resident is RNOR; from 730, ROR." },
      { mark: "lit", label: "Big lamp: resident, because either test passed." },
    ],
    caption: "Someone spends the same number of days in India every year. Resident if in India 182 days or more this tax year, or 60 days or more this year and 365 days or more in the 4 preceding years, so a regular visitor turns resident at 92 days a year (4 x 92 = 368). With 729 days or less in the 7 preceding years (up to 104 days a year here) a resident is RNOR. For an Indian citizen leaving for employment only the 182-day test applies; a citizen or PIO on a visit uses 182 days in place of 60 (120 if income other than from foreign sources exceeds Rs 15 lakh).",
  },
  p3c3: {
    type: "timeline", fig: "Fig 3", title: "HRA: the least of three",
    hint: "Hover to change the rent paid",
    unit: "Rs",
    stops: {
      span: [0, 600000], tick: 20000, major: 5,
      x: { min: 60000, max: 560000, step: 1000, start: 420000 },
      model: (rent) => [
        { label: "HRA received", value: 360000 },
        { label: "Rent paid minus 10% of salary", value: Math.max(0, rent - 84000) },
        { label: "50% of salary (specified city)", value: 420000 },
      ],
      readout: (rent, list) => { const low = list.reduce((a, b) => (b.value < a.value ? b : a)); return `Rent ${rs(rent)} · exempt ${rs(low.value)} (stop ${low.i + 1})`; },
      tour: [420000, 540000, 200000],
    },
    keys: [
      { mark: "raised", label: "Stop 1: HRA received, Rs 3,60,000. Stop 3: 50% of salary, Rs 4,20,000." },
      { mark: "raised", label: "Stop 2: rent paid minus 10% of salary; it moves with the rent." },
      { mark: "lit", label: "Carriage: pushed by the spring, it halts at the nearest stop, which is the exempt amount." },
    ],
    caption: "Optional regime only. Salary for HRA (basic + DA) is Rs 8,40,000 in Hyderabad, one of the 8 specified cities. At rent of Rs 4,20,000 a year the least of the three is Rs 3,36,000, so Rs 24,000 of the HRA is taxable. Under the default regime HRA is fully taxable.",
  },
};
