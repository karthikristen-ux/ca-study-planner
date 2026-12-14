// Taxation: chapter explainers. Facts follow the chapter's lesson pack.
// Figure labels follow the ICAI books: Income-tax "Fig 3.1" for Chapter 3, Unit 1; GST "GST Fig n".
import { rs, num } from "../engine.js";
// Default regime slabs, section 202(1)
const SLABS = [[400000, 0], [800000, 0.05], [1200000, 0.1], [1600000, 0.15], [2000000, 0.2], [2400000, 0.25], [Infinity, 0.3]];
const slabTax = (x) => { let t = 0, lo = 0; for (const [hi, r] of SLABS) { if (x > lo) t += (Math.min(x, hi) - lo) * r; lo = hi; } return Math.round(t); };
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = (d, y) => `${d.getDate()} ${MON[d.getMonth()]}` + (y ? ` ${d.getFullYear()}` : "");
// Advance tax, tax year 2026-27, counted in days from 1 April 2026 (15 June is day 75, 15 March day 348)
const dayDate = (n) => fmt(new Date(2026, 3, 1 + Math.round(n)));
const AT_DUE = [[75, 15], [167, 45], [258, 75], [348, 100]];
const AT_PAID = [[75, 30000], [167, 130000], [258, 200000], [348, 250000]];
const lastAt = (list, t) => list.filter(([d]) => t >= d).map(([, v]) => v).pop() || 0;
// Returns for tax year 2026-27, counted in months from 31 March 2027 (31 July 2027 is month 4)
const monthDate = (t) => { const m = Math.floor(t), d = new Date(2027, 3 + m, 0); d.setDate(d.getDate() + Math.round((t - m) * 30)); return fmt(d, true); };
const RET = [
  { from: 0, to: 4, label: "on time" },
  { from: 4, to: 9, label: "belated: interest and a fee" },
  { from: 9, to: 12, label: "only a revision, with a fee" },
  { from: 12, to: 24, label: "updated return, 25% extra tax" },
  { from: 24, to: 36, label: "updated return, 50% extra tax" },
  { from: 36, to: 48, label: "updated return, 60% extra tax" },
  { from: 48, to: 60, label: "updated return, 70% extra tax" },
];
const retZone = (t) => RET.find((z) => t <= z.to) || RET[RET.length - 1];
// Arjun Mehta's tax in the optional regime for a monthly rent: only the HRA exemption moves
const optTax = (rentM) => { const ex = Math.max(0, Math.min(600000, 12 * rentM - 204000)), slab = 2504500 - ex - 325000;
  return Math.round(((112500 + 0.3 * Math.max(0, slab - 1000000) + 25000) * 1.04) / 10) * 10; };
