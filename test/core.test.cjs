/* node --test : one block per way this tool could mislead its user (README "How it avoids a wrong answer"). */
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../assets/core.js");
const R = require("../assets/rules.js");

const TODAY = "2026-12-29";
const NOW = "2026-12-29T10:00:00.000Z";

/* ---------- risk 1: the wrong law, a draft or an advisory model shown as binding ---------- */
test("risk 1: every figure names its section and a known source; unknown figures stay null, never borrowed from another state", () => {
  for (const [code, st] of Object.entries(R.STATES)) {
    assert.ok(R.SOURCES[st.src], code + " law source");
    assert.ok(R.STATUS_LABEL[st.status], code + " status");
    for (const f of st.figures) {
      assert.ok(R.SOURCES[f.src], `${code}.${f.id} source`);
      assert.ok(f.ref && f.ref.length > 1, `${code}.${f.id} ref`);
      assert.ok(f.value === null || Number.isInteger(f.value), `${code}.${f.id} is an integer or null`);
    }
  }
  assert.equal(C.figValue("RJ", "regFee"), null);
  assert.equal(C.figValue("OTHER", "threshold"), null);
  assert.equal(C.state("MH").status, "draft");
  assert.equal(C.state("OTHER").status, "advisory");
  assert.equal(C.state("JH").status, "in-force");
  assert.equal(C.state("RJ").status, "start-unconfirmed");
  // figures read from the Acts themselves
  assert.equal(C.figValue("RJ", "threshold"), 100);
  assert.equal(C.figValue("JH", "threshold"), 50);
  assert.equal(C.figValue("RJ", "penalty2"), 20000000); // Rs 2,00,000
  assert.equal(C.figValue("HR", "penalty1"), 2500000); // Rs 25,000
  assert.equal(C.figValue("JH", "validityYears"), 5);
  assert.equal(C.state("RJ").age, null, "no under-16 bar in the final Rajasthan Act");
  assert.equal(C.state("HR").age, null);
});

test("risk 1: output stays DRAFT until each figure is confirmed; a draft or advisory law stays DRAFT even then", () => {
  const confirms = {};
  let d = C.draftStatus("RJ", confirms);
  assert.equal(d.draft, true);
  assert.ok(d.unconfirmed.length > 5);
  assert.ok(d.missing.some((f) => f.id === "regFee"), "missing figures listed, not hidden");
  for (const f of C.state("RJ").figures) if (f.value != null) confirms[C.confirmKey("RJ", f)] = true;
  d = C.draftStatus("RJ", confirms);
  assert.equal(d.draft, false);
  // a changed value in the data file needs a new confirmation
  assert.notEqual(C.confirmKey("RJ", { id: "threshold", value: 100 }), C.confirmKey("RJ", { id: "threshold", value: 50 }));
  for (const code of ["MH", "OTHER"]) {
    const all = {};
    for (const f of C.state(code).figures) if (f.value != null) all[C.confirmKey(code, f)] = true;
    assert.equal(C.draftStatus(code, all).draft, true, code);
  }
});

