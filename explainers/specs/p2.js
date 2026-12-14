// Corporate and Other Laws: chapter explainers. Facts follow the chapter's lesson pack.
import { num } from "../engine.js";
const zoneOf = (zones, t) => zones.find((z, i) => t >= z.from && (t < z.to || i === zones.length - 1)) || zones[0];
const CHG = [
  { from: 0, to: 30, label: "File with the normal fee" },
  { from: 30, to: 60, label: "Registrar may allow, with additional fees" },
  { from: 60, to: 120, label: "Registrar may allow, with ad valorem fees" },
  { from: 120, to: 150, label: "Condonation by Central Government only" },
];
// A date n days after y-m-d, as "15 Sep" (or "15 Sep 2026" with the year).
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dateOf = (y, m, d, n, withYear = false) => {
  const t = new Date(Date.UTC(y, m - 1, d + Math.round(n)));
  return `${t.getUTCDate()} ${MON[t.getUTCMonth()]}${withYear ? " " + t.getUTCFullYear() : ""}`;
};
// 12 -> "12", 12.5 -> "12.5"
const dec = (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : num(v, 1));
// Zones that run to the half day, so a whole day number lands in the right zone.
const PP = [
  { from: 0, to: 60.5, label: "allot by day 60" },
  { from: 60.5, to: 75.5, label: "not allotted: refund by day 75" },
  { from: 75.5, to: 100, label: "refund with 12% interest from day 60" },
];
// The rail stops at 30 Dec 2026, three months after 30 Sep.
const AGM = [
  { from: 0, to: 183.5, label: "in time (by 30 Sep)" },
  { from: 183.5, to: 264.5, label: "late unless the Registrar extends" },
  { from: 264.5, to: 274, label: "past 15 months too; late unless extended" },
];
const DIV = [
  { from: 0, to: 5.5, label: "separate bank account by day 5" },
  { from: 5.5, to: 30.5, label: "pay, or post the warrants, by day 30" },
  { from: 30.5, to: 37.5, label: "late: transfer unpaid sums by day 37" },
  { from: 37.5, to: 60, label: "unpaid account; IEPF after 7 years" },
];
const ROT = [
  { from: 2016, to: 2020.5, label: "first 5-year term" },
  { from: 2020.5, to: 2025.5, label: "second term: a firm's last" },
  { from: 2025.5, to: 2030.5, label: "cooling-off: Tamra and Dixit barred" },
  { from: 2030.5, to: 2033, label: "Tamra & Co may be appointed again" },
];
const GCA = [
  { from: 0, to: 0.5, label: "notice date: left out ('from')" },
  { from: 0.5, to: 14.5, label: "in time" },
  { from: 14.5, to: 15.5, label: "Sunday, office shut" },
  { from: 15.5, to: 16.5, label: "Monday, next open day: in time" },
  { from: 16.5, to: 22, label: "late" },
];
export default {
  p2c1: {
    type: "sorter", fig: "Fig 1", title: "Subsidiary, associate or neither?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Subsidiary of H (section 2(87))", short: "Subsidiary" },
      { key: "B", label: "Associate of H (section 2(6))", short: "Associate" },
      { key: "C", label: "Neither", short: "Neither" },
    ],
    cases: [
      { text: "H holds 40% of S's voting power, and H's wholly owned subsidiary holds another 15%.", to: "A", why: "Holdings through H's subsidiaries are added: 55% is more than one-half of the voting power." },
      { text: "H holds only 10% of S's shares, but S's articles let H appoint 4 of S's 7 directors.", to: "A", why: "Power to appoint a majority of the directors means H controls the composition of S's Board." },
      { text: "H holds exactly 50% of S's voting power and cannot appoint a majority of the directors.", to: "B", why: "50% is not more than one-half, but it is at least 20%: significant influence, so an associate." },
      { text: "H holds 22% of S's voting power and has no other rights.", to: "B", why: "At least 20% of total voting power is significant influence." },
      { text: "H holds 12% of S's voting power and, under an agreement, takes part in S's business decisions.", to: "B", why: "Participation in business decisions under an agreement is significant influence, even below 20%." },
      { text: "S is a joint venture company that H runs jointly with another company.", to: "B", why: "The meaning of an associate company includes a joint venture company." },
      { text: "H holds 15% of S's voting power, with no agreement and no right to appoint directors.", to: "C", why: "Below 20% and no agreement: no significant influence, so neither." },
    ],
    caption: "Section 2(87): S is H's subsidiary if H controls the composition of S's Board (can appoint or remove a majority of its directors) or controls more than one-half of S's total voting power, alone or with its own subsidiaries. Section 2(6): S is H's associate if H has significant influence without S being its subsidiary: at least 20% of total voting power, or control of or participation in business decisions under an agreement; a joint venture counts. A private company that is a subsidiary of a public company is deemed public.",
  },
  p2c2: {
    type: "sorter", fig: "Fig 2", title: "Is the company bound?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Bound: indoor management protects", short: "Bound" },
      { key: "B", label: "Not bound: an exception applies", short: "Exception" },
      { key: "C", label: "Not bound: ultra vires and void", short: "Void" },
    ],
    cases: [
      { text: "Articles need a members' resolution to borrow over Rs 50 lakh. Directors borrow Rs 80 lakh without one.", to: "A", why: "The lender acted in good faith and could not check an internal step: the company must repay." },
      { text: "Same loan, but a director of the lender also sits on the borrowing company's Board.", to: "B", why: "His knowledge that no resolution was passed is imputed to the lender: the knowledge exception." },
      { text: "A contract is approved at a Board meeting that lacked quorum; the outsider knows nothing of it.", to: "A", why: "Quorum is an internal formality; a good-faith outsider may assume it was met." },
      { text: "The loan papers carry a forged signature of the company secretary.", to: "B", why: "A forgery is a nullity; indoor management cannot make it valid." },
      { text: "The facts are so odd that any reasonable lender would ask questions, but this lender asks none.", to: "B", why: "Suspicious circumstances put an outsider on enquiry; negligence loses the protection." },
      { text: "An officer signs a deal far beyond any authority his post could appear to carry.", to: "B", why: "An act beyond the officer's apparent authority is an exception to indoor management." },
      { text: "A textile company's directors sign a contract to build a hotel; all members later ratify it.", to: "C", why: "Outside the objects clause: void from the start, and even unanimous ratification cannot cure it." },
    ],
    caption: "Outsiders are deemed to know what the memorandum and articles say (constructive notice), but a good-faith outsider may assume that internal steps such as resolutions and quorum were properly taken (Royal British Bank v Turquand). The protection is lost on knowledge, negligence or suspicion, forgery, or an act beyond apparent authority. So Greenleaf Agro Ltd must repay Harbour Finance's Rs 80 lakh unless the lender knew. An act outside the objects is void and cannot be ratified even by all members (Ashbury Railway v Riche).",
  },
  p2c3: {
    type: "timeline", fig: "Fig 3", title: "Private placement money clock",
    hint: "Hover to move through the days",
    span: [0, 90], step: 1, tick: 5, major: 3, unit: "days", start: 40,
    marks: [{ at: 60, label: "Day 60" }, { at: 75, label: "Day 75" }],
    zones: PP,
    readout: (t) => `Day ${Math.round(t)} (${dateOf(2026, 7, 1, t)}) · ${zoneOf(PP, t).label}`,
    tour: [40, 68, 76, 88],
    keys: [
      { mark: "raised", label: "Flag 1: day 60 (30 August), the last day to allot. Flag 2: day 75 (14 September), the last day to refund." },
      { mark: "raised", label: "Steps 1 to 3: allot, refund, refund with interest." },
      { mark: "lit", label: "Cursor: days since the application money came in on 1 July 2026." },
    ],
    caption: "Section 42 private placement: the company allots within 60 days of receiving the application money. If it does not, it refunds within the next 15 days; after that it also pays interest at 12% a year, counted from the 60th day. Nimbus Robotics Ltd received the money on 1 July 2026, so it had to allot by 30 August or refund by 14 September; its allotment on 15 September was late. The return of allotment is filed within 15 days of allotment, and the money can never be taken in cash.",
  },
  p2c4: {
    type: "gauges", fig: "Fig 4", title: "Buy-back: three limits",
    hint: "Hover to change the buy-back size",
    x: { min: 0, max: 30, step: 0.5, start: 12, tick: 1, major: 5, mark: 12, markText: "Rs 12 cr" },
    // Vega Steel Ltd, Rs crore: base = paid-up equity 50 + free reserves 30 + premium 10 = 90; debt 150.
    // Rs 10 shares bought at Rs 20, so b crore buys 5b lakh of the 500 lakh shares (b%), and the
    // base left for the debt test falls by 1.5b (the price plus the face value moved to the CRR).
    model: (b) => ({ base: (b * 100) / 90, eq: b, ratio: 150 / (90 - 1.5 * b) }),
    columns: [
      { key: "base", max: 40, limits: [10, 25], pass: (m) => m.base <= 25 },
      { key: "eq", max: 40, limits: [25], pass: (m) => m.eq <= 25 },
      { key: "ratio", max: 4, limits: [2], pass: (m) => m.ratio <= 2 },
    ],
    rule: (m) => m.base <= 25 && m.eq <= 25 && m.ratio <= 2,
    readout: (b, m) => `Rs ${dec(b)} crore · ${m.base <= 10 ? "Board alone" : m.base <= 25 ? "special resolution" : "over the 25% cap"} · ${m.ratio <= 2 ? "debt test met" : "debt over 2:1"}`,
    tour: [6, 9.5, 12, 24],
    keys: [
      { mark: "raised", label: "Column 1: buy-back as % of paid-up equity, free reserves and premium (Rs 90 crore). Collars: 10% (Board alone) and 25% (special resolution)." },
      { mark: "raised", label: "Column 2: shares bought back as % of the 5 crore equity shares. Collar: 25%." },
      { mark: "raised", label: "Column 3: debt of Rs 150 crore over capital and free reserves left after the buy-back. Collar: 2." },
      { mark: "lit", label: "Big lamp: lit while all three limits hold; a lit collar means that limit is reached." },
    ],
    caption: "Vega Steel Ltd buys back its Rs 10 shares at Rs 20. Paid-up equity Rs 50 crore, free reserves Rs 30 crore and premium Rs 10 crore (assumed to count) make a base of Rs 90 crore: the Board alone may approve Rs 9 crore (10%), a special resolution Rs 22.5 crore (25%). Debt after the buy-back may be at most twice capital plus free reserves; counting the CRR with capital, each crore spent cuts that base by Rs 1.5 crore (the price plus the face value moved to the CRR), so Rs 150 crore of debt fails above Rs 10 crore, and sooner if the CRR is left out. The Board's Rs 12 crore plan fails on both counts.",
  },
  p2c5: {
    type: "sorter", fig: "Fig 5", title: "Is this money a deposit?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Not a deposit: an exclusion applies", short: "Not a deposit" },
      { key: "B", label: "Deposit: exclusion's condition fails", short: "Condition failed" },
      { key: "C", label: "Deposit: no exclusion covers it", short: "No exclusion fits" },
    ],
    cases: [
      { text: "Rs 40 lakh from director Ms Ira, with a written declaration that it is from her own savings.", to: "A", why: "Money from a director is excluded when the director declares it is not out of borrowed funds." },
      { text: "Rs 25 lakh from Vasant Finance Ltd, another company.", to: "A", why: "Money received from another company (an inter-corporate deposit) is excluded." },
      { text: "A dealer's Rs 12 lakh advance for paint; no paint is supplied and it is still held 14 months later.", to: "B", why: "A trade advance is excluded only if set against supplies within 365 days; after that it is a deposit." },
      { text: "Rs 2 lakh interest-free security deposit from a store manager earning Rs 6 lakh a year.", to: "A", why: "An interest-free employee deposit not above his annual salary is excluded." },
      { text: "Rs 7 lakh interest-free security deposit from a salesman earning Rs 5 lakh a year.", to: "B", why: "It is more than his annual salary, so the employee exclusion does not apply." },
      { text: "Rs 20 lakh from a director who gives no declaration about where the money came from.", to: "B", why: "The director exclusion needs a written declaration that the money is not borrowed." },
      { text: "Rs 10 lakh lent by the wife of a director of a public company.", to: "C", why: "The relative exclusion covers only relatives of directors of a private company." },
      { text: "'Booking deposits' from 300 home buyers for a project the MD never meant to build.", to: "C", why: "Not a genuine advance against property, so no exclusion applies: these are deposits." },
    ],
    caption: "Section 2(31) makes every receipt of money by way of deposit, loan or in any other form a deposit unless the Deposit Rules exclude it, and most exclusions carry a condition. Neelgiri Paints Ltd: the director's Rs 40 lakh (with a not-borrowed declaration), Vasant Finance's Rs 25 lakh and the Rs 2 lakh staff deposit (within a Rs 6 lakh salary) are not deposits. The dealer's Rs 12 lakh advance, still unused after 14 months, became a deposit when 365 days passed, so the company must comply with Chapter V or refund it.",
  },
  p2c6: {
    type: "timeline", fig: "Fig 6", title: "Registering a charge",
    hint: "Hover to move through the days",
    span: [0, 150], step: 1, tick: 5, major: 6, unit: "days", start: 20,
    marks: [{ at: 30, label: "Day 30" }, { at: 60, label: "Day 60" }, { at: 120, label: "Day 120" }],
    zones: CHG,
    readout: (t) => `Day ${Math.round(t)} · ${zoneOf(CHG, t).label}`,
    tour: [20, 45, 90, 135],
    keys: [
      { mark: "raised", label: "Flags 1 to 3: days 30, 60 and 120 after the charge is created." },
      { mark: "raised", label: "Steps 1 to 4: each window costs more than the last." },
      { mark: "lit", label: "Cursor: today's date counted from creation of the charge." },
    ],
    caption: "Section 77: the company registers a charge within 30 days of creating it. The Registrar may allow registration within 60 days on additional fees, and a further 60 days on ad valorem fees. After that, only the Central Government (Regional Director) can condone the delay under section 87. If the company does not file, the charge-holder may apply.",
  },
  p2c7: {
    type: "timeline", fig: "Fig 7", title: "When is the AGM due?",
    hint: "Hover to pick the AGM date",
    span: [0, 274], step: 1, tick: 10, major: 3, unit: "days", start: 150,
    marks: [{ at: 183, label: "30 Sep" }, { at: 264, label: "20 Dec" }],
    zones: AGM,
    readout: (t) => `${dateOf(2026, 3, 31, t, true)} · ${zoneOf(AGM, t).label}`,
    tour: [150, 200, 270],
    keys: [
      { mark: "raised", label: "Flag 1: 30 Sep 2026, six months after the 31 March year end. Flag 2: 20 Dec 2026, 15 months after the last AGM." },
      { mark: "raised", label: "Steps 1 to 3: in time; late unless the Registrar extends; past the 15-month gap as well." },
      { mark: "lit", label: "Cursor: the date fixed for the AGM, counted in days after 31 March 2026." },
    ],
    caption: "Section 96: the first AGM is due within 9 months of the first year end; after that, each AGM falls within 6 months of the year end with at most 15 months between two, so the earlier date governs. The Registrar may extend by up to 3 months (never for the first AGM), and notice needs 21 clear days. Vedant Exports Ltd (last AGM 20 Sep 2025) had to meet by 30 Sep 2026, so with no extension 26 Dec 2026 is late. Its 7 p.m. start and Mumbai venue fail too: the meeting runs between 9 a.m. and 6 p.m., not on a national holiday, in the registered office city, unless this unlisted company has every member's consent to meet elsewhere in India.",
  },
  p2c8: {
    type: "timeline", fig: "Fig 8", title: "Dividend payment clock",
    hint: "Hover to move through the days",
    span: [0, 60], step: 1, tick: 1, major: 5, unit: "days", start: 10,
    marks: [{ at: 5, label: "Day 5" }, { at: 30, label: "Day 30" }, { at: 37, label: "Day 37" }],
    zones: DIV,
    readout: (t) => { const d = Math.round(t); return `Day ${d} (${dateOf(2026, 9, 10, d)}) · ${zoneOf(DIV, d).label}`; },
    tour: [3, 20, 33, 45],
    keys: [
      { mark: "raised", label: "Flags 1 to 3: day 5 (money in a separate account), day 30 (paid), day 37 (unpaid sums moved)." },
      { mark: "raised", label: "Steps 1 to 4: deposit, pay, late and transfer, then the Unpaid Dividend Account." },
      { mark: "lit", label: "Cursor: days since the dividend was declared." },
    ],
    caption: "Amber Retail Ltd declared a final dividend on 10 Sep 2026, so the money goes into a separate scheduled bank account within 5 days and is paid within 30 days (by 10 Oct). Sums still unpaid move to an Unpaid Dividend Account within the next 7 days (by 17 Oct; a late move costs 12% a year), the list goes on the website within 90 days of that move, and after 7 years the money goes to the IEPF. Warrants never posted through carelessness breach section 127: directors knowingly party face up to 2 years and at least Rs 1,000 a day, and the company pays 18% simple interest. A genuine dispute over the right to the dividend is no offence.",
  },
  p2c9: {
    type: "gauges", fig: "Fig 9", title: "CSR: any one test",
    hint: "Hover to change last year's profit",
    x: { min: 0, max: 10, step: 0.05, start: 6.3, tick: 0.5, major: 2, mark: 5, markText: "Rs 5 cr" },
    // Velantra Tiles Ltd, Rs crore: 2025-26 net worth 440 and turnover 870; net profits 3.50 and 4.20
    // in the two years before. Spend in Rs lakh = 2% of the 3-year average (crore) x 100.
    model: (p) => ({ nw: 440, to: 870, np: p, spend: (2 * (3.5 + 4.2 + p)) / 3 }),
    columns: [
      { key: "nw", max: 600, limits: [500] },
      { key: "to", max: 1200, limits: [1000] },
      { key: "np", max: 10, limits: [5] },
    ],
    rule: (m) => m.nw >= 500 || m.to >= 1000 || m.np >= 5,
    readout: (p, m, ok) => `Profit Rs ${num(p, 2)} crore · ${ok ? `CSR: spend Rs ${num(m.spend, 2)} lakh` : "no CSR"}`,
    tour: [6.3, 4.2, 3.5, 8],
    keys: [
      { mark: "raised", label: "Columns 1 and 2: net worth Rs 440 crore and turnover Rs 870 crore in 2025-26, below collars of Rs 500 crore and Rs 1,000 crore." },
      { mark: "raised", label: "Column 3: net profit for 2025-26, moved by the slider. Collar: Rs 5 crore." },
      { mark: "lit", label: "Big lamp: CSR applies for 2026-27 once any one column reaches its collar." },
    ],
    caption: "Section 135 applies for 2026-27 if, in 2025-26, net worth was Rs 500 crore or more, turnover Rs 1,000 crore or more, or net profit Rs 5 crore or more; one test is enough. Velantra Tiles Ltd misses the first two but earned Rs 6.30 crore, so CSR applies. It must spend at least 2% of the average net profit of the three preceding years: (3.50 + 4.20 + 6.30) / 3 = Rs 4.67 crore, so about Rs 9.33 lakh. At Rs 50 lakh or less no CSR Committee is needed; the Board does its work.",
  },
  p2c10: {
    type: "timeline", fig: "Fig 10", title: "Rotating the audit firm",
    hint: "Hover to move through the years",
    span: [2016, 2033], step: 1, tick: 1, major: 5, unit: "years", start: 2018,
    marks: [{ at: 2021, label: "2021-22" }, { at: 2026, label: "2026-27" }, { at: 2031, label: "2031-32" }],
    zones: ROT,
    readout: (t) => { const y = Math.round(t); return `${y}-${String(y + 1).slice(2)} · ${zoneOf(ROT, y).label}`; },
    tour: [2018, 2023, 2028, 2032],
    keys: [
      { mark: "raised", label: "Flags 1 to 3: second term starts (2021-22), cooling-off starts (2026-27), cooling-off ends (2031-32)." },
      { mark: "raised", label: "Steps 1 to 4: first term, second term, cooling-off, eligible again." },
      { mark: "lit", label: "Cursor: the financial year under audit." },
    ],
    caption: "Section 139(2) applies to listed companies and the prescribed classes (OPCs and small companies are left out): an individual auditor serves one term of 5 consecutive years, a firm two terms, and then 5 years of cooling-off follow. Tamra & Co audited Ishan Motors Ltd from 2016-17 to 2025-26, so it is out from 2026-27 to 2030-31 and may return for 2031-32 at the earliest (assuming terms line up with AGMs). Dixit & Associates shares a partner with Tamra & Co, so it is barred for the same 5 years.",
  },
  p2c11: {
    type: "sorter", fig: "Fig 11", title: "Is it a foreign company?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Foreign company (section 2(42))", short: "Foreign company" },
      { key: "B", label: "Foreign; complies as if Indian (s.379)", short: "As if Indian" },
      { key: "C", label: "Not a foreign company", short: "Not foreign" },
    ],
    cases: [
      { text: "Quillon GmbH (Germany) has no Indian office but sells software subscriptions to Indians online.", to: "A", why: "A place of business by electronic mode, plus business activity in India: a foreign company." },
      { text: "A Dutch company sells in India through an Indian agent, with no office of its own here.", to: "A", why: "A place of business may be through an agent; with business here, it is a foreign company." },
      { text: "Corvane (Mauritius), Kochi branch: an Indian company holds 28%, an Indian citizen in Dubai 15%.", to: "A", why: "Indian holding is 28% + 15% = 43%, below 50%: an ordinary foreign company." },
      { text: "Kora (Kenya), with an Indian branch: Indian citizens hold 22% and an Indian company 30%.", to: "B", why: "Holdings count together: 52% is not less than 50%, so section 379 applies." },
      { text: "A Singapore company with an Indian branch: an Indian company holds 30%, an NRI Indian citizen 20%.", to: "B", why: "Citizenship, not residence, counts: 30% + 20% = 50%, which meets the test." },
      { text: "A Japanese company with no office, agent or online sales in India.", to: "C", why: "No place of business and no business activity in India." },
      { text: "A company incorporated in Mumbai and wholly owned by a US company.", to: "C", why: "It is incorporated in India, so it is an Indian company whoever owns it." },
    ],
    caption: "Section 2(42): a foreign company is incorporated outside India, has a place of business in India (itself or through an agent, physically or by electronic mode) and carries on business activity here. If Indian citizens and Indian companies together hold 50% or more of its paid-up capital, section 379 makes it comply as if it were an Indian company; citizenship counts, not residence. Corvane (28% + 15% = 43%) is not caught; Kora (22% + 30% = 52%) is. Its documents go to the Registrar within 30 days of setting up in India.",
  },
  p2c12: {
    type: "sorter", fig: "Fig 12", title: "LLP debts: who pays?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "The LLP alone", short: "LLP alone" },
      { key: "B", label: "LLP, plus the partner for his own wrong", short: "LLP and partner" },
      { key: "C", label: "Unlimited: LLP and partners in fraud", short: "Unlimited" },
      { key: "D", label: "LLP, plus the sole partner personally", short: "Sole partner too" },
    ],
    cases: [
      { text: "A partner signs a supply contract for Arc LLP with authority; Arc LLP fails to pay the supplier.", to: "A", why: "The LLP's debts are its own; no partner is liable merely for being a partner." },
      { text: "Dev, a partner of Arc LLP, gives a client negligent advice in the course of business.", to: "B", why: "The LLP is liable, and Dev for his own wrongful act; the other partners are not." },
      { text: "All partners of Ember LLP knowingly carry on its business to defraud creditors.", to: "C", why: "For fraud on creditors, the LLP and the partners who acted have unlimited liability." },
      { text: "Two partners of an LLP forge invoices to cheat a lender; a third partner knew nothing of it.", to: "C", why: "Unlimited liability falls on the LLP and the two who acted, not on the innocent third partner." },
      { text: "Rohan dies on 1 Jan 2026; Kavya runs Saffron Foods LLP alone and buys Rs 9 lakh of goods on 15 Sep 2026.", to: "D", why: "Below two partners for over six months, and she knew: personally liable along with the LLP." },
      { text: "Same LLP, but Kavya bought the goods on credit on 1 March 2026, inside the six months.", to: "A", why: "An obligation incurred within the first six months stays the LLP's alone." },
    ],
    caption: "An LLP is a body corporate, so its debts are its own: each partner is its agent, not the other partners' agent, and no one is liable merely for being a partner. A partner answers personally for his own wrongful act, and where business is carried on to defraud creditors the LLP and the partners who acted are liable without limit. If partners fall below two and business goes on for more than 6 months, the partner who knows is personally liable for obligations of that period, so Kavya answers with the LLP for the Rs 9 lakh owed to Bharat Agro since 15 September 2026.",
  },
  p2c13: {
    type: "timeline", fig: "Part II, Fig 1", title: "Counting 15 days from a date",
    hint: "Hover to move through the days",
    span: [0, 22], step: 1, tick: 1, major: 5, unit: "days", start: 5,
    marks: [{ at: 1, label: "5 May" }, { at: 15, label: "19 May" }],
    zones: GCA,
    readout: (t) => { const d = Math.round(t); return `${dateOf(2026, 5, 4, d)} · ${d >= 1 && d <= 15 ? `day ${d} of 15 · ` : ""}${zoneOf(GCA, d).label}`; },
    tour: [5, 15, 16, 18],
    keys: [
      { mark: "raised", label: "Flag 1: 5 May, day 1 of the count. Flag 2: 19 May, day 15, a Sunday." },
      { mark: "raised", label: "Steps 1 to 5: notice date, in time, office shut, next open day, late." },
      { mark: "lit", label: "Cursor: the day Devang files his reply." },
    ],
    caption: "Section 9: in a period counted 'from' a date the first day is left out, and in a period running 'to' a date the last day is included. A notice dated 4 May gives Devang 15 days from its date, so day 1 is 5 May and day 15 is 19 May. That day is a Sunday and the office is shut, so under section 10 his reply filed on Monday 20 May is in time. Section 10 does not apply where the Limitation Act governs the period; assume it does not here.",
  },
  p2c14: {
    type: "sorter", fig: "Part II, Fig 2", title: "Which rule of interpretation?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Literal rule", short: "Literal" },
      { key: "B", label: "Golden rule", short: "Golden" },
      { key: "C", label: "Mischief rule (Heydon's case)", short: "Mischief" },
      { key: "D", label: "Harmonious construction", short: "Harmonious" },
      { key: "E", label: "Ejusdem generis", short: "Ejusdem generis" },
    ],
    cases: [
      { text: "A tax on 'cinemas, theatres, circuses and other places of public amusement' is claimed from a reading room.", to: "E", why: "The general words follow a class of amusement shows, so they cannot reach a place of study." },
      { text: "Section 12 says pay instalments within 30 days; section 20 lets the Board extend time for senior citizens.", to: "D", why: "Read the two together so both work: section 20 is a special exception to section 12." },
      { text: "'No person shall park a vehicle within 50 metres of a hospital': an ambulance at the gate is fined.", to: "B", why: "The plain words give an absurd result, so they are modified only as far as needed." },
      { text: "A section's words are clear and lead to no absurdity, only a harsh result for the taxpayer.", to: "A", why: "Clear words are applied as they stand; curing hardship is for the legislature." },
      { text: "A word can bear two meanings; the court asks what defect in the old law the Act was passed to cure.", to: "C", why: "Heydon's four questions: pick the meaning that suppresses the mischief and advances the remedy." },
      { text: "'Lorries, vans, tempos and other vehicles': is a private aircraft covered?", to: "E", why: "Road goods vehicles form a class, so 'other vehicles' stays within it: the aircraft is outside." },
    ],
    caption: "Courts start with the literal rule: clear words apply even when the result is harsh. If the plain meaning is absurd, the golden rule bends it only as far as needed; if the words bear two meanings, the mischief rule picks the one that cures the defect the Act was aimed at. Two clashing sections of one Act are read together so that both work, and general words that follow a list of one kind are confined to that kind (ejusdem generis), so a reading room is not a place of public amusement like a cinema.",
  },
  p2c15: {
    type: "sorter", fig: "Part II, Fig 3", title: "Resident under FEMA?",
    hint: "Tap for the next case",
    bins: [
      { key: "A", label: "Person resident in India", short: "Resident" },
      { key: "B", label: "Resident outside India (purpose test)", short: "Outside (purpose)" },
      { key: "C", label: "Resident outside India (182-day test)", short: "Outside (days)" },
    ],
    cases: [
      { text: "Arjun lived in Pune all of FY 2025-26. His status on 5 June 2026, before he leaves for a job abroad?", to: "A", why: "Over 182 days in the preceding year and no exclusion yet: resident in India." },
      { text: "Arjun leaves on 10 June 2026 for a job in Singapore for an indefinite period. His status on 15 June?", to: "B", why: "Gone out for employment outside India: excluded from the day he leaves, despite the 182 days." },
      { text: "Elena, a Spanish student, stayed all of FY 2025-26 for a fixed 2-year course. Her status in FY 2026-27?", to: "B", why: "Here to study, not for a job, business or an uncertain stay: excluded despite her long stay." },
      { text: "Ravi lived in India all of FY 2024-25, then took an 8-month holiday abroad from 1 May 2025. FY 2025-26?", to: "A", why: "Over 182 days in the preceding year, and a fixed holiday is not an exclusion: resident." },
      { text: "Back for good on 31 Dec 2025, Ravi spent about 121 days in India in FY 2025-26. FY 2026-27?", to: "C", why: "Not more than 182 days in the preceding year, so the basic test fails, though he now lives here." },
      { text: "Tomas, a German tourist on a fixed 6-month visit, stayed 200 days in India last financial year.", to: "B", why: "He came for a purpose other than a job, business or an uncertain stay: excluded." },
      { text: "The Nairobi branch of an Indian company.", to: "A", why: "An office outside India owned or controlled by a person resident in India is resident in India." },
      { text: "A company incorporated in Mumbai whose directors all live abroad.", to: "A", why: "Any body corporate registered or incorporated in India is resident in India." },
    ],
    caption: "Section 2(v): a person is resident in India if he resided here for more than 182 days in the preceding financial year, unless a purpose test excludes him: he has gone abroad for a job, business or an uncertain stay, or he came here for something other than a job, business or an uncertain stay. The purpose test works at once (Arjun is non-resident from the day he leaves), while the day count looks only at last year (Ravi, back for good, is outside India for FY 2026-27). Companies incorporated in India, and their offices abroad, are resident.",
  },
};