// GST helpers
const zoneOf = (zones, t) => zones.find((z, i) => t >= z.from && (t < z.to || i === zones.length - 1)) || zones[0];
// A date n days after y-m-d, as "15 Sep" (or "15 Sep 2026" with the year).
const dateOf = (y, m, d, n, withYear = false) => {
  const t = new Date(Date.UTC(y, m - 1, d + Math.round(n)));
  return `${t.getUTCDate()} ${MON[t.getUTCMonth()]}${withYear ? " " + t.getUTCFullYear() : ""}`;
};
// The 15th of the month n months after January 2030, as "15 Mar 2033".
const midMonth = (n) => `15 ${MON[n % 12]} ${2030 + Math.floor(n / 12)}`;
// Zones run to the half step, so a whole day (or month) lands in the right zone.
const CN = [
  { from: 0, to: 350.5, label: "in time: output tax falls Rs 9,000" },
  { from: 350.5, to: 412, label: "too late: no cut in output tax" },
];
const KEEP = [
  { from: 0, to: 23.5, label: "72-month rule: keep till 31 Dec 2032" },
  { from: 23.5, to: 47, label: "keep till a year after the appeal ends" },
];
const LATE = [
  { from: 0, to: 0.5, label: "filed on the due date" },
  { from: 0.5, to: 200.5, label: "late fee Rs 50 a day" },
  { from: 200.5, to: 230, label: "late fee capped at Rs 10,000" },
];
export default {
  p3c1: {
    type: "bench", fig: "Fig 1", title: "The rebate and marginal relief",
    hint: "Hover to change the total income",
    x: { min: 800000, max: 1400000, step: 10000, start: 1180000, tick: 20000, major: 5, mark: 1200000, markText: "12L" },
    model: (x) => { const tax = slabTax(x), pay = x <= 1200000 ? Math.max(0, tax - 60000) : Math.min(tax, x - 1200000); return { tax, pay, relief: tax - pay, liab: Math.round(pay * 1.04) }; },
    towers: [{ key: "tax", coin: 6000 }, { key: "pay", coin: 6000 }],
    spike: { key: "relief", per: 5000, max: 12 },
    dial: { key: "liab", mode: "gauge", range: 100000, text: "Rs" },
    readout: (x, m) => `${rs(x)} · tax ${rs(m.tax)} · payable ${m.liab ? rs(m.liab) : "nil"}`,
    tour: [1180000, 1240000, 1300000, 1000000],
    keys: [
      { mark: "raised", label: "Tower 1: tax at the default regime slabs; each coin is Rs 6,000." },
      { mark: "raised", label: "Tower 2: tax left after the section 156 rebate or marginal relief. Spike: the relief, one slip per Rs 5,000." },
      { mark: "lit", label: "Dial: the tax liability, with 4% cess." },
    ],
    caption: "Mr. Tarun, a resident in the default regime, tax year 2026-27. Up to Rs 12 lakh the section 156 rebate (up to Rs 60,000) cancels the tax, so on Rs 11,80,000 he pays nil. Just above, marginal relief caps the tax at the income above Rs 12 lakh: on Rs 12,40,000 the slab tax of Rs 66,000 falls to Rs 40,000, plus 4% cess = Rs 41,600. The relief runs out near Rs 12.71 lakh, where the slab tax equals the excess.",
  },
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
    type: "timeline", fig: "Fig 3.1", title: "HRA: the least of three",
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
  p3c4: {
    type: "cascade", fig: "Fig 3.2", title: "Income from a let-out house",
    hint: "Tap for the next stage",
    stations: [
      { label: "Rent receivable", parts: [{ label: "rent for the 10 months let", v: 480000 }] },
      { label: "Gross annual value", parts: [{ label: "unrealised rent (Rule 21)", v: -48000 }] },
      { label: "Net annual value", parts: [{ label: "municipal tax paid", v: -48000 }] },
      { label: "After 30%", parts: [{ label: "30% of NAV, section 22(1)(a)", v: -115200 }] },
      { label: "House property income", parts: [{ label: "interest on the loan", v: -120000 }] },
    ],
    summary: "Rent Rs 4,80,000 less Rs 48,000 unrealised = GAV Rs 4,32,000; less tax Rs 48,000, 30% Rs 1,15,200 and interest Rs 1,20,000 = Rs 1,48,800.",
    caption: "Mr. Arvind's house is let at Rs 48,000 a month but stood vacant for 2 months. Expected rent is the higher of municipal value Rs 4,80,000 and fair rent Rs 5,40,000, capped at standard rent: Rs 5,10,000. A full year's rent (Rs 5,76,000) would have exceeded it, so the shortfall is owing to vacancy and the actual rent, Rs 4,32,000, is the GAV. In the default regime a loss under this head could not be set off against other heads.",
  },
  p3c5: {
    type: "tanks", fig: "Fig 3.3", title: "Depreciation works on the block",
    hint: "Tap for the next step",
    tanks: [
      { key: "open", label: "Opening WDV" }, { key: "add", label: "Additions" },
      { key: "block", label: "P&M block, 15%", row: 1 }, { key: "sale", label: "Sale moneys", row: 1 }, { key: "dep", label: "Depreciation", row: 1 },
    ],
    pipes: [["open", "block"], ["add", "block"], ["block", "sale"], ["block", "dep"]],
    steps: [
      { label: "Opening", start: { open: 1200000, add: 1200000 }, levels: {}, flow: [], note: "Rekha Joshi's plant and machinery block at 15%: opening WDV Rs 12,00,000, and machines A, B and C added at a cost of Rs 12,00,000." },
      { label: "Into one block", levels: { open: 0, add: 0, block: 2400000 }, flow: [["open", "block"], ["add", "block"]], note: "Additions join the block: depreciation is worked on the block as a whole, not machine by machine." },
      { label: "Sale moneys out", levels: { block: 2100000, sale: 300000 }, flow: [["block", "sale"]], note: "The old machine's sale price, Rs 3,00,000, comes out of the block; the block continues, so no gain or loss arises. WDV Rs 21,00,000." },
      { label: "Normal depreciation", levels: { block: 1815000, dep: 285000 }, flow: [["block", "dep"]], note: "15% on Rs 17,00,000 = Rs 2,55,000, plus half rate on machine B's Rs 4,00,000 (used 121 days, under 180) = Rs 30,000." },
      { label: "Additional depreciation", levels: { block: 1605000, dep: 495000 }, flow: [["block", "dep"]], note: "Optional regime only: 20% on new machine A Rs 1,20,000, 10% on B Rs 40,000, and last year's balance 10% Rs 50,000. Closing WDV Rs 16,05,000." },
    ],
    keys: [
      { mark: "raised", label: "Top row: the opening WDV and the cost of the machines added this year." },
      { mark: "raised", label: "Bottom row: the block, and what leaves it, sale moneys and depreciation. Levels are true to scale." },
      { mark: "lit", label: "Lit pipe: the flow at this step." },
    ],
    caption: "WDV of a block = opening WDV + actual cost of additions - moneys payable on assets sold, never below nil; an asset used under 180 days in the year gets half the rate. Machine C was second-hand, so it gets no additional depreciation. Total depreciation on plant and machinery is Rs 4,95,000, leaving Rs 16,05,000 on 1.4.2027; in the default regime the Rs 2,10,000 of additional depreciation would not be allowed.",
  },
  p3c6: {
    type: "cascade", fig: "Fig 3.4", title: "A long-term gain, then exemptions",
    hint: "Tap for the next stage",
    stations: [
      { label: "Full value", parts: [{ label: "sale price (SDV within 110%)", v: 15000000 }] },
      { label: "Net consideration", parts: [{ label: "brokerage 1%", v: -150000 }] },
      { label: "Long-term gain", parts: [{ label: "cost of acquisition", v: -6000000 }, { label: "cost of improvement", v: -600000 }] },
      { label: "After section 82", parts: [{ label: "new house bought", v: -5500000 }] },
      { label: "Taxable LTCG", parts: [{ label: "bonds, section 85", v: -2000000 }] },
    ],
    summary: "Rs 1,50,00,000 less brokerage Rs 1,50,000 and cost Rs 66,00,000 = LTCG Rs 82,50,000; Rs 75,00,000 exempt leaves Rs 7,50,000, taxed at 12.5% = Rs 93,750.",
    caption: "Ms. Nandini Rao sells a house held since June 2018, more than 24 months, so the gain is long-term. Its stamp duty value of Rs 1,60,00,000 is within 110% of the price, so the price stands as full value (section 78). Section 82 exempts the Rs 55,00,000 put into a new house within 2 years, and section 85 the Rs 20,00,000 put into bonds within 6 months (limit Rs 50 lakh); the rest is taxed at 12.5% under section 197.",
  },
  p3c7: {
    type: "sorter", fig: "Fig 3.5", title: "Which gifts are taxable?",
    hint: "Tap for the next gift",
    bins: [
      { key: "A", label: "Taxable: the whole amount", short: "Whole" },
      { key: "B", label: "Taxable: only the difference", short: "Difference" },
      { key: "C", label: "Not taxable", short: "Not taxed" },
    ],
    cases: [
      { text: "Rs 40,000 in cash from a friend on her birthday.", to: "A", why: "Money from non-relatives totals Rs 1,65,000, over Rs 50,000, so all is taxed; a birthday is not exempt." },
      { text: "Rs 1,00,000 from her father's friend.", to: "A", why: "Not a relative: it joins the other cash gifts, whose total crosses Rs 50,000." },
      { text: "Rs 2,00,000 from her brother's wife.", to: "C", why: "The spouse of a brother is a relative, so the gift is exempt whatever its size." },
      { text: "A plot bought from a stranger for Rs 20,00,000; stamp duty value Rs 23,00,000.", to: "B", why: "The Rs 3,00,000 gap beats the higher of Rs 50,000 and 10% (Rs 2,00,000), so the gap is taxed." },
      { text: "A painting worth Rs 60,000 from a friend.", to: "A", why: "A painting is property, and its value exceeds Rs 50,000: Rs 60,000 is taxed." },
      { text: "A car worth Rs 5,00,000 from a friend.", to: "C", why: "A car is not property for this rule, so nothing is taxed." },
    ],
    caption: "Ms. Tara, tax year 2026-27, section 92(2)(m). Money from non-relatives is taxed in full once the year's total exceeds Rs 50,000; land bought below stamp duty value is taxed on the gap when it exceeds the higher of Rs 50,000 and 10% of the price; property such as a painting received free is taxed when worth more than Rs 50,000. Her taxable gifts total Rs 5,25,000.",
  },
  p3c8: {
    type: "sorter", fig: "Fig 4", title: "Whose income is it?",
    hint: "Tap for the next income",
    bins: [
      { key: "A", label: "Clubbed with another person", short: "Clubbed" },
      { key: "B", label: "Taxed in the earner's own hands", short: "Own hands" },
    ],
    cases: [
      { text: "Kavya's salary of Rs 55,000 a month; husband Arjun holds 26% of the company; no technical qualification.", to: "A", why: "Arjun has a substantial interest (20% or more) and her pay is not for qualifications: Rs 5,85,000 clubbed." },
      { text: "Kavya's boutique profit of Rs 2,80,000; Arjun's gift is Rs 6 lakh of its Rs 10 lakh capital on 1 April.", to: "A", why: "Clubbed pro rata to gifted capital on the year's first day: Rs 1,68,000; Rs 1,12,000 stays hers." },
      { text: "Kabir, 11, wins Rs 60,000 in a state-level chess tournament.", to: "B", why: "A minor's income from his own skill and talent is not clubbed." },
      { text: "Diya, 9, who has a disability specified in section 154, earns Rs 5,200 of interest.", to: "B", why: "A minor child with a section 154 disability is assessed on her own income." },
      { text: "Ananya, 13, earns Rs 7,400 interest on an FD gifted by her grandfather.", to: "A", why: "Clubbed with Mr. Rao, the parent with the higher income; Rs 1,500 a child is exempt only if he opts out." },
      { text: "Ritu earns Rs 2,100 on interest she reinvested from debentures her mother-in-law gave her.", to: "B", why: "Income on clubbed income is not clubbed; the Rs 36,000 interest itself goes to Mrs. Saxena." },
      { text: "Rs 2,40,000 from a flat Mr. Iyer converted into HUF property; no partition yet.", to: "A", why: "Section 99(3): the whole income is clubbed with Mr. Iyer and left out of the HUF's income." },
    ],
    caption: "Clubbing taxes income in the hands of the person who really provided its source. Arjun's total income becomes Rs 28,53,000: his own Rs 21,00,000, plus Kavya's salary Rs 5,85,000 and Rs 1,68,000 of her boutique profit. The Raos' children's income adds Rs 5,900 to Mr. Rao's if he opts out of the default regime, or Rs 8,500 under it.",
  },
  p3c9: {
    type: "tanks", fig: "Fig 5", title: "Setting off brought forward losses",
    hint: "Tap for the next step",
    tanks: [
      { key: "bus", label: "Business A" }, { key: "spec", label: "Speculation" }, { key: "int", label: "Interest" },
      { key: "bfl", label: "Business loss b/f", row: 1 }, { key: "ud", label: "Depreciation b/f", row: 1 }, { key: "spl", label: "Speculation loss", row: 1 },
    ],
    pipes: [["bfl", "bus"], ["ud", "bus"], ["ud", "int"], ["spl", "spec"]],
    steps: [
      { label: "Before set-off", start: { bus: 200000, spec: 25000, int: 50000, bfl: 150000, ud: 120000, spl: 40000 }, levels: {}, flow: [], note: "Mr. Kiran, tax year 2026-27. His 2017-18 business loss (8 years) and 2020-21 race-horse loss (4 years) have lapsed, so they are not here." },
      { label: "Business loss first", levels: { bus: 50000, bfl: 0 }, flow: [["bfl", "bus"]], note: "The 2021-22 business loss has a time limit, so it goes before unabsorbed depreciation: Rs 1,50,000 against Business A's Rs 2,00,000." },
      { label: "Then depreciation", levels: { bus: 0, int: 0, ud: 20000 }, flow: [["ud", "bus"], ["ud", "int"]], note: "Unabsorbed depreciation takes the last Rs 50,000 of business income and Rs 50,000 of interest, never salary. Rs 20,000 carries forward, with no time limit." },
      { label: "Speculation", levels: { spec: 0, spl: 15000 }, flow: [["spl", "spec"]], note: "Speculation profit absorbs the speculation loss, which expires in 2027-28, rather than depreciation that never lapses. Rs 15,000 carries forward." },
    ],
    keys: [
      { mark: "raised", label: "Top row: this year's incomes that the losses can absorb." },
      { mark: "raised", label: "Bottom row: brought forward losses and unabsorbed depreciation." },
      { mark: "lit", label: "Lit pipe: a loss being set off; both levels fall by the same amount." },
    ],
    caption: "Losses are set off in the order that keeps the more valuable ones: a loss with a time limit goes before unabsorbed depreciation, which never lapses. Mr. Kiran's gross total income is his salary of Rs 4,00,000 plus race-horse income of Rs 15,000 = Rs 4,15,000. He carries forward a speculation loss of Rs 15,000 (to 2027-28) and unabsorbed depreciation of Rs 20,000.",
  },
  p3c10: {
    type: "sorter", fig: "Fig 6", title: "Which regime allows the deduction?",
    hint: "Tap for the next item",
    bins: [
      { key: "A", label: "Allowed in both regimes", short: "Both" },
      { key: "B", label: "Optional regime only", short: "Optional" },
      { key: "C", label: "Not allowed at all", short: "Nil" },
    ],
    cases: [
      { text: "Mr. Venkat's employer puts Rs 1,20,000 into his NPS account (section 124(1)).", to: "A", why: "Both: up to 14% of salary in the default regime (Rs 1,20,000), 10% in the optional (Rs 1,00,000)." },
      { text: "PPF Rs 90,000, LIC premium, tuition fees and housing loan principal (section 123).", to: "B", why: "Only after opting out, and capped at Rs 1,50,000 in all; his Rs 2,10,000 is cut to the cap." },
      { text: "Savings account interest of Rs 14,000 (section 153).", to: "B", why: "Optional regime only: up to Rs 10,000, or Rs 50,000 for a resident senior citizen." },
      { text: "Rs 5,000 donated in cash to an approved trust.", to: "C", why: "A cash donation above Rs 2,000 gets no deduction under section 133." },
      { text: "Interest of Rs 75,000 on a bank loan for his daughter's MBA (section 129).", to: "B", why: "Allowed, all Rs 75,000, but only in the optional regime." },
      { text: "Sigma Components' 30% deduction for the cost of new employees (section 146).", to: "A", why: "Available whatever the regime: 30% of Group A's Rs 44,00,000 = Rs 13,20,000." },
      { text: "Mrs. Saroja, who gets no HRA, pays rent of Rs 15,000 a month (section 134).", to: "B", why: "Least of Rs 5,000 a month, 25% of income, and rent less 10% of income: Rs 60,000, optional only." },
    ],
    caption: "Under the default regime only three deductions survive: the employer's NPS contribution under section 124(1)/(2), section 125(2) and section 146; everything else needs the option under section 202(4). Mr. Venkat's gross total income of Rs 16,24,000 falls to Rs 10,96,000 if he opts out (deductions of Rs 4,53,000 plus Rs 75,000 for donations), but only to Rs 15,04,000 in the default regime.",
  },
  p3c11: {
    type: "timeline", fig: "Fig 7", title: "The advance tax calendar",
    hint: "Hover to move through the year",
    span: [0, 364], step: 1, tick: 10, major: 3, unit: "days", start: 120,
    marks: [{ at: 75, label: "15 Jun" }, { at: 167, label: "15 Sep" }, { at: 258, label: "15 Dec" }, { at: 348, label: "15 Mar" }],
    zones: [
      { from: 0, to: 75, label: "nothing due yet" }, { from: 75, to: 167, label: "15% due" }, { from: 167, to: 258, label: "45% due" },
      { from: 258, to: 348, label: "75% due" }, { from: 348, to: 364, label: "100% due" },
    ],
    readout: (t) => { const p = lastAt(AT_DUE, t); return p ? `${dayDate(t)} · ${p}% due, ${rs(3000 * p)} · paid ${rs(lastAt(AT_PAID, t))}` : `${dayDate(t)} · first instalment due 15 June`; },
    tour: [120, 200, 300, 355],
    meter: { value: (t) => lastAt(AT_PAID, t), coin: 20000, max: 16 },
    keys: [
      { mark: "raised", label: "Flags 1 to 4: the instalment dates, 15 June, 15 September, 15 December and 15 March." },
      { mark: "raised", label: "Steps: 15%, 45%, 75% and 100% of the tax due by each date. Meter: what Mr. Harish had paid, one coin per Rs 20,000." },
      { mark: "lit", label: "Cursor: the date in tax year 2026-27." },
    ],
    caption: "Mr. Harish's tax on returned income for tax year 2026-27 is Rs 3,00,000. Section 425 charges 3% on the shortfalls at 15 June, 15 September and 15 December and 1% at 15 March, but nothing for June if 12% was paid or for September if 36% was: his Rs 1,30,000 by September is safe, so interest is Rs 450 + Rs 750 + Rs 500 = Rs 1,700. He paid Rs 2,50,000, below 90% of the assessed tax, so section 424 adds 1% a month on Rs 50,000 from April to August 2027, Rs 2,500: Rs 4,200 in all.",
  },
  p3c12: {
    type: "timeline", fig: "Fig 8", title: "How late can a return be?",
    hint: "Hover to move the filing date",
    span: [0, 60], step: 1 / 30, tick: 1, major: 6, unit: "months", start: 3,
    marks: [{ at: 4, label: "31 Jul 2027" }, { at: 12, label: "31 Mar 2028" }, { at: 24, label: "31 Mar 2029" }, { at: 36, label: "31 Mar 2030" }, { at: 48, label: "31 Mar 2031" }],
    zones: RET,
    readout: (t) => `${monthDate(t)} · ${retZone(t).label}`,
    tour: [3, 8.34, 10.5, 30.34, 50],
    meter: { value: (t) => [0, 0, 0, 25, 50, 60, 70][RET.indexOf(retZone(t))], coin: 5, max: 14 },
    keys: [
      { mark: "raised", label: "Flags: the due date, the revision limit, then the yearly bands for an updated return, which ends on 31 March 2032. The steps rise at each limit, the belated one included." },
      { mark: "raised", label: "Meter: the additional tax on an updated return, one coin per 5% of tax plus interest." },
      { mark: "lit", label: "Cursor: the filing date, counted in months after tax year 2026-27 ends." },
    ],
    caption: "A salaried person's return for tax year 2026-27 is due on 31 July 2027; a belated return is allowed until 31 December 2027, with interest under section 423 and a section 428 fee of Rs 5,000 (Rs 1,000 if income is up to Rs 5 lakh). Mr. Kiran files on 10 December 2027: interest Rs 1,200 and fee Rs 5,000, and he can still revise until 31 March 2028, with the same fee after 9 months. After that only an updated return is possible, up to 31 March 2032: Ms. Riya's on 10 October 2029 adds 50% of tax plus interest, Rs 60,800.",
  },
  p3c13: {
    type: "balance", fig: "Fig 9", title: "Default or optional regime?",
    hint: "Hover to change the rent paid",
    left: [{ key: "dflt", label: "default regime tax" }],
    right: [{ key: "opt", label: "optional regime tax" }],
    x: { min: 0, max: 70000, step: 500, start: 60000, tick: 2500, major: 4, mark: 60000, markText: "60k" },
    model: (r) => ({ dflt: 411940, opt: optTax(r) }),
    tiltAt: 100000,
    excess: "the extra tax in the dearer regime, which the other regime saves",
    readout: (r, m, diff) => `Rent ${rs(r)} a month · ${Math.abs(diff) < 10 ? "no difference" : (diff > 0 ? "default" : "optional") + " saves " + rs(Math.abs(diff))}`,
    tour: [60000, 30000, 43500, 68000],
    keys: [
      { mark: "raised", label: "Left pan: tax in the default regime, Rs 4,11,940; HRA is fully taxable there, so rent does not change it." },
      { mark: "raised", label: "Right pan: tax in the optional regime, where the HRA exemption grows with the rent." },
      { mark: "lit", label: "Solid block: the extra tax in the dearer regime; the other regime saves exactly this." },
    ],
    caption: "Mr. Arjun Mehta, 45, salaried in Delhi, tax year 2026-27, with LTCG of Rs 3,25,000 on listed shares. In the optional regime his HRA exemption is the least of HRA Rs 6,00,000, rent less 10% of salary, and 50% of salary; at his rent of Rs 60,000 a month he pays Rs 3,50,010 there against Rs 4,11,940 in the default regime, saving Rs 61,930. Below about Rs 43,500 a month the default regime would be cheaper; with no business income he can choose afresh each year in his return.",
  },
  p3c14: {
    type: "gauges", fig: "GST Fig 1", title: "The GST Council vote",
    hint: "Hover to change the States voting",
    x: { min: 0, max: 31, step: 1, start: 20, tick: 1, major: 5, mark: 20, markText: "20 States" },
    // All members present and voting: the Centre weighs one-third; the 31 States and UTs with
    // legislature share two-thirds equally. cf: Centre votes for; ca: Centre votes against.
    model: (n) => ({ cf: 100 / 3 + (n * 200) / 3 / 31, ca: (n * 200) / 3 / 31 }),
    columns: [
      { key: "cf", max: 100, limits: [75] },
      { key: "ca", max: 100, limits: [75] },
    ],
    rule: (m) => m.cf >= 75,
    readout: (n, m, ok) => `${n} of 31 States for · ${num(m.cf, 2)}% with the Centre · ${ok ? "passes" : "fails"}`,
    tour: [18, 19, 20, 31],
    keys: [
      { mark: "raised", label: "Column 1: weighted votes for, with the Centre's one-third; each of the 31 States adds 2.15%. Collar: three-fourths." },
      { mark: "raised", label: "Column 2: the same States with the Centre voting against; all 31 reach only 66.67%." },
      { mark: "lit", label: "Big lamp: lit when the proposal passes." },
    ],
    caption: "Article 279A: the GST Council decides by at least three-fourths of the weighted votes of members present and voting; the Centre's vote counts for one-third and all the States together for two-thirds. With all members present, the Centre plus 18 of the 31 States and UTs with legislature gives 33.33% + 38.71% = 72.04% and fails, 19 States give 74.19% and still fail, and 20 give 76.34% and pass. If the Centre votes against, all 31 States reach only 66.67%, so neither the Centre nor the States can pass a proposal alone.",
  },
  p3c15: {
    type: "sorter", fig: "GST Fig 2", title: "Is it a supply?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Supply for consideration: section 7(1)", short: "Supply" },
      { key: "B", label: "Supply even though free: Schedule I", short: "Schedule I" },
      { key: "C", label: "Neither goods nor services", short: "Schedule III" },
      { key: "D", label: "Not a supply at all", short: "Not a supply" },
    ],
    cases: [
      { text: "Kavya Interiors, Delhi, sends furniture free of cost to its own registered branch in Lucknow.", to: "B", why: "Two registrations of one PAN in different States are distinct persons: Schedule I para 2." },
      { text: "Arjun, a salaried person, pays a US consultant for advice on his personal investments.", to: "A", why: "Import of services for consideration is a supply even when not for business: section 7(1)(b)." },
      { text: "Arjun's brother receives the same advice free from a foreign friend.", to: "D", why: "No consideration and no business; Schedule I para 4 covers only related persons, for business." },
      { text: "Nova Pvt Ltd receives free management services from its parent company in Singapore.", to: "B", why: "Services imported free from a related person, for business: Schedule I para 4." },
      { text: "A club collects annual subscription from its members for its facilities.", to: "A", why: "Section 7(1)(aa): the club and its members are separate persons." },
      { text: "An employee works for her employer for a monthly salary.", to: "C", why: "Services by an employee to the employer in the course of employment: Schedule III para 1." },
      { text: "An Indian trader ships goods bought in China straight to a buyer in Dubai.", to: "C", why: "Goods moving from outside India to outside India without entering India: Schedule III para 7." },
    ],
    caption: "Section 7(1): a supply is made for a consideration in the course or furtherance of business; a club's dealings with its members and paid imports of services, even for personal use, count too. Schedule I makes some free transactions supplies: business assets given away after ITC was taken, supplies between related or distinct persons, goods between principal and agent, and services imported free from a related person for business. Schedule III lists what is neither goods nor services; Ravi's sale of his family car is no supply as it is not in business. Pristine Electronics' Rs 40,000 refrigerator with delivery and warranty bundled in is a composite supply taxed at an assumed 18%: Rs 7,200.",
  },
  p3c16: {
    type: "sorter", fig: "GST Fig 3", title: "Who pays the GST?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Supplier pays: forward charge", short: "Forward charge" },
      { key: "B", label: "Recipient pays: reverse charge", short: "Reverse charge" },
      { key: "C", label: "E-commerce operator pays: section 9(5)", short: "Operator pays" },
    ],
    cases: [
      { text: "Orion Ltd, a Pune manufacturer, pays a GTA Rs 1,00,000 for freight; the GTA did not opt for forward charge.", to: "B", why: "GTA service to a body corporate is notified: Orion pays Rs 5,000 (at an assumed 5%) in cash." },
      { text: "Orion pays an advocate in Pune Rs 2,00,000 for legal services.", to: "B", why: "Legal services by an advocate to a business entity: Orion pays Rs 36,000 under reverse charge." },
      { text: "Orion pays a registered CA firm in Pune Rs 1,20,000 for consultancy.", to: "A", why: "Not a notified service: the CA firm charges the GST and pays it." },
      { text: "Orion pays an independent director sitting fees of Rs 1,50,000.", to: "B", why: "Services of a director to the company: Orion pays Rs 27,000 under reverse charge." },
      { text: "Orion pays a consultant in Germany Rs 2,00,000 for design services.", to: "B", why: "Import of services: Orion, the importer, pays IGST of Rs 36,000." },
      { text: "Unregistered car owners give cab rides booked through the QuickRide app.", to: "C", why: "Passenger transport by motor cab through an operator is notified: QuickRide pays." },
      { text: "A Singapore company with no office in India runs a home-cleaning app for India.", to: "C", why: "Housekeeping is notified: the operator is liable, through its representative or an appointed person." },
    ],
    caption: "The supplier pays GST unless the law shifts it: on notified supplies the recipient pays under section 9(3), registers whatever its turnover, pays in cash and may take ITC if the supply is for business; on notified services sold through an e-commerce operator (cab rides, hotel stays, housekeeping, restaurant food) the operator pays under section 9(5). Orion Ltd's reverse charge bill for the month is Rs 1,18,400: GTA Rs 5,000, advocate Rs 36,000, director Rs 27,000, security from a proprietorship Rs 14,400 and IGST of Rs 36,000 on design work from Germany. FeastNow, not the restaurants, pays on food sold through its app.",
  },
  p3c17: {
    type: "sorter", fig: "GST Fig 4", title: "Intra-State or inter-State?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Intra-State: CGST + SGST", short: "CGST + SGST" },
      { key: "B", label: "Inter-State: IGST", short: "IGST" },
      { key: "C", label: "Inter-State by law: SEZ or import", short: "IGST by law" },
    ],
    cases: [
      { text: "Sunrise Hotels, Goa, gives rooms in its Goa hotel to Vega Ltd, registered in Pune, for a conference.", to: "A", why: "Section 12(3): POS is the hotel's location, Goa, the supplier's own State." },
      { text: "Raj Steel, Raipur, delivers steel to an Indore site on the order of Mehra Builders of Mumbai.", to: "B", why: "Bill-to-ship-to: POS is Mehra's principal place of business, Maharashtra; Raj Steel is in Chhattisgarh." },
      { text: "A Delhi event manager organises a product launch in Jaipur for Lumen Ltd, registered in Delhi.", to: "A", why: "Section 12(7): for a registered recipient POS is its location, Delhi, as for the supplier." },
      { text: "The same manager organises a wedding in Jaipur for an unregistered Delhi resident.", to: "B", why: "Unregistered recipient: POS is where the event is held, Rajasthan; the supplier is in Delhi." },
      { text: "A Kolkata transporter carries goods from Kolkata to Patna for Ranjan, unregistered, based in Patna.", to: "A", why: "Section 12(8): for an unregistered recipient POS is where the goods were handed over, Kolkata." },
      { text: "A Bengaluru supplier sells goods to an SEZ unit in Bengaluru.", to: "C", why: "Supplies to an SEZ unit are inter-State by law (section 7(5)(b)), even within one city." },
      { text: "A London consultant gives strategy advice online to Asha Ltd, Pune.", to: "C", why: "An import of services is always inter-State: POS Pune, and Asha pays IGST under reverse charge." },
    ],
    caption: "Compare the supplier's location with the place of supply (POS), not where the recipient lives: the same State means CGST + SGST, different States mean IGST, and supplies to or by an SEZ and imports are always inter-State. Goods are supplied where their movement ends, but on bill-to-ship-to the POS is the third person's principal place of business, so Raj Steel charges Mehra Builders IGST for Mumbai though the steel goes to Indore. Services go to a registered recipient's location by default, while hotel rooms follow the property: Vega Ltd pays Goa's CGST + SGST on its conference rooms and cannot use that credit in Maharashtra.",
  },
  p3c18: {
    type: "sorter", fig: "GST Fig 5", title: "Exempt, taxable or reverse charge?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Exempt supply", short: "Exempt" },
      { key: "B", label: "Taxable: the supplier pays", short: "Taxable" },
      { key: "C", label: "Taxable under reverse charge", short: "Reverse charge" },
    ],
    cases: [
      { text: "Arogya Hospital, a clinical establishment, collects OPD consultation fees of Rs 6,00,000.", to: "A", why: "Health care services by a clinical establishment are exempt." },
      { text: "Arogya Hospital charges Rs 2,00,000 for a hair transplant done for cosmetic reasons.", to: "B", why: "Cosmetic surgery is left out of health care: taxable." },
      { text: "Arogya Hospital charges Rs 1,50,000 for reconstructive surgery after a road accident.", to: "A", why: "It restores anatomy affected by injury, so it stays exempt health care." },
      { text: "Sevashram Trust, registered under the Income-tax law, rents its auditorium to a company for Rs 2,50,000.", to: "B", why: "Renting a hall to a company is not a charitable activity: taxable." },
      { text: "Sevashram Trust collects Rs 1,20,000 in fees for a residential yoga camp.", to: "A", why: "Advancement of yoga is a charitable activity of a registered trust: exempt." },
      { text: "Mr Kiran, unregistered, lets Flat B to Neel Pvt Ltd, a registered company, as a staff guest house.", to: "C", why: "A dwelling let to a registered person is taxable; Neel Pvt Ltd pays under reverse charge." },
      { text: "Mr Kiran lets Flat C to Ms Riya, a registered proprietor who lives in it herself.", to: "A", why: "A proprietor renting in her personal capacity for her own residence keeps the exemption." },
    ],
    caption: "Section 11: the Central Government, on the GST Council's recommendation, exempts supplies by notification, absolutely or on conditions, or by special order in exceptional cases; no tax is charged, but ITC on inputs used for exempt supplies is lost. Every condition matters: Arogya Hospital's taxable value is Rs 2,90,000 (cosmetic hair transplant Rs 2,00,000 and canteen sales to visitors Rs 90,000), while OPD fees, medicines to in-patients and reconstructive surgery stay exempt. Sevashram Trust pays GST (at an assumed 18%) of Rs 45,000 only on its Rs 2,50,000 auditorium rent, and Mr Kiran's flat let to Neel Pvt Ltd is taxed under reverse charge.",
  },
  p3c19: {
    type: "timeline", fig: "GST Fig 6", title: "Time of supply: the earlier date",
    hint: "Hover to move the invoice date",
    unit: "days",
    stops: {
      span: [-10, 62], tick: 2, major: 5,
      x: { min: 0, max: 60, step: 1, start: 22 },
      // Shree Services: service done on 10 June (day 0), paid on 30 June (day 20). Pin 1 is the
      // invoice date while the invoice is within 30 days; a late invoice drops it to the service date.
      model: (x) => [
        { label: "Invoice date, or the service date if the invoice is late", value: x <= 30 ? x : 0 },
        { label: "Payment received", value: 20 },
      ],
      readout: (x, list) => {
        const low = list.reduce((a, b) => (b.value < a.value ? b : a)), when = dateOf(2026, 6, 10, low.value), inv = dateOf(2026, 6, 10, x);
        return x <= 30 ? `Invoice ${inv} · time of supply ${when} (${low.i ? "payment" : "invoice"})` : `Invoice ${inv}, late · time of supply ${when} (service)`;
      },
      tour: [22, 5, 45],
    },
    keys: [
      { mark: "raised", label: "Pin 1: the invoice date while the invoice is within 30 days of the service; a later invoice drops it back to 10 June, the service date." },
      { mark: "raised", label: "Pin 2: payment received on 30 June." },
      { mark: "lit", label: "Carriage: pushed by the spring, it halts at the earlier pin, which is the time of supply." },
    ],
    caption: "Section 13(2), services under forward charge: if the invoice is issued in time (taken here as within 30 days of the service), the time of supply is the earlier of the invoice date and the payment date; if it is late, the earlier of the service date and the payment date. Shree Services finished a job on 10 June: invoiced on 2 July and paid on 30 June, the time of supply is 30 June; invoiced late on 25 July and paid on 5 August, it is 10 June. Payment means the earlier of the entry in the books and the credit in the bank, and an advance for services is taxed when received.",
  },
  p3c20: {
    type: "cascade", fig: "GST Fig 7", title: "Building the value of supply",
    hint: "Tap for the next stage",
    stations: [
      { label: "List price", parts: [{ label: "list price of the machine", v: 500000 }] },
      { label: "Invoice price", parts: [{ label: "5% trade discount in the invoice", v: -25000 }] },
      { label: "With incidentals", parts: [{ label: "packing charged separately", v: 12000 }, { label: "delivery to Vinay's premises", v: 6000 }] },
      { label: "With tax and fee", parts: [{ label: "municipal tax (not GST)", v: 5000 }, { label: "Asha's design fee paid by Vinay", v: 20000 }] },
      { label: "With private subsidy", parts: [{ label: "private trust's price-linked subsidy", v: 15000 }] },
      { label: "Value of supply", parts: [{ label: "interest for late payment", v: 3000 }] },
    ],
    summary: "Rs 5,00,000 less Rs 25,000 invoice discount plus Rs 61,000 of inclusions = value Rs 5,36,000; GST at an assumed 18% = Rs 96,480. The State subsidy of Rs 30,000 stays out.",
    caption: "Section 15: the value of supply is the transaction value, the price actually paid or payable, when the parties are unrelated and price is the sole consideration. For Asha Engineering's machine sold to Vinay Ltd, a discount shown in the invoice comes off, while non-GST taxes, the supplier's cost paid by the buyer, incidental charges, late-payment interest and a private price-linked subsidy go in. The State Government's Rs 30,000 subsidy stays out, so the value is Rs 5,36,000 and GST at an assumed 18% is Rs 96,480.",
  },
  p3c21: {
    type: "bench", fig: "GST Fig 8", title: "Rule 42: sharing common credit",
    hint: "Hover to change exempt turnover",
    x: { min: 0, max: 108, step: 6, start: 30, tick: 6, major: 5, mark: 30, markText: "Rs 30 lakh" },
    // Kalyan Industries: common credit C2 = Rs 1,60,000, total turnover F = Rs 120 lakh, exempt
    // turnover E (Rs lakh) moves. D1 = E/F x C2; D2 = 5% of C2; C3 = C2 - D1 - D2; T4 = Rs 2,50,000.
    model: (e) => {
      const d1 = (160000 * e) / 120, d2 = 8000, c3 = 160000 - d1 - d2;
      return { d1, d2, c3, rev: d1 + d2, elig: 250000 + c3 };
    },
    towers: [{ key: "d1", coin: 8000 }, { key: "d2", coin: 8000 }, { key: "c3", coin: 8000 }],
    dial: { key: "elig", mode: "gauge", range: 500000, mark: 410000, text: "Rs" },
    readout: (e, m) => `Exempt ${e} lakh · reverse ${rs(m.rev)} · ITC ${rs(m.elig)}`,
    tour: [30, 0, 60, 90],
    keys: [
      { mark: "raised", label: "Towers 1 to 3: common credit C2 of Rs 1,60,000 in Rs 8,000 coins: D1 reversed for exempt supplies, D2 (one coin) reversed, C3 kept." },
      { mark: "raised", label: "Slider: exempt turnover E for the month, out of total turnover F of Rs 120 lakh." },
      { mark: "lit", label: "Needle: eligible ITC, T4 of Rs 2,50,000 plus C3. The raised mark is C1, Rs 4,10,000; the gap is the credit reversed." },
    ],
    caption: "Rule 42 shares common credit on inputs and input services between taxable and exempt supplies. Of Kalyan Industries' input tax T of Rs 5,00,000, Rs 90,000 used for non-business purposes, only for exempt supplies or blocked under section 17(5) is never credited (C1 Rs 4,10,000), and Rs 2,50,000 used only for taxable supplies (T4) is kept whole, so common credit C2 is Rs 1,60,000. With exempt turnover E of Rs 30 lakh out of total turnover F of Rs 120 lakh, D1 = E/F x C2 = Rs 40,000 and D2, taken here as 5% of C2, is Rs 8,000, so Rs 48,000 is reversed and eligible ITC is T4 + C3 = 2,50,000 + 1,12,000 = Rs 3,62,000.",
  },
  p3c22: {
    type: "cascade", fig: "GST Fig 9", title: "Adding up aggregate turnover",
    hint: "Tap for the next stage",
    stations: [
      { label: "Fees billed", parts: [{ label: "intra-State consultancy fees", v: 920000 }, { label: "GST charged on the fees", v: 165600 }] },
      { label: "Taxable fees", parts: [{ label: "GST (taxes are left out)", v: -165600 }] },
      { label: "With exempt supplies", parts: [{ label: "exempt training services", v: 500000 }] },
      { label: "With exports", parts: [{ label: "export of consultancy", v: 360000 }] },
      { label: "Aggregate turnover", parts: [{ label: "inter-State services", v: 240000 }] },
    ],
    summary: "Rs 9,20,000 + exempt Rs 5,00,000 + exports Rs 3,60,000 + inter-State Rs 2,40,000 = Rs 20,20,000, above the assumed Rs 20 lakh: Ms Nirmala must apply within 30 days.",
    caption: "Section 22: a supplier must register in the State once aggregate turnover in a year exceeds the threshold, assumed here at Rs 20 lakh (questions give the limit). Aggregate turnover adds taxable, exempt, export and inter-State supplies of all registrations on one PAN, but leaves out the taxes and inward supplies taxed under reverse charge, so the Rs 1,20,000 of legal services Ms Nirmala received stays out. Her Rs 20,20,000 is above the limit and she must apply within 30 days, while an agriculturist selling his own produce need not register and an inter-State supplier of goods must, whatever the turnover.",
  },
  p3c23: {
    type: "timeline", fig: "GST Fig 10", title: "Credit note deadline",
    hint: "Hover to date the credit note",
    span: [0, 412], step: 1, tick: 10, major: 5, unit: "days", start: 381,
    marks: [{ at: 106, label: "31 Mar 2026" }, { at: 350, label: "30 Nov 2026" }],
    zones: CN,
    readout: (t) => `Credit note ${dateOf(2025, 12, 15, t, true)} · ${t < 350.5 ? "output tax falls Rs 9,000" : "too late: no cut in tax"}`,
    tour: [381, 250, 350, 400],
    meter: { value: (t) => (t < 350.5 ? 9000 : 0), coin: 1000, max: 10 },
    keys: [
      { mark: "raised", label: "Flag 1: 31 March 2026, end of the year of supply. Flag 2: 30 November 2026, the last date to declare the note, as the annual return is not yet filed." },
      { mark: "raised", label: "Steps 1 and 2: in time, then too late. Coins: the Rs 9,000 cut in output tax, in Rs 1,000s." },
      { mark: "lit", label: "Cursor: date of the Rs 50,000 credit note on Ojas Ltd's invoice of 15 December 2025." },
    ],
    caption: "Section 34(1): a supplier may issue a credit note when the value or tax charged was too high or goods are returned or found deficient; it cuts output tax only if the tax has not been passed on to someone else and the note is declared by 30 November after the end of the year of supply, or by the annual return date if that is earlier. Ojas Ltd's invoice of 15 December 2025 falls in 2025-26, so a Rs 50,000 credit note cuts output tax by Rs 9,000 (GST assumed at 18%) only up to 30 November 2026, and in December 2026 it is too late. A debit note has no time limit: Ojas pays Rs 5,400 on its Rs 30,000 debit note of 10 January 2027 for a June 2024 invoice.",
  },
  p3c24: {
    type: "timeline", fig: "GST Fig 11", title: "How long to keep records",
    hint: "Hover to move the appeal date",
    span: [0, 47], step: 1, tick: 1, major: 12, unit: "months", start: 38,
    marks: [{ at: 23.5, label: "31 Dec 2031" }, { at: 35.5, label: "31 Dec 2032" }],
    zones: KEEP,
    // Sapna Foods, FY 2025-26: annual return due 31 Dec 2026 (assumed), so 72 months run to
    // 31 Dec 2032. t counts months from January 2030; the appeal ends on the 15th.
    readout: (t) => { const n = Math.round(t); return `Appeal decided ${midMonth(n)} · keep till ${zoneOf(KEEP, n) === KEEP[0] ? "31 Dec 2032" : midMonth(n + 12)}`; },
    tour: [38, 12, 30, 45],
    keys: [
      { mark: "raised", label: "Flag 1: 31 Dec 2031; an appeal decided after it keeps records past the 72-month date. Flag 2: 31 Dec 2032, 72 months from the return due date." },
      { mark: "raised", label: "Steps 1 and 2: the 72-month date governs, then one year after the appeal ends." },
      { mark: "lit", label: "Cursor: the date Sapna Foods' appeal for 2025-26 is finally decided." },
    ],
    caption: "Section 36: accounts and records are kept for 72 months from the due date of the annual return for the year, or, where the person is a party to an appeal, revision or other proceeding or is under investigation, until one year after its final disposal if that is later. Sapna Foods' annual return for 2025-26 is due on 31 December 2026 (assumed), so the 72-month date is 31 December 2032. Its appeal, decided on 15 March 2033, stretches that to 15 March 2034, while an appeal decided by 31 December 2031 would change nothing.",
  },
  p3c25: {
    type: "gauges", fig: "GST Fig 12", title: "When an e-way bill is needed",
    hint: "Hover to change the goods' value",
    x: { min: 30000, max: 60000, step: 500, start: 42000, tick: 1000, major: 5, mark: 42000, markText: "Rs 42,000" },
    // Raghu Traders: taxable goods v plus GST at 18% (assumed); exempt fresh fruits Rs 5,000 on the same invoice.
    model: (v) => ({ goods: v, cv: v * 1.18, inv: v * 1.18 + 5000 }),
    columns: [
      { key: "goods", max: 80000, limits: [50000], pass: (m) => m.goods > 50000 },
      { key: "cv", max: 80000, limits: [50000], pass: (m) => m.cv > 50000 },
      { key: "inv", max: 80000, limits: [50000], pass: (m) => m.inv > 50000 },
    ],
    rule: (m) => m.cv > 50000,
    readout: (v, m, ok) => `${rs(v)} + GST = ${rs(m.cv)} · ${ok ? "e-way bill needed" : "no e-way bill"}`,
    tour: [42000, 45000, 36000, 52000],
    keys: [
      { mark: "raised", label: "Column 1: the taxable goods alone, before GST. Column 3: the whole invoice, with Rs 5,000 of exempt fresh fruits." },
      { mark: "raised", label: "Column 2: the consignment value, taxable goods plus GST at an assumed 18%. Every collar is at Rs 50,000." },
      { mark: "lit", label: "Big lamp: lit when column 2 exceeds Rs 50,000; only that column decides." },
    ],
    caption: "Rule 138(1): a registered person moving goods needs an e-way bill when the consignment value exceeds Rs 50,000, whether or not the movement is a supply; the value includes CGST, SGST, IGST and cess but leaves out exempt goods on the same invoice. Raghu Traders' invoice shows taxable goods Rs 42,000, GST Rs 7,560 (at an assumed 18%) and exempt fresh fruits Rs 5,000, so the value is Rs 49,560 and no e-way bill is needed, though the invoice totals Rs 54,560. Inter-State movement to a job worker, such as Anjali Fabrics' Rs 30,000 of fabric, needs one whatever the value.",
  },
  p3c26: {
    type: "tanks", fig: "GST Fig 13", title: "Setting off ITC in order",
    hint: "Tap for the next step",
    tanks: [
      { key: "IC", label: "IGST credit" }, { key: "CC", label: "CGST credit" }, { key: "SC", label: "SGST credit" }, { key: "K", label: "Cash ledger" },
      { key: "IL", label: "IGST due", row: 1 }, { key: "CL", label: "CGST due", row: 1 }, { key: "SL", label: "SGST due", row: 1 }, { key: "R", label: "RCM and interest", row: 1, r: 0.5 },
    ],
    pipes: [["IC", "IL"], ["CC", "CL"], ["SC", "SL"], ["SC", "IL"], ["K", "CL"], ["K", "IL"], ["K", "R"]],
    steps: [
      { label: "Before set-off", start: { IC: 160000, CC: 60000, SC: 90000, IL: 200000, CL: 75000, SL: 75000, R: 6200 }, levels: {}, flow: [], note: "Narmada Electricals, November 2026: IGST, CGST and SGST due of Rs 2,00,000, Rs 75,000 and Rs 75,000, against credit of Rs 1,60,000, Rs 60,000 and Rs 90,000." },
      { label: "IGST credit first", levels: { IC: 0, IL: 40000 }, flow: [["IC", "IL"]], note: "IGST credit pays IGST first and must be used up before CGST or SGST credit: Rs 1,60,000 leaves Rs 40,000 of IGST due, with nothing over for CGST or SGST." },
      { label: "CGST credit", levels: { CC: 0, CL: 15000 }, flow: [["CC", "CL"]], note: "CGST credit pays CGST first: Rs 60,000 against Rs 75,000 leaves Rs 15,000 due, and none is left for IGST." },
      { label: "SGST credit", levels: { SC: 0, SL: 0, IL: 25000 }, flow: [["SC", "SL"], ["SC", "IL"]], note: "SGST credit pays SGST's Rs 75,000; with no CGST credit left for IGST, its last Rs 15,000 cuts IGST due to Rs 25,000. It can never pay CGST." },
      { label: "Cash deposited", levels: { K: 46200 }, flow: [], note: "A challan puts Rs 46,200 in the cash ledger: CGST Rs 15,000 + IGST Rs 25,000 + RCM on GTA Rs 5,000 + interest Rs 1,200, which credit can never pay." },
      { label: "Cash pays the rest", levels: { K: 0, CL: 0, IL: 0, R: 0 }, flow: [["K", "CL"], ["K", "IL"], ["K", "R"]], note: "Cash clears the rest. Check: output tax Rs 3,50,000 less ITC Rs 3,10,000 = Rs 40,000 of it paid in cash, plus Rs 6,200 that only cash can pay." },
    ],
    keys: [
      { mark: "raised", label: "Top row: the credit ledger (IGST, CGST and SGST credit) and the cash ledger." },
      { mark: "raised", label: "Bottom row: what is due, with RCM and interest in the slim tank. Pipes show the set-offs used here; CGST credit never pays SGST, nor SGST credit CGST." },
      { mark: "lit", label: "Lit pipe: credit or cash being set off; both levels fall by the same amount." },
    ],
    caption: "Sections 49(5) and 49A with rule 88A fix the order: IGST credit pays IGST first, then CGST and SGST in any order and proportion, and must be used up before CGST or SGST credit is touched; CGST credit pays CGST, then IGST, and SGST credit pays SGST, then IGST, but the two never cross. The credit ledger pays only output tax, so tax under reverse charge, interest and late fees go in cash. Narmada Electricals pays Rs 46,200 in cash: Rs 40,000 of output tax (Rs 3,50,000 less Rs 3,10,000 of ITC), Rs 5,000 of RCM on GTA services and Rs 1,200 of interest.",
  },
  p3c27: {
    type: "gauges", fig: "GST Fig 14", title: "TDS: the contract value test",
    hint: "Hover to change the contract value",
    x: { min: 100000, max: 600000, step: 10000, start: 240000, tick: 25000, major: 4, mark: 250000, markText: "Rs 2.5 lakh" },
    // Tamil Nadu PWD: contract value v excludes GST; the invoice adds GST at 18% (assumed). TDS 2% above Rs 2,50,000.
    model: (v) => ({ val: v, inv: v * 1.18, tds: v > 250000 ? v * 0.02 : 0 }),
    columns: [
      { key: "val", max: 750000, limits: [250000], pass: (m) => m.val > 250000 },
      { key: "inv", max: 750000, limits: [250000], pass: (m) => m.inv > 250000 },
    ],
    rule: (m) => m.val > 250000,
    readout: (v, m, ok) => `Value ${rs(v)} · invoice ${rs(m.inv)} · ${ok ? "TDS " + rs(m.tds) : "no TDS"}`,
    tour: [240000, 300000, 600000],
    keys: [
      { mark: "raised", label: "Column 1: value of supply under the contract, excluding GST. Collar: Rs 2,50,000." },
      { mark: "raised", label: "Column 2: the invoice with GST at an assumed 18%. Its lamp may light, but it never decides." },
      { mark: "lit", label: "Big lamp: lit when TDS at 2% applies, because the contract value exceeds Rs 2,50,000." },
    ],
    caption: "Section 51: a Government department, local authority, Governmental agency or notified body deducts 2% (1% CGST + 1% SGST, or 2% IGST) from payments to a supplier when the total value of supply under a contract, excluding GST, exceeds Rs 2,50,000. The Tamil Nadu PWD deducts Rs 6,000 from supplier A's Rs 3,00,000 contract and pays Rs 3,48,000 of the Rs 3,54,000 invoice, but deducts nothing from D's Rs 2,40,000 contract though its invoice is Rs 2,83,200, nor from C, whose location and place of supply are both in Karnataka. TCS works on net value instead: ShopKart's Rs 12,00,000 of sellers' goods less Rs 1,50,000 of returns is Rs 10,50,000, so TCS at an assumed 0.5% is Rs 5,250.",
  },
  p3c28: {
    type: "timeline", fig: "GST Fig 15", title: "Late GSTR-3B: fee and interest",
    hint: "Hover to move the filing date",
    span: [0, 230], step: 1, tick: 5, major: 6, unit: "days", start: 39,
    marks: [{ at: 39, label: "31 Mar 2027" }, { at: 200, label: "Cap reached" }],
    zones: LATE,
    // Vindhya Ceramics: GSTR-3B for January 2027, due 20 Feb 2027 (assumed); Rs 90,000 paid in cash.
    // Assumed: late fee Rs 50 a day up to Rs 10,000; interest 18% a year on the cash part only.
    readout: (t) => {
      const d = Math.round(t), when = dateOf(2027, 2, 20, d);
      if (!d) return `Day 0 (${when}) · filed on the due date: no fee`;
      return `Day ${d} (${when}) · fee ${rs(Math.min(50 * d, 10000))} + interest ${rs((90000 * 0.18 * d) / 365)}`;
    },
    tour: [39, 10, 120, 215],
    meter: { value: (t) => Math.min(50 * Math.round(t), 10000), coin: 1000, max: 10 },
    keys: [
      { mark: "raised", label: "Flag 1: 31 March 2027, when Vindhya filed, 39 days late. Flag 2: day 200, when the fee reaches its cap." },
      { mark: "raised", label: "Steps 1 to 3: on time; Rs 50 a day; capped at Rs 10,000. Coins: the late fee in Rs 1,000s." },
      { mark: "lit", label: "Cursor: days after the due date, 20 February 2027, that the January 2027 GSTR-3B is filed." },
    ],
    caption: "GSTR-1 is due by the 11th of the next month (the 13th after the quarter under QRMP), GSTR-3B by the 20th and the annual GSTR-9 by 31 December after the year; GSTR-1, GSTR-3B and GSTR-9 are barred three years after their due dates. Vindhya Ceramics filed its January 2027 GSTR-3B on 31 March 2027, 39 days after the assumed due date of 20 February, so at an assumed Rs 50 a day (cap Rs 10,000) the late fee is Rs 1,950. The return was filed voluntarily, so interest at an assumed 18% runs only on the Rs 90,000 paid in cash, Rs 1,731, and both are paid in cash: Rs 3,681 in all.",
  },
};
