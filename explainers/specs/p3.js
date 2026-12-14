// Taxation: chapter explainers. Facts follow the chapter's lesson pack.
// Figure labels follow the ICAI books: Income-tax "Fig 3.1" for Chapter 3, Unit 1; GST "GST Fig n".
import { rs } from "../engine.js";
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
};
