// Auditing and Ethics: chapter explainers. Facts follow the chapter's lesson pack.
const zoneOf = (zones, t) => zones.find((z, i) => t >= z.from && (t < z.to || i === zones.length - 1)) || zones[0];
// A date n days after y-m-d, as "15 Sep".
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dateOf = (y, m, d, n) => {
  const t = new Date(Date.UTC(y, m - 1, d + Math.round(n)));
  return `${t.getUTCDate()} ${MON[t.getUTCMonth()]}`;
};
// 12.5 -> "12.5", 6.25 -> "6.25", 40 -> "40"
const fix = (v, d = 2) => String(Number(Number(v).toFixed(d)));
// Zones run to the half day, so a whole day number lands in the right zone.
const FILE = [
  { from: 0, to: 35.5, label: "assembling: admin work only" },
  { from: 35.5, to: 103.5, label: "assembled: keep all papers 7 years" },
  { from: 103.5, to: 140, label: "peer review: papers stay as filed" },
];
const SUB = [
  { from: 0, to: 9.5, label: "no event yet: keep looking" },
  { from: 9.5, to: 24.5, label: "debtor insolvent: provide Rs 45 lakh" },
  { from: 24.5, to: 34.5, label: "April fire: disclose, do not adjust" },
  { from: 34.5, to: 49.5, label: "court ruling: provide Rs 30 lakh more" },
  { from: 49.5, to: 56, label: "approved: Rs 75 lakh adjusted in all" },
];
const NPA = [
  { from: 0.5, to: 30.5, label: "SMA-0 (up to 30 days)" },
  { from: 30.5, to: 60.5, label: "SMA-1 (31 to 60 days)" },
  { from: 60.5, to: 90.5, label: "SMA-2 (61 to 90 days)" },
  { from: 90.5, to: 120, label: "NPA (substandard), CC too" },
];
export default {
  p5c1: {
    type: "sorter", fig: "Fig 1", title: "Why assurance is not absolute",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Nature of financial reporting", short: "Reporting" },
      { key: "B", label: "Nature of audit procedures", short: "Procedures" },
      { key: "C", label: "Timeliness of reporting and cost", short: "Time and cost" },
      { key: "D", label: "Other matters: hard subject areas", short: "Other matters" },
      { key: "E", label: "Not a valid reason to skip work", short: "No excuse" },
    ],
    cases: [
      { text: "The plant's useful life and the warranty provision rest on management's estimates and judgement.", to: "A", why: "Estimates allow a range of acceptable answers, so no audit can make them exact." },
      { text: "A purchase manager, a supplier and a stores clerk collude and forge goods-received notes.", to: "B", why: "Collusion and forgery hide fraud, and an auditor is not trained to authenticate documents." },
      { text: "The auditor cannot search the office or force anyone to hand over records.", to: "B", why: "An audit is not an official investigation: there is no legal power of search." },
      { text: "The report is due in a few months, so the auditor tests samples, not every voucher.", to: "C", why: "Reporting on time at a reasonable cost calls for judgement and sampling." },
      { text: "Management keeps some related parties, and its dealings with them, out of the records.", to: "D", why: "Undisclosed related parties are among the subject matters that are especially hard to audit." },
      { text: "Management hides a breach of the law that could cost the company heavily.", to: "D", why: "Non-compliance with laws is another of the 'other matters' that limit any audit." },
      { text: "The auditor skips confirming a large overseas debtor because it would take time and money.", to: "E", why: "Time, cost or difficulty is never a valid reason to drop a needed procedure." },
    ],
    caption: "SA 200 asks for reasonable assurance: high but not absolute, because every audit has inherent limitations in the nature of financial reporting (estimates and judgement), the nature of audit procedures (collusion, forgery, information held back, no power of search), the need to report on time at a reasonable cost, and hard subject matters such as fraud by senior management, related parties and non-compliance with laws. Time, cost or difficulty is never a reason to skip a needed procedure. So Velora Fabrics' collusive fraud with forged goods-received notes, found four months after the report, does not by itself prove the audit was deficient.",
  },
  p5c2: {
    type: "timeline", fig: "Fig 2", title: "From strategy to programme",
    hint: "Tap for the next stage",
    stages: [
      { label: "Preliminary activities", note: "Before planning: client continuance (SA 220), ethics and independence, and an agreed understanding of the terms (SA 210)." },
      { label: "Overall audit strategy", note: "Sets scope, timing and direction: reporting deadlines, high-risk areas, materiality, and which staff go where and when." },
      { label: "Materiality", note: "Marlow Foods, assumed rates: 5% of budgeted profit before tax of Rs 6 crore = Rs 30 lakh; performance materiality at 75% = Rs 22.5 lakh." },
      { label: "Audit plan", note: "More detailed: planned risk assessment procedures (SA 315), further procedures at assertion level (SA 330), and other procedures the SAs require." },
      { label: "Audit programme", note: "The detailed list of procedures, who does each and the time allowed. Review it every year so the work does not turn mechanical." },
      { label: "Revise as evidence arrives", note: "Profit nears Rs 3.6 crore, so revise to Rs 18 lakh and Rs 13.5 lakh: the Rs 14 lakh inventory error now tops performance materiality." },
      { label: "Document", note: "Record the strategy, the plan and each significant change with its reasons. The engagement partner takes part in planning throughout." },
    ],
    keys: [
      { mark: "raised", label: "Flags 1 to 7: the planning steps, from preliminary activities to documentation." },
      { mark: "raised", label: "Steps 1 to 7: one for each stage; the note below the figure explains it." },
      { mark: "lit", label: "Cursor: the stage now shown." },
    ],
    caption: "SA 300: planning sets an overall audit strategy (scope, timing and direction) and then a more detailed audit plan (risk assessment, further and other procedures); the audit programme lists each procedure, who does it and the time allowed. Planning is continuous and iterative, the engagement partner takes part, and the strategy and plan change when the evidence does. Marlow Foods' auditor set materiality at 5% of Rs 6 crore = Rs 30 lakh and performance materiality at 75% = Rs 22.5 lakh (assumed rates); when profit fell to about Rs 3.6 crore these became Rs 18 lakh and Rs 13.5 lakh, so the Rs 14 lakh error needs more work.",
  },
  p5c3: {
    type: "bench", fig: "Fig 3", title: "Setting detection risk",
    hint: "Hover to change control risk",
    x: { min: 20, max: 100, step: 5, start: 50, tick: 5, major: 4, mark: 50, markText: "CR 50%" },
    // Nexo Jewels: audit risk 5%, inherent risk 80%. Detection risk = 5% / (80% x control risk).
    model: (cr) => ({ ir: 80, cr, rmm: 0.8 * cr, dr: 625 / cr }),
    towers: [{ key: "ir", coin: 10 }, { key: "cr", coin: 10 }, { key: "rmm", coin: 10 }],
    dial: { key: "dr", mode: "gauge", range: 35, mark: 12.5, text: "DR %" },
    readout: (cr, m) => `Control risk ${fix(cr)}% · RMM ${fix(m.rmm)}% · detection risk ${fix(m.dr)}%`,
    tour: [50, 100, 70, 30],
    keys: [
      { mark: "raised", label: "Towers 1 and 2: inherent risk, fixed at 80%, and assessed control risk; each coin is 10%." },
      { mark: "raised", label: "Tower 3: risk of material misstatement = inherent risk x control risk; each coin is 10%." },
      { mark: "lit", label: "Needle: acceptable detection risk = 5% / RMM. The raised mark is 12.5%, the level at 50% control risk." },
    ],
    caption: "Audit risk = inherent risk x control risk x detection risk. The auditor can only assess the first two (together the risk of material misstatement, RMM) and sets detection risk to hold audit risk down, so the higher the RMM, the lower the detection risk that can be accepted. Nexo Jewels: with audit risk at 5% and inherent risk at 80%, control risk of 50% allows detection risk of 0.05 / 0.40 = 12.5%, but once the controls cannot be relied on (100%) it halves to 6.25%. Lower detection risk calls for more persuasive substantive evidence: tests of details, counts at the year end, larger samples and more experienced staff.",
  },
  p5c4: {
    type: "sorter", fig: "Fig 4", title: "Confirming debtor balances",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Negative confirmation may be used alone", short: "Negative alone" },
      { key: "B", label: "Positive confirmation instead", short: "Positive" },
      { key: "C", label: "Alternative procedures needed", short: "Alternatives" },
    ],
    cases: [
      { text: "Many small, similar balances; low RMM, tested controls; very few exceptions; no sign requests get ignored.", to: "A", why: "All four conditions hold, so negative requests may be the only substantive test." },
      { text: "Torrin Electricals' three largest debtors: a few big balances, 40% of all receivables.", to: "B", why: "A few large balances fail the many-small-balances condition, so ask for positive replies." },
      { text: "Many small balances, but the auditor has not tested the controls over receivables.", to: "B", why: "Low RMM with controls tested is one of the four conditions; it fails, so use positive requests." },
      { text: "Many small balances, but frequent billing disputes point to a high exception rate.", to: "B", why: "Negative requests alone need a very low expected exception rate." },
      { text: "Many small balances, but last year most customers ignored the auditor's letters.", to: "B", why: "There is reason to think requests will be ignored, so silence would prove nothing." },
      { text: "Torrin's finance director forbids requests to those three debtors, citing a price negotiation.", to: "C", why: "Test his reason, weigh fraud risk, then check receipts after the year end and delivery records." },
      { text: "A customer sent a positive request never replies.", to: "C", why: "A non-reply needs alternatives such as receipts after the year end and shipping documents." },
    ],
    caption: "SA 505: a positive request asks for a reply every time; a negative one asks only for disagreements, so it is weaker and may stand alone only if all four conditions hold: low assessed RMM with controls tested, many small similar balances, a very low expected exception rate, and no reason to think requests will be ignored. When Torrin Electricals' finance director blocks requests to its three largest debtors (40% of receivables), the auditor tests the reason, weighs fraud risk and checks later receipts and delivery records. If that fails, the auditor tells those charged with governance and qualifies the opinion, or disclaims it if the effect is pervasive.",
  },
  p5c5: {
    type: "sorter", fig: "Fig 5", title: "Which assertion is tested?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Existence or occurrence", short: "Existence" },
      { key: "B", label: "Completeness", short: "Completeness" },
      { key: "C", label: "Rights and obligations", short: "Rights" },
      { key: "D", label: "Valuation and allocation", short: "Valuation" },
      { key: "E", label: "Cut-off", short: "Cut-off" },
    ],
    cases: [
      { text: "Vouch a sample of March sales invoices back to customer orders and dispatch notes.", to: "A", why: "From the books to the evidence: did the recorded sales really happen?" },
      { text: "Trace dispatch notes forward to sales invoices and the sales ledger.", to: "B", why: "From the source to the books: has every sale been recorded?" },
      { text: "Read April supplier invoices and payments for goods received before 31 March.", to: "B", why: "A search for unrecorded liabilities: payables are at risk of being left out." },
      { text: "Surprise headcount of the 1,200 weekly-paid workers, matched with HR joining records.", to: "A", why: "Ghost workers mean wages for work that never happened: an occurrence test." },
      { text: "The factory's title deeds are with the lender bank, so the auditor asks the bank to confirm them.", to: "C", why: "Title deeds show that the company owns the asset: rights and obligations." },
      { text: "A customer's goods are lying in the company's warehouse at the year end.", to: "C", why: "Only goods the entity owns are its inventory, so these are left out." },
      { text: "Saket Traders owes Rs 1.1 crore, unpaid for over two years, and did not reply; no provision is made.", to: "D", why: "Receivables go at the amount expected to be realised: provide unless later receipts show recovery." },
      { text: "Goods dispatched on 3 April are booked as March sales.", to: "E", why: "Recording a transaction in the wrong period is a cut-off error." },
    ],
    caption: "Every procedure answers an assertion. Vouching runs from the books to the evidence and tests existence or occurrence, the main worry for assets and income (overstatement); tracing runs from the source to the books and tests completeness, the main worry for liabilities and expenses (understatement). Title deeds and goods held for others test rights, cost against NRV and doubtful debts test valuation, and dispatches either side of 31 March test cut-off: Rudra Electricals' Rs 1.1 crore owed by Saket Traders for over two years needs a provision unless alternative procedures show it will be recovered.",
  },
  p5c6: {
    type: "timeline", fig: "Fig 6", title: "Closing the audit file",
    hint: "Hover to move through the days",
    span: [0, 140], step: 1, tick: 5, major: 4, unit: "days", start: 20,
    marks: [{ at: 36, label: "25 Jun" }, { at: 60, label: "19 Jul" }, { at: 104, label: "1 Sep" }],
    zones: FILE,
    readout: (t) => { const d = Math.round(t); return `Day ${d} (${dateOf(2026, 5, 20, d)}) · ${zoneOf(FILE, d).label}`; },
    tour: [20, 36, 75, 110],
    keys: [
      { mark: "raised", label: "Flag 1: 25 June (day 36), file assembled. Flag 2: 19 July (day 60), the ordinary limit. Flag 3: 1 September, the month of the peer review." },
      { mark: "raised", label: "Steps 1 to 3: assembling, assembled and locked, peer review." },
      { mark: "lit", label: "Cursor: days since the audit report was signed on 20 May 2026." },
    ],
    caption: "SA 230: after the report date the final audit file is assembled on a timely basis, ordinarily within 60 days under ICAI's quality control framework, and assembly is only administrative, with no new procedures or conclusions. After that nothing may be deleted or discarded before the retention period ends, ordinarily 7 years from the report date, and any later change records its reasons and who made and reviewed it, and when. Orbit Polymers' report is dated 20 May 2026 and its file was assembled on 25 June (day 36), so when a peer review comes in September the debtor papers must stay as they are, kept until at least 20 May 2033.",
  },
  p5c7: {
    type: "timeline", fig: "Fig 7", title: "Adjust or disclose?",
    hint: "Hover to move through the days",
    span: [0, 56], step: 1, tick: 1, major: 5, unit: "days", start: 12,
    marks: [{ at: 10, label: "10 Apr" }, { at: 25, label: "25 Apr" }, { at: 35, label: "5 May" }, { at: 50, label: "20 May" }],
    zones: SUB,
    meter: { value: (t) => (t >= 9.5 ? 45 : 0) + (t >= 34.5 ? 30 : 0), coin: 5, max: 16 },
    readout: (t) => { const d = Math.round(t); return `${dateOf(2026, 3, 31, d)} · ${zoneOf(SUB, d).label}`; },
    tour: [12, 28, 40, 52],
    keys: [
      { mark: "raised", label: "Flags 1 to 4: 10 Apr insolvency, 25 Apr fire, 5 May court ruling, 20 May approval." },
      { mark: "raised", label: "Steps 1 to 5: what each new event does to the 31 March accounts." },
      { mark: "raised", label: "Meter: amount adjusted in the accounts, one coin per Rs 5 lakh; the fire adds none." },
      { mark: "lit", label: "Cursor: days after the 31 March 2026 year end." },
    ],
    caption: "SA 560: up to the report date the auditor actively looks for events after the year end; those that show a condition already existing at the balance sheet date are adjusted, and those that arise later are disclosed if material. For Lotus Ceramics (year end 31 March 2026, approved 20 May), the debtor's insolvency on 10 April (Rs 45 lakh) and the 5 May ruling in a 2024 case (Rs 30 lakh) are adjusting, Rs 75 lakh in all, while the uninsured Rs 1.2 crore fire on 25 April is disclosed and raises a going concern question. After the report date there is no duty to search, but a fact that becomes known may need amended statements and a new report.",
  },
  p5c8: {
    type: "sorter", fig: "Fig 8", title: "Which audit opinion?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Unmodified opinion", short: "Unmodified" },
      { key: "B", label: "Qualified opinion (except for)", short: "Qualified" },
      { key: "C", label: "Adverse opinion", short: "Adverse" },
      { key: "D", label: "Disclaimer of opinion", short: "Disclaimer" },
    ],
    cases: [
      { text: "Inventory is overstated by an amount that is material, but the rest of the statements are fairly stated.", to: "B", why: "Material misstatement, not pervasive: qualified." },
      { text: "Revenue across the business is recognised on a cash basis, so most balances are misstated.", to: "C", why: "Material and pervasive misstatement: adverse." },
      { text: "A fire destroyed most accounting records and no alternative procedures are possible.", to: "D", why: "No sufficient appropriate evidence, and the possible effect is pervasive: disclaimer." },
      { text: "A few rounding differences in one note; nothing is material.", to: "A", why: "No material misstatement: unmodified." },
      { text: "The auditor could not attend the stock count of one branch; its stock is material but not pervasive, and no other evidence exists.", to: "B", why: "Scope limitation, material but not pervasive: qualified." },
      { text: "A material uncertainty about going concern is fully and properly disclosed.", to: "A", why: "Opinion stays unmodified, with a 'Material Uncertainty Related to Going Concern' section." },
    ],
    caption: "The opinion turns on two questions: is the matter material, and is its effect pervasive? Misstated statements give a qualified or adverse opinion; missing evidence gives a qualified opinion or a disclaimer. Pervasiveness decides between them.",
  },
  p5c9: {
    type: "sorter", fig: "Fig 9", title: "Whose audit is this?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Government company (C&AG's role)", short: "Govt company" },
      { key: "B", label: "Local body (municipality, panchayat)", short: "Local body" },
      { key: "C", label: "NGO (trust, society, s.8 company)", short: "NGO" },
      { key: "D", label: "Cooperative society", short: "Cooperative" },
      { key: "E", label: "LLP or partnership firm", short: "LLP or firm" },
    ],
    cases: [
      { text: "The C&AG may audit again within 60 days of receiving the auditor's report and comment on it.", to: "A", why: "Section 143(6) supplementary audit of a government company; the comments go before the AGM." },
      { text: "Registered 10 May 2026; the C&AG names no first auditor by 15 July. The Board appoints on 25 July.", to: "A", why: "Section 139(7): the C&AG's 60 days ended 9 July; the Board's next 30 days run to 8 August, so valid." },
      { text: "A commissioner buys a luxury car for his own use while road funds are short; every approval is in order.", to: "B", why: "A municipality's local fund audit looks past the rules: the spend fails the propriety canons." },
      { text: "The auditor checks property tax collection, use of grants and tendered works.", to: "B", why: "These are focus areas in auditing municipalities and panchayats." },
      { text: "Rs 8 lakh of a Rs 30 lakh library grant paid office salaries, but the utilisation certificate hides it.", to: "C", why: "Restricted grants must go to their purpose: an NGO's auditor tests utilisation certificates against the books." },
      { text: "The auditor must grade the society and analyse overdue loans by age.", to: "D", why: "Audit grading and overdue debts are special features under the State Cooperative Societies Acts." },
      { text: "Hamsa LLP: turnover Rs 32 lakh, partners' contribution Rs 28 lakh. Must its accounts be audited?", to: "E", why: "Yes: audit is compulsory once turnover exceeds Rs 40 lakh or contribution exceeds Rs 25 lakh." },
      { text: "Deed silent: the books show 10% interest on capital and a partner's salary; he also lent Rs 5 lakh.", to: "E", why: "Section 13 applies: no interest on capital, no salary, and 6% a year on the loan (Rs 30,000)." },
    ],
    caption: "The audit process is the same for every entity; what changes is the governing law, who appoints the auditor, what must be reported and where the risks lie. The C&AG appoints a government company's auditor (within 180 days of the year's start; the first within 60 days of registration, then the Board within the next 30) and may direct the audit, supplement it or order a test audit. Local bodies face propriety and grant checks, NGOs diversion of restricted grants, cooperatives overdue debts and grading; an LLP must be audited once turnover exceeds Rs 40 lakh or contribution Rs 25 lakh, and a firm with a silent deed follows Section 13's default rules.",
  },
  p5c10: {
    type: "timeline", fig: "Fig 10", title: "From overdue to NPA",
    hint: "Hover to move through the days",
    span: [0, 120], step: 1, tick: 5, major: 6, unit: "days", start: 20,
    marks: [{ at: 31, label: "15 Jan" }, { at: 61, label: "14 Feb" }, { at: 91, label: "16 Mar" }, { at: 106, label: "31 Mar" }],
    zones: NPA,
    readout: (t) => { const d = Math.round(t); return `${dateOf(2025, 12, 15, d)} · ${d < 1 ? "due date: not yet overdue" : `${d} day${d === 1 ? "" : "s"} overdue · ${zoneOf(NPA, d).label}`}`; },
    tour: [20, 50, 80, 106],
    keys: [
      { mark: "raised", label: "Flags 1 to 4: SMA-1 from 15 Jan, SMA-2 from 14 Feb, NPA from 16 Mar, and the 31 Mar year end (106 days)." },
      { mark: "raised", label: "Steps 1 to 4: SMA-0, SMA-1, SMA-2, then NPA." },
      { mark: "lit", label: "Cursor: days the instalment due on 15 Dec 2025 has stayed unpaid." },
    ],
    caption: "IRAC norms: a term loan becomes an NPA once interest or an instalment stays overdue for more than 90 days; before that it is a special mention account (SMA-0 up to 30 days, SMA-1 31 to 60, SMA-2 61 to 90). Vikas Textiles' instalment due on 15 December 2025 was 106 days overdue on 31 March 2026, so the loan is a substandard NPA however few instalments are unpaid, and because classification is borrower-wise its regular cash credit account is an NPA too. An NPA stays substandard for up to 12 months, then becomes doubtful (D1 up to 1 year, D2 1 to 3 years, D3 beyond), and is upgraded only when all arrears are paid.",
  },
  p5c11: {
    type: "sorter", fig: "Fig 11", title: "Which threat to independence?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Self-interest threat", short: "Self-interest" },
      { key: "B", label: "Self-review threat", short: "Self-review" },
      { key: "C", label: "Advocacy threat", short: "Advocacy" },
      { key: "D", label: "Familiarity threat", short: "Familiarity" },
      { key: "E", label: "Intimidation threat", short: "Intimidation" },
    ],
    cases: [
      { text: "The auditor holds shares in the client company.", to: "A", why: "A financial interest in the client is a self-interest threat." },
      { text: "Most of the firm's fee income comes from this one audit client.", to: "A", why: "Undue dependence on one client's fees is a self-interest threat." },
      { text: "CA Rohan prepares Sitara Ltd's financial statements and then audits them.", to: "B", why: "He would be judging his own work: self-review. Stop the service or use a separate team." },
      { text: "The firm designed the client's accounting system and now audits its output.", to: "B", why: "Evaluating the firm's own earlier work is a self-review threat." },
      { text: "The audit firm represents its client before a tribunal in a dispute with a supplier.", to: "C", why: "Promoting the client's position puts objectivity at risk: advocacy. Decline the work." },
      { text: "CA Rohan has audited Sitara Ltd for eight years and is a close friend of its CFO.", to: "D", why: "A long, close relationship can make him too sympathetic: familiarity. Rotate the partner." },
      { text: "The engagement partner's spouse is the client's CFO.", to: "D", why: "A close family tie with client management is a familiarity threat." },
      { text: "The client says it will replace the auditor unless a provision is reversed.", to: "E", why: "Pressure through a threat of removal is intimidation. Take it to those charged with governance." },
    ],
    caption: "The Code of Ethics works by identifying threats to the five fundamental principles (integrity, objectivity, competence and due care, confidentiality, professional behaviour), judging them and dealing with them. The five threats are self-interest, self-review, advocacy, familiarity and intimidation; safeguards include a different team, an independent review, rotating senior staff and declining the non-audit service, and if nothing brings a threat to an acceptable level the auditor declines or withdraws. CA Rohan, Sitara Ltd's auditor for eight years, a close friend of its CFO and the preparer of its accounts, faces familiarity and self-review threats at once.",
  },
};