test("risk 1: policy clauses say what each rests on, and never call a draft or advisory rule required", () => {
  for (const code of Object.keys(R.STATES)) {
    const p = C.policies(code, {});
    for (const s of p.sections) for (const c of s.clauses) {
      assert.ok(c.basis.text.length > 10, code + " basis");
      if (code === "MH" || code === "OTHER") assert.notEqual(c.basis.kind === "req" && !/CCPA/.test(c.basis.text), true, code + ": " + c.text);
    }
  }
  const rj = C.policies("RJ", {}).sections.find((s) => s.id === "refund").clauses;
  assert.ok(rj.some((c) => /four equal instalments/.test(c.text) && /Rajasthan Act 2025 s\.6\(2\)\(d\)/.test(c.basis.text)));
  const hr = C.policies("HR", {}).sections.find((s) => s.id === "refund").clauses;
  assert.ok(!hr.some((c) => /instalments/.test(c.text)), "a Rajasthan-only clause is not printed for Haryana");
  const jhRefund = C.policies("JH", {}).sections.find((s) => s.id === "refund").clauses.find((c) => /pro rata/.test(c.text));
  assert.match(jhRefund.basis.text, /centre's choice/);
  const jhHours = C.policies("JH", {}).sections.find((s) => s.id === "wellbeing").clauses;
  assert.ok(jhHours.some((c) => /06:00 and 21:00/.test(c.text)));
  assert.ok(!jhHours.some((c) => /5 hours/.test(c.text) && /Required/.test(c.basis.text)), "5 hours a day is not a Jharkhand requirement");
});

test("risk 1: blanks in the policies are listed, not printed as if filled; the law's refund period wins over a typed one", () => {
  const p = C.policies("RJ", { refundDays: 30 });
  const refund = p.sections[0].clauses.find((c) => /pro rata/.test(c.text));
  assert.match(refund.text, /within 10 days/);
  assert.ok(p.gaps.includes("[counsellor's name]"));
  const own = C.policies("JH", { refundDays: 7 });
  assert.match(own.sections[0].clauses.find((c) => /pro rata/.test(c.text)).text, /within 7 days/);
  const none = C.policies("JH", {});
  assert.ok(none.gaps.includes("[refund period in days]"));
});

/* ---------- risk 2: a falsely reassuring "you do not need to register" ---------- */
test("risk 2: coverage at the boundary is 'more than', and the verdict always names its rule", () => {
  const at = C.coverage("RJ", { students: 100 });
  assert.equal(at.status, "below");
  assert.match(at.text, /one more admission/);
  assert.match(at.basis, /s\.2\(d\)/);
  assert.equal(C.coverage("RJ", { students: 101 }).status, "covered");
  assert.equal(C.coverage("JH", { students: 50 }).status, "below");
  assert.equal(C.coverage("JH", { students: 51 }).status, "covered");
  assert.equal(C.coverage("RJ", { students: null }).status, "unknown");
  assert.equal(C.coverage("OTHER", { students: 500 }).status, "unknown", "no confirmed threshold: never 'not covered'");
  assert.match(C.coverage("MH", { students: 30 }).headline, /if the draft becomes law/);
  assert.ok(C.coverage("RJ", { students: 101 }).notes.some((n) => /start date was not confirmed/.test(n)));
});

test("risk 2: Haryana covers competitive-exam coaching of any size; only individual home tuition up to 50 a day is excluded", () => {
  assert.equal(C.coverage("HR", { students: 10, competitive: true, homeTuition: false }).status, "covered");
  assert.equal(C.coverage("HR", { students: 50, competitive: true, homeTuition: true }).status, "below");
  assert.equal(C.coverage("HR", { students: 51, competitive: true, homeTuition: true }).status, "covered");
  assert.equal(C.coverage("HR", { students: 200, competitive: false }).status, "outside");
});

test("risk 2: a centre below the state threshold is still told about the advertisement rules", () => {
  assert.ok(C.coverage("RJ", { students: 80 }).notes.some((n) => /CCPA guidelines on coaching advertisements apply/.test(n)));
  assert.ok(C.coverage("RJ", { students: 40 }).notes.some((n) => /Consumer Protection Act, 2019/.test(n)));
});

/* ---------- risk 3: the age gate ---------- */
test("risk 3: age is completed years on the date of admission, exact at the birthday and on 29 February", () => {
  assert.equal(C.ageOn("2010-12-30", "2026-12-29"), 15);
  assert.equal(C.ageOn("2010-12-29", "2026-12-29"), 16);
  assert.equal(C.ageOn("2008-02-29", "2024-02-28"), 15);
  assert.equal(C.ageOn("2008-02-29", "2024-02-29"), 16);
  assert.equal(C.ageOn("2009-02-28", "2025-02-28"), 16);
  assert.equal(C.ageOn("2008-02-29", "2023-02-28"), 14); // common year: birthday counts from 1 Mar
  assert.equal(C.ageOn("2008-02-29", "2023-03-01"), 15);
});

test("risk 3: the advisory rule refuses under 16, Class 10 not passed, or not known; a missing date of birth is never 'allowed'", () => {
  const rule = C.gateRule("OTHER", false);
  const base = { name: "A", dob: "2010-12-30", admitted: "2026-12-29", secondary: "yes" };
  assert.equal(C.gate(rule, base, TODAY).decision, "refuse");
  assert.equal(C.gate(rule, Object.assign({}, base, { dob: "2010-12-29" }), TODAY).decision, "allow");
  assert.equal(C.gate(rule, Object.assign({}, base, { dob: "2010-12-29", secondary: "unknown" }), TODAY).decision, "refuse");
  assert.equal(C.gate(rule, Object.assign({}, base, { dob: "" }), TODAY).decision, "error");
  assert.equal(C.gate(rule, Object.assign({}, base, { admitted: "2026-12-30" }), TODAY).decision, "error", "no admission dated after today");
  assert.equal(C.gate(rule, Object.assign({}, base, { dob: "2027-01-01" }), TODAY).decision, "error");
});

test("risk 3: Jharkhand admits under 16 only on recorded written consent dated on or before admission", () => {
  const rule = C.gateRule("JH", false);
  assert.equal(rule.mode, "consent");
  const kid = { name: "B", dob: "2012-05-01", admitted: "2026-12-01", secondary: "no" };
  assert.equal(C.gate(rule, kid, TODAY).decision, "needs-consent");
  assert.equal(C.gate(rule, Object.assign({}, kid, { guardian: "C", consentDate: "2026-12-01" }), TODAY).decision, "allow-consent");
  assert.equal(C.gate(rule, Object.assign({}, kid, { guardian: "C", consentDate: "2026-12-02" }), TODAY).decision, "error");
  assert.equal(C.gate(rule, Object.assign({}, kid, { guardian: "", consentDate: "2026-12-01" }), TODAY).decision, "needs-consent");
});

test("risk 3: where the state has no age rule the 16-year gate is labelled the centre's own policy, and can be switched off", () => {
  const on = C.gateRule("RJ", true);
  assert.equal(on.source, "centre");
  assert.match(C.ruleLabel(on), /own policy, not a legal requirement/);
  assert.equal(C.gateRule("RJ", false), null);
  const g = C.gate(null, { name: "D", dob: "2012-01-01", admitted: "2026-12-01" }, TODAY);
  assert.equal(g.decision, "allow");
  assert.match(g.reasons[0], /No age rule applies/);
  assert.equal(C.gateRule("MH", true).minAge, 13);
  assert.match(C.ruleLabel(C.gateRule("MH", true)), /draft rule, not law/);
});

/* ---------- risk 4: the refund figure ---------- */
test("risk 4: refund in integer paise, pro rata by calendar days, rounding in the student's favour, worked by hand", () => {
  // 1 Apr 2026 to 31 Mar 2027 = 365 days; left 30 Sep 2026 = 183 days used.
  // used fee = 6,000,000 x 183 / 365 = 3,008,219.18 -> 3,008,219 paise (down); refund 2,991,781 = Rs 29,917.81
  const r = C.refund("RJ", { fee: "60,000", paid: "60000", hFee: "1,20,000", hPaid: "1,20,000", start: "2026-04-01", end: "2027-03-31", left: "2026-09-30" });
  assert.equal(r.ok, true);
  assert.equal(r.total, 365); assert.equal(r.used, 183);
  assert.equal(r.parts[0].usedFee, 3008219);
  assert.equal(r.parts[0].refund, 2991781);
  // hostel: 12,000,000 x 183 / 365 = 6,016,438.36 -> 6,016,438; refund 5,983,562
  assert.equal(r.parts[1].refund, 5983562);
  assert.equal(r.refund, 2991781 + 5983562);
  assert.equal(r.due, "2026-10-10");
  assert.equal(C.formatRupees(r.refund), "₹89,753.43");
});

test("risk 4: a zero refund says why; overpayment, an ended course and bad dates are refused", () => {
  const z = C.refund("RJ", { fee: "60000", paid: "20000", start: "2026-04-01", end: "2027-03-31", left: "2026-09-30" });
  assert.equal(z.refund, 0);
  assert.match(z.parts[0].why, /does not exceed the fee for the 183 days used/);
  assert.ok(z.notes.some((n) => /paid the full course fee/.test(n)));
  assert.equal(C.refund("RJ", { fee: "100", paid: "200", start: "2026-04-01", end: "2027-03-31", left: "2026-09-30" }).ok, false);
  assert.equal(C.refund("RJ", { fee: "100", paid: "100", start: "2026-04-01", end: "2027-03-31", left: "2027-03-31" }).ok, false);
  assert.equal(C.refund("RJ", { fee: "100", paid: "100", start: "2026-04-01", end: "2026-03-31", left: "2026-03-30" }).ok, false);
  const before = C.refund("RJ", { fee: "100", paid: "100", start: "2026-04-01", end: "2026-04-30", left: "2026-03-30" });
  assert.equal(before.refund, 10000, "left before the start: all of it back");
});

test("risk 4: a state with no refund formula says so and uses the centre's own period, or none", () => {
  const j = C.refund("JH", { fee: "1000", paid: "1000", start: "2026-04-01", end: "2026-04-10", left: "2026-04-05" });
  assert.equal(j.due, null);
  assert.match(j.dueText, /you have not set one/);
  assert.ok(j.notes.some((n) => /does not fix a refund formula/.test(n)));
  const k = C.refund("JH", { fee: "1000", paid: "1000", start: "2026-04-01", end: "2026-04-10", left: "2026-04-05", ownDays: "7" });
  assert.equal(k.due, "2026-04-12");
});

test("risk 4: commas only as well-formed thousands separators, and what the tool writes reads back", () => {
  assert.equal(C.parseRupees("1,00,000").value, 10000000);
  assert.equal(C.parseRupees("100,000").value, 10000000);
  assert.equal(C.parseRupees("₹ 12,345.5").value, 1234550);
  for (const bad of ["1,5", "1,00,00", "80,50", "1.234", "12 000", "-5", "1e5", "1,0000"]) assert.equal(C.parseRupees(bad).ok, false, bad);
  assert.match(C.parseRupees("1,5").error, /'1,5'/);
  assert.equal(C.parseRupees("").value, null);
  assert.equal(C.parseCount("1,200").value, 1200);
  assert.equal(C.parseCount("12.5").ok, false);
  for (const p of [0, 5, 10000000, 123456789, 99]) assert.equal(C.parseRupees(C.rupeesInput(p)).value, p);
});

/* ---------- risk 5: a register that can be rewritten ---------- */
function admit(log, data, at, rule) { const r = C.appendEntry(log, { kind: "admit", data }, rule === undefined ? C.gateRule("OTHER") : rule, at || NOW, TODAY); assert.equal(r.ok, true, JSON.stringify(r.errors)); return r.log; }
const S1 = { name: "Asha Rao", dob: "2009-06-01", admitted: "2026-12-01", course: "JEE 2027", secondary: "yes" };

test("risk 5: corrections are new entries; nothing is edited or deleted; the gate is applied again to a correction", () => {
  let log = admit([], S1);
  const under = C.appendEntry(log, { kind: "correct", target: 1, reason: "typo in DOB", data: Object.assign({}, S1, { dob: "2011-06-01" }) }, C.gateRule("OTHER"), NOW, TODAY);
  assert.equal(under.ok, false, "a correction cannot slip an under-age admission past the gate");
  const noReason = C.appendEntry(log, { kind: "correct", target: 1, reason: " ", data: S1 }, C.gateRule("OTHER"), NOW, TODAY);
  assert.equal(noReason.ok, false);
  const ok = C.appendEntry(log, { kind: "correct", target: 1, reason: "course name", data: Object.assign({}, S1, { course: "NEET 2027" }) }, C.gateRule("OTHER"), NOW, TODAY);
  assert.equal(ok.ok, true);
  assert.equal(ok.log.length, 2);
  assert.deepEqual(ok.log[0], log[0], "the original entry is untouched");
  const rows = C.replay(ok.log);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].data.course, "NEET 2027");
  assert.match(rows[0].notes[0], /Corrected by entry 2: course name/);
  const v = C.appendEntry(ok.log, { kind: "void", target: 1, reason: "entered twice" }, null, NOW, TODAY);
  assert.equal(C.replay(v.log)[0].status, "void");
  assert.equal(C.appendEntry(v.log, { kind: "correct", target: 1, reason: "x", data: S1 }, C.gateRule("OTHER"), NOW, TODAY).ok, false, "a struck-out entry cannot be revived");
});

test("risk 5: the rule an admission was judged under is stored inside the entry and does not change with the setting", () => {
  let log = admit([], { name: "E", dob: "2012-01-01", admitted: "2026-12-01", secondary: "no" }, NOW, null);
  const rows = C.replay(log);
  assert.equal(rows[0].gate.rule, null);
  assert.equal(rows[0].gate.decision, "allow");
  log = admit(log, S1, NOW, C.gateRule("RJ", true));
  assert.equal(C.replay(log)[1].gate.rule.source, "centre");
  assert.equal(C.replay(log)[1].gate.rule.minAge, 16);
});

test("risk 5: replay order — a correction recorded late gives the same register as one recorded at once", () => {
  const S2 = { name: "Ravi", dob: "2008-01-01", admitted: "2026-12-02", secondary: "yes" };
  let a = admit([], S1, "2026-12-29T10:00:00Z");
  a = C.appendEntry(a, { kind: "correct", target: 1, reason: "course", data: Object.assign({}, S1, { course: "X" }) }, C.gateRule("OTHER"), "2026-12-29T10:01:00Z", TODAY).log;
  a = admit(a, S2, "2026-12-29T10:02:00Z");
  let b = admit([], S1, "2026-12-29T10:00:00Z");
  b = admit(b, S2, "2026-12-29T10:01:00Z");
  b = C.appendEntry(b, { kind: "correct", target: 1, reason: "course", data: Object.assign({}, S1, { course: "X" }) }, C.gateRule("OTHER"), "2026-12-29T10:02:00Z", TODAY).log;
  const strip = (rows) => rows.map((r) => [r.no === 1 ? 1 : "r", r.data, r.status]);
  assert.deepEqual(strip(C.replay(a)), strip(C.replay(b)));
});

test("risk 5: recording time cannot go backwards, and a damaged or edited saved file is refused", () => {
  const log = admit([], S1, "2026-12-29T10:00:00Z");
  assert.equal(C.appendEntry(log, { kind: "admit", data: S1 }, C.gateRule("OTHER"), "2026-12-28T10:00:00Z", TODAY).ok, false);
  const st = C.emptyState(); st.log = log;
  const good = JSON.stringify(st);
  assert.equal(C.validateState(good).ok, true);
  assert.equal(C.validateState("").ok, false);
  assert.equal(C.validateState(good.slice(0, good.length - 5)).ok, false, "cut off");
  const renum = JSON.parse(good); renum.log[0].seq = 2;
  assert.equal(C.validateState(JSON.stringify(renum)).ok, false);
  const badState = JSON.parse(good); badState.centre.state = "ZZ";
  assert.equal(C.validateState(JSON.stringify(badState)).ok, false);
  assert.equal(C.validateState('{"v":2}').ok, false);
});

test("risk 5: one student typed two ways is shown beside the new entry; CSV neutralises formulas and names no student in its header", () => {
  let log = admit([], S1);
  const rows = C.replay(log);
  assert.equal(C.lookalikes(rows, { name: "rao,  ASHA", dob: "2009-06-01" }).length, 1);
  assert.equal(C.lookalikes(rows, { name: "Asha Rao", dob: "2009-06-02" })[0].sameDob, false);
  assert.equal(C.lookalikes(rows, { name: "Asha Rani", dob: "2009-06-01" }).length, 0);
  assert.notEqual(C.normName("कमल"), C.normName("कमला"), "vowel signs are kept");
  log = admit(log, Object.assign({}, S1, { name: "=HYPERLINK(1)", dob: "2008-01-01" }));
  const csv = C.registerCsv(C.replay(log));
  assert.match(csv, /'=HYPERLINK\(1\)/);
  assert.equal(csv.split("\r\n")[0].includes("Asha"), false);
});

/* ---------- risk 6: deadlines, renewals and an empty checklist read as all clear ---------- */
test("risk 6: month arithmetic clamps to the month's end; deadlines come from the stated base date", () => {
  assert.equal(C.addMonths("2026-08-31", 6), "2027-02-28");
  assert.equal(C.addMonths("2027-08-31", 6), "2028-02-29");
  assert.equal(C.addMonths("2026-03-31", -1), "2026-02-28");
  assert.equal(C.addYears("2024-02-29", 3), "2027-02-28");
  assert.equal(C.addDays("2026-10-23", 90), "2027-01-21"); // MP: 90 days from the notification
  const mp = C.existingDeadline("MP", "");
  assert.equal(mp.date, "2027-01-21");
  const jh = C.existingDeadline("JH", "");
  assert.equal(jh.candidates.length, 2);
  assert.equal(jh.date, "2026-07-20", "the earlier of 20 Jan + 6 months and 2 Mar + 6 months");
  assert.equal(C.existingDeadline("RJ", "").status, "unknown");
  assert.equal(C.existingDeadline("RJ", "2026-11-30").date, "2027-02-28");
});

test("risk 6: renewal uses the printed expiry, or an estimate that says it is one", () => {
  const r = C.renewal("RJ", "", "2029-05-31");
  assert.equal(r.applyBy, "2029-03-31");
  assert.equal(r.estimated, false);
  const e = C.renewal("JH", "2026-08-31", "");
  assert.equal(e.expiry, "2031-08-31"); assert.equal(e.estimated, true);
  assert.equal(e.applyBy, "2031-02-28");
  assert.ok(e.text.some((t) => /ESTIMATED/.test(t)));
  const h = C.renewal("HR", "", "2029-09-01");
  assert.equal(h.applyBy, "2029-08-01");
  assert.ok(h.text.some((t) => /renewal runs for 1 year/.test(t)));
  assert.equal(C.renewal("MP", "", "2029-01-01").applyBy, null);
});

test("risk 6: the checklist marks overdue and unknown items and never says all clear while any is open", () => {
  const c = C.emptyState().centre;
  Object.assign(c, { state: "JH", existing: "yes", students: 1500 });
  const l = C.checklist("JH", c, {}, TODAY);
  const ap = l.items.find((i) => i.id === "apply-existing");
  assert.equal(ap.state, "overdue");
  assert.match(l.items.find((i) => i.id === "counsellor").text, /Engage 2 counsellors/);
  assert.ok(l.overdue >= 1);
  assert.doesNotMatch(l.summary, /Every item ticked/);
  const rj = C.checklist("RJ", Object.assign({}, c, { state: "RJ" }), {}, TODAY);
  assert.equal(rj.items.find((i) => i.id === "apply-existing").state, "unknown");
  const ticks = {}; for (const i of l.items) ticks["JH:" + i.id] = true;
  assert.match(C.checklist("JH", c, ticks, TODAY).summary, /your own record, not a check/);
});

test("risk 6: counsellors round up per 1000 and floor area converts square feet exactly", () => {
  assert.equal(C.counsellors("JH", 1000).need, 1);
  assert.equal(C.counsellors("JH", 1001).need, 2);
  assert.equal(C.counsellors("JH", 10).need, 1);
  assert.equal(C.counsellors("HR", 10).need, 1);
  assert.equal(C.area("RJ", 60, 6000, "sqm").status, "ok");
  assert.equal(C.area("RJ", 61, 6000, "sqm").status, "short");
  // 646 sq ft = 60.0153... sq m: enough for 60, not 61
  assert.equal(C.area("RJ", 60, 64600, "sqft").status, "ok");
  assert.equal(C.area("RJ", 61, 64600, "sqft").status, "short");
  assert.equal(C.area("RJ", 60, 64500, "sqft").status, "short"); // 59.92 sq m
  assert.equal(C.area("HR", 60, 6000, "sqm").status, "none");
});

test("documents: each state lists its documents with sections; the undertaking is filled from the centre's details", () => {
  const d = C.documents("RJ", { proprietor: "P. Sharma", centre: "Bright Classes" });
  assert.ok(d.items.every((i) => i.ref));
  assert.match(d.undertaking.intro, /P\. Sharma, proprietor of Bright Classes/);
  assert.equal(d.gaps.length, 0);
  assert.ok(C.documents("RJ", {}).gaps.includes("[proprietor's name]"));
  assert.equal(C.documents("HR", {}).undertaking, null);
  assert.ok(C.documents("JH", {}).undertaking.lines.some((l) => /written informed consent/.test(l)));
});

/* ---------- found in review ---------- */
test("review: a tick for one renewal does not mark the next renewal done", () => {
  const c = Object.assign(C.emptyState().centre, { state: "JH", existing: "no", expiry: "2027-03-01" });
  const first = C.checklist("JH", c, {}, TODAY).items.find((i) => /^renew/.test(i.id));
  assert.equal(first.state, "overdue"); // apply by 1 Sep 2026
  const ticks = { ["JH:" + first.id]: true };
  assert.equal(C.checklist("JH", c, ticks, TODAY).items.find((i) => /^renew/.test(i.id)).state, "done");
  c.expiry = "2032-03-01"; // renewed: the new certificate's expiry is entered
  const next = C.checklist("JH", c, ticks, "2031-12-29").items.find((i) => /^renew/.test(i.id));
  assert.equal(next.state, "overdue", "the next renewal, due by 1 Sep 2031, must not read as done");
});

test("review: a ticked state checklist item stays with its own wording when the list changes", () => {
  const c = Object.assign(C.emptyState().centre, { state: "RJ", existing: "no" });
  const fire = C.checklist("RJ", c, {}, TODAY).items.find((i) => /Fire and Building Safety/.test(i.text));
  const ticks = { ["RJ:" + fire.id]: true };
  const saved = R.STATES.RJ.checklist;
  try {
    R.STATES.RJ.checklist = [["A new item added at the top by a rules update", "s.1"]].concat(saved);
    const items = C.checklist("RJ", c, ticks, TODAY).items;
    assert.equal(items.find((i) => /A new item/.test(i.text)).state, "open");
    assert.equal(items.find((i) => /Fire and Building Safety/.test(i.text)).state, "done");
    assert.equal(items.filter((i) => i.state === "done").length, 1);
  } finally { R.STATES.RJ.checklist = saved; }
});

test("review: a consent dated before the student was born is refused", () => {
  const g = C.gate(C.gateRule("JH", true), { name: "A", dob: "2011-03-10", admitted: "2026-12-28", secondary: "no", guardian: "P", consentDate: "1900-01-01" }, TODAY);
  assert.equal(g.decision, "error");
  assert.ok(g.errors.some((e) => /before the student's date of birth/.test(e)));
});

test("review: the page and README do not claim no delete path while Clear everything and Import replace the register", () => {
  const fs = require("node:fs"), path = require("node:path");
  for (const f of ["index.html", "README.md"]) {
    const text = fs.readFileSync(path.join(__dirname, "..", f), "utf8");
    assert.doesNotMatch(text, /never edited or deleted|no edit and no delete/, f);
    assert.match(text, /replace the whole register/, f);
  }
});
