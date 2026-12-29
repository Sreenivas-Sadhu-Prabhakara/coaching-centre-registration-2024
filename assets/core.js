/* coaching-centre-registration-2024 — pure logic. No DOM, no network.
   Loaded as window.Core in the page and as a CommonJS module by node --test.
   Money is integer paise. Dates are "YYYY-MM-DD" strings, computed in UTC so no time zone moves a day. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./rules.js"));
  else root.Core = factory(root.Rules);
})(typeof self !== "undefined" ? self : this, function (R) {
  "use strict";

  var SHORT = { RJ: "Rajasthan Act 2025", JH: "Jharkhand Act 2025", HR: "Haryana Act 2024", MP: "MP Rules 2026 (as reported)", MH: "Maharashtra draft 2026", OTHER: "2024 central guidelines" };

  function state(code) { return Object.prototype.hasOwnProperty.call(R.STATES, code) ? R.STATES[code] : null; }
  function fig(code, id) {
    var st = state(code); if (!st) return null;
    for (var i = 0; i < st.figures.length; i++) if (st.figures[i].id === id) return st.figures[i];
    return null;
  }
  function figValue(code, id) { var x = fig(code, id); return x ? x.value : null; }

  /* ---------- numbers: a comma only as a well-formed thousands separator (Indian 1,00,000 or 100,000) ---------- */
  var INDIAN = /^\d{1,2}(,\d{2})*,\d{3}$/, INTL = /^\d{1,3}(,\d{3})+$/, PLAIN = /^\d+$/;
  function parseScaled(text, places, what) {
    var raw = String(text == null ? "" : text), s = raw.trim().replace(/^(₹|rs\.?)\s*/i, "");
    if (s === "") return { ok: true, value: null };
    var m = /^([\d,]+)(?:\.(\d+))?$/.exec(s);
    var bad = { ok: false, error: what + ": '" + raw.trim() + "' is not a number this tool can read. Type digits, with commas only between groups (1,00,000 or 100,000)" + (places ? " and at most " + places + " decimal places" : " and no decimals") + "." };
    if (!m) return bad;
    var int = m[1], dec = m[2] || "";
    if (!(PLAIN.test(int) || INDIAN.test(int) || INTL.test(int))) return bad;
    if (dec.length > places) return bad;
    var digits = int.replace(/,/g, "");
    if (digits.length > 13) return { ok: false, error: what + ": '" + raw.trim() + "' is too large." };
    while (dec.length < places) dec += "0";
    return { ok: true, value: Number(digits + dec) };
  }
  function parseRupees(text, what) { return parseScaled(text, 2, what || "Amount"); }
  function parseCount(text, what) { return parseScaled(text, 0, what || "Count"); }
  function parseArea(text, what) { return parseScaled(text, 2, what || "Area"); }
  function groupIndian(digits) {
    if (digits.length <= 3) return digits;
    var last = digits.slice(-3), rest = digits.slice(0, -3), out = [];
    while (rest.length > 2) { out.unshift(rest.slice(-2)); rest = rest.slice(0, -2); }
    if (rest) out.unshift(rest);
    return out.join(",") + "," + last;
  }
  function formatRupees(paise) {
    if (paise == null) return "not known";
    var neg = paise < 0, p = Math.abs(paise), r = Math.floor(p / 100), c = p % 100;
    return (neg ? "-" : "") + "₹" + groupIndian(String(r)) + "." + (c < 10 ? "0" : "") + c;
  }
  /* What the tool writes back into an input must read back through the same parser. */
  function rupeesInput(paise) { return paise == null ? "" : formatRupees(paise).replace("₹", ""); }

  /* ---------- dates ---------- */
  function parts(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > dim(y, mo) || y < 1900 || y > 2200) return null;
    return { y: y, m: mo, d: d };
  }
  function dim(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  function iso(y, m, d) { return y + "-" + (m < 10 ? "0" : "") + m + "-" + (d < 10 ? "0" : "") + d; }
  function validDate(s) { return parts(s) != null; }
  function addDays(s, n) { var p = parts(s), t = new Date(Date.UTC(p.y, p.m - 1, p.d + n)); return iso(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); }
  /* Same day N months later; the month's last day when that month is shorter (31 Aug + 6 months = 28 or 29 Feb). */
  function addMonths(s, n) {
    var p = parts(s), k = p.y * 12 + (p.m - 1) + n, y = Math.floor(k / 12), m = (k % 12) + 1;
    return iso(y, m, Math.min(p.d, dim(y, m)));
  }
  function addYears(s, n) { return addMonths(s, 12 * n); }
  function daysFrom(a, b) { var x = parts(a), y = parts(b); return Math.round((Date.UTC(y.y, y.m - 1, y.d) - Date.UTC(x.y, x.m - 1, x.d)) / 86400000); }
  function todayISO(now) { var d = now || new Date(); return iso(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
  function nice(s) {
    var p = parts(s); if (!p) return "not known";
    return p.d + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][p.m - 1] + " " + p.y;
  }
  /* Completed years on a date. Born 29 Feb: in a common year the birthday counts from 1 Mar (the stricter reading). */
  function ageOn(dob, on) {
    var b = parts(dob), o = parts(on); if (!b || !o) return null;
    var a = o.y - b.y;
    if (o.m < b.m || (o.m === b.m && o.d < b.d)) a--;
    return a;
  }

  /* ---------- 1. does the state's law cover this centre? ---------- */
  function statusLabel(code) { var st = state(code); return st ? R.STATUS_LABEL[st.status] : ""; }
  function coverage(code, inp) {
    var st = state(code);
    if (!st) return { status: "nostate", headline: "Choose your state first", text: "The law that applies depends on the state. Nothing is shown until you choose one.", notes: [] };
    var c = st.coverage, n = inp && inp.students != null ? inp.students : null, notes = [];
    var basis = SHORT[code] + " " + c.ref + " (" + statusLabel(code) + ")";
    var res;
    if (c.mode === "unknown") {
      res = { status: "unknown", headline: "Not known from this tool", text: "The size at which the 2024 central guidelines apply was not confirmed, and they are advisory. Your own state's law decides: find it before you rely on anything here." };
    } else if (n == null) {
      res = { status: "unknown", headline: "Enter the number of students", text: "The answer depends on how many students this branch coaches. Covered: " + c.text + "." };
    } else if (c.mode === "haryana") {
      if (!inp.competitive) res = { status: "outside", headline: "Outside the Act's definition as written, check the Rules", text: "The Haryana Act defines a private coaching institute as one giving a study programme for competitive examinations. You said this branch does not. Check the Rules of 2026 and the District Authority before you treat it as outside." };
      else if (inp.homeTuition && n <= c.n) res = { status: "below", headline: "Excluded as individual home tuition (" + n + " of up to " + c.n + " students a day)", text: "The Act excludes individual home tuitions of up to fifty students a day. More than " + c.n + ", or anything other than individual home tuition, is covered." };
      else res = { status: "covered", headline: "Covered: register with the District Authority", text: "Covered: " + c.text + "." };
    } else if (n > c.n) {
      res = { status: "covered", headline: "Covered: " + n + " students is more than " + c.n, text: "Covered: " + c.text + "." };
    } else {
      res = { status: "below", headline: "Not above the count: " + n + " students is not more than " + c.n, text: "The law covers " + c.text + ". At exactly " + c.n + " students a centre is not yet covered; one more admission and it is." };
    }
    if (res.status === "covered" || res.status === "below") notes.push("Count every student enrolled at this branch, in every batch and mode. The law does not say whether the count is of students at one time or over a year; if in doubt, use the larger figure. " + st.branches);
    if (res.status === "covered" && st.status === "draft") res.headline = "Would be covered if the draft becomes law (" + n + " is more than " + c.n + ")";
    if (res.status === "covered" && st.status === "start-unconfirmed") notes.push("The Act's start date was not confirmed by this tool: registration is due from the date the State Government notifies.");
    if (res.status === "covered" && st.status === "reported") notes.push("This comes from a news report of the Rules; confirm on the state portal.");
    notes.push(n != null && n > R.CCPA.aboveStudents ? "Above 50 students the CCPA guidelines on coaching advertisements apply to you, in every state." : R.CCPA.small);
    res.basis = basis; res.notes = notes;
    return res;
  }

  /* ---------- 2. the age gate for the admission register ---------- */
  function gateRule(code, centrePolicy) {
    var st = state(code); if (!st) return null;
    if (st.age) return { state: code, minAge: st.age.minAge, needSecondary: st.age.needSecondary, mode: st.age.mode, ref: st.age.ref, text: st.age.text, source: st.status === "in-force" || st.status === "start-unconfirmed" ? "law" : st.status, law: SHORT[code] };
    if (!centrePolicy) return null;
    var p = R.CENTRE_AGE_POLICY;
    return { state: code, minAge: p.minAge, needSecondary: p.needSecondary, mode: p.mode, ref: p.ref, text: p.text, source: "centre", law: "centre policy" };
  }
  function ruleLabel(rule) {
    if (!rule) return "No age rule";
    var src = { law: "required by " + rule.law, draft: "draft rule, not law", advisory: "advisory 2024 central guidelines, not binding", reported: "as reported", centre: "this centre's own policy, not a legal requirement in this state" }[rule.source];
    return "Under " + rule.minAge + (rule.needSecondary ? " or Class 10 not passed" : "") + ": " + (rule.mode === "consent" ? "only with written parental consent" : "not admitted") + " (" + src + (rule.source === "centre" ? "" : ", " + rule.ref) + ")";
  }
  function cleanStudent(d) {
    d = d || {};
    return { name: String(d.name || "").trim(), dob: String(d.dob || ""), admitted: String(d.admitted || ""), course: String(d.course || "").trim(),
      secondary: ["yes", "no", "unknown"].indexOf(d.secondary) >= 0 ? d.secondary : "unknown", guardian: String(d.guardian || "").trim(), consentDate: String(d.consentDate || "") };
  }
  function gate(rule, raw, today) {
    var d = cleanStudent(raw), errors = [], reasons = [];
    if (!d.name) errors.push("Type the student's name.");
    if (!validDate(d.dob)) errors.push("Enter the date of birth: without it the age cannot be checked, so the admission is not recorded.");
    if (!validDate(d.admitted)) errors.push("Enter the date of admission.");
    if (validDate(d.admitted) && d.admitted > today) errors.push("The date of admission (" + nice(d.admitted) + ") is after today (" + nice(today) + "). Record an admission on or after the day it happens.");
    if (validDate(d.dob) && validDate(d.admitted) && d.dob >= d.admitted) errors.push("The date of birth is not before the date of admission.");
    if (d.consentDate && !validDate(d.consentDate)) errors.push("The consent date is not a date.");
    if (validDate(d.consentDate) && validDate(d.dob) && d.consentDate < d.dob) errors.push("The consent date (" + nice(d.consentDate) + ") is before the student's date of birth: check both dates.");
    if (validDate(d.consentDate) && validDate(d.admitted) && d.consentDate > d.admitted) errors.push("Consent dated after the admission does not cover it: consent must be given on or before the date of admission.");
    if (errors.length) return { decision: "error", ok: false, age: null, reasons: [], errors: errors };
    var age = ageOn(d.dob, d.admitted);
    if (!rule) return { decision: "allow", ok: true, age: age, reasons: ["No age rule applies: this state's law, as far as this tool found, has none, and the centre's own policy is off."], errors: [] };
    var under = age < rule.minAge, noSec = rule.needSecondary && d.secondary !== "yes";
    if (under) reasons.push("Age " + age + " on the date of admission, below " + rule.minAge + ".");
    if (noSec) reasons.push(d.secondary === "no" ? "Has not passed the secondary school (Class 10) examination." : "Not known whether the Class 10 examination is passed, so it is treated as not passed.");
    if (!under && !noSec) return { decision: "allow", ok: true, age: age, reasons: ["Age " + age + " on the date of admission" + (rule.needSecondary ? ", Class 10 passed" : "") + ": the rule is met."], errors: [] };
    if (rule.mode === "consent") {
      if (d.guardian && validDate(d.consentDate)) return { decision: "allow-consent", ok: true, age: age, reasons: reasons.concat(["Admitted on the written informed consent of " + d.guardian + " dated " + nice(d.consentDate) + ". Keep the signed consent on file."]), errors: [] };
      return { decision: "needs-consent", ok: false, age: age, reasons: reasons.concat(["Not recorded: this rule allows it only with the explicit written informed consent of a parent or guardian. Enter the guardian's name and the date of the signed consent."]), errors: [] };
    }
    return { decision: "refuse", ok: false, age: age, reasons: reasons.concat(["Not admitted under: " + rule.text]), errors: [] };
  }

  /* ---------- 3. the admission register: append-only, corrections are new entries ---------- */
  var KINDS = ["admit", "correct", "void"];
  function normName(s) {
    return String(s || "").normalize("NFKC").toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).sort().join(" ");
  }
  function replay(log) {
    var rows = {}, order = [];
    (log || []).forEach(function (e) {
      if (e.kind === "admit") { rows[e.seq] = { no: e.seq, data: e.data, gate: e.gate, status: "current", versions: [e.seq], firstRecorded: e.recordedAt, lastRecorded: e.recordedAt, notes: [] }; order.push(e.seq); }
      else if (rows[e.target]) {
        var r = rows[e.target];
        if (e.kind === "correct") { r.data = e.data; r.gate = e.gate; r.versions.push(e.seq); r.lastRecorded = e.recordedAt; r.notes.push("Corrected by entry " + e.seq + ": " + e.reason); }
        else { r.status = "void"; r.versions.push(e.seq); r.lastRecorded = e.recordedAt; r.notes.push("Struck out by entry " + e.seq + ": " + e.reason); }
      }
    });
    return order.map(function (k) { return rows[k]; });
  }
  function appendEntry(log, inp, rule, nowStamp, today) {
    log = log || [];
    var errors = [], last = log.length ? log[log.length - 1] : null, kind = inp.kind, rows = replay(log), target = null;
    if (KINDS.indexOf(kind) < 0) return { ok: false, errors: ["Unknown kind of entry."] };
    if (last && nowStamp < last.recordedAt) return { ok: false, errors: ["This device's clock reads earlier than the last entry (" + last.recordedAt + "). Fix the clock: entries cannot be recorded back in time."] };
    if (kind !== "admit") {
      rows.forEach(function (r) { if (String(r.no) === String(inp.target)) target = r; });
      if (!target) errors.push("Choose the entry to correct or strike out.");
      else if (target.status === "void") errors.push("Entry " + target.no + " is already struck out.");
      if (!String(inp.reason || "").trim()) errors.push("Give the reason: it stays in the register next to the change.");
    }
    var entry = { seq: log.length + 1, kind: kind, recordedAt: nowStamp };
    if (kind !== "admit" && target) { entry.target = target.no; entry.reason = String(inp.reason).trim(); }
    if (kind !== "void") {
      var g = gate(rule, inp.data, today);
      if (!g.ok) return { ok: false, errors: errors.concat(g.errors, g.decision === "error" ? [] : g.reasons), gate: g };
      entry.data = cleanStudent(inp.data);
      entry.gate = { rule: rule ? JSON.parse(JSON.stringify(rule)) : null, decision: g.decision, age: g.age, reasons: g.reasons };
    }
    if (errors.length) return { ok: false, errors: errors };
    return { ok: true, log: log.concat([entry]), entry: entry };
  }
  function lookalikes(rows, data, exceptNo) {
    var n = normName(data && data.name); if (!n) return [];
    return rows.filter(function (r) { return r.no !== exceptNo && r.status !== "void" && normName(r.data.name) === n; })
      .map(function (r) { return { no: r.no, name: r.data.name, dob: r.data.dob, sameDob: r.data.dob === data.dob }; });
  }
  function csvCell(v) {
    var s = String(v == null ? "" : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // a cell a spreadsheet would run as a formula
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function registerCsv(rows) {
    var head = ["Entry no", "Status", "Student", "Date of birth", "Date of admission", "Age on admission", "Course or batch", "Class 10 passed", "Parent or guardian", "Consent dated", "Age rule applied", "Gate result", "First recorded", "Last changed", "History"];
    var lines = [head.map(csvCell).join(",")];
    rows.forEach(function (r) {
      lines.push([r.no, r.status === "void" ? "struck out" : "current", r.data.name, r.data.dob, r.data.admitted, r.gate.age, r.data.course, r.data.secondary, r.data.guardian, r.data.consentDate,
        ruleLabel(r.gate.rule), r.gate.decision, r.firstRecorded, r.lastRecorded, r.notes.join(" | ")].map(csvCell).join(","));
    });
    return lines.join("\r\n") + "\r\n";
  }

  /* ---------- 4. refund on leaving midway ---------- */
  function refund(code, inp) {
    var st = state(code), errors = [];
    if (!st) return { ok: false, errors: ["Choose your state first."] };
    var p = {};
    [["fee", "Course fee"], ["paid", "Course fee paid"], ["hFee", "Hostel and mess fee"], ["hPaid", "Hostel and mess fee paid"]].forEach(function (k) {
      var r = parseRupees(inp[k[0]], k[1]); if (!r.ok) errors.push(r.error); else p[k[0]] = r.value;
    });
    if (!validDate(inp.start)) errors.push("Enter the course start date.");
    if (!validDate(inp.end)) errors.push("Enter the course end date.");
    if (!validDate(inp.left)) errors.push("Enter the date the student left (the date of the written request to leave).");
    if (errors.length) return { ok: false, errors: errors };
    if (inp.end < inp.start) return { ok: false, errors: ["The course ends before it starts."] };
    if (inp.left >= inp.end) return { ok: false, errors: ["The student left on or after the last day of the course: no period remains to refund pro rata."] };
    if (p.fee == null || p.paid == null) return { ok: false, errors: ["Enter the course fee and the amount paid."] };
    var total = daysFrom(inp.start, inp.end) + 1, used = inp.left < inp.start ? 0 : daysFrom(inp.start, inp.left) + 1;
    function part(label, fee, paid) {
      if (fee == null && paid == null) return null;
      if (fee == null || paid == null) return { error: label + ": enter both the fee and the amount paid." };
      if (paid > fee) return { error: label + ": paid (" + formatRupees(paid) + ") is more than the fee (" + formatRupees(fee) + "). Refund the excess separately and enter the fee correctly." };
      var usedFee = Number(BigInt(fee) * BigInt(used) / BigInt(total)); // rounded down to the paisa: rounding favours the student
      var back = Math.max(0, paid - usedFee);
      return { label: label, fee: fee, paid: paid, usedFee: usedFee, refund: back,
        why: back === 0 ? "Nothing is due: the amount paid (" + formatRupees(paid) + ") does not exceed the fee for the " + used + " days used (" + formatRupees(usedFee) + ")." : formatRupees(paid) + " paid − " + formatRupees(usedFee) + " for " + used + " of " + total + " days = " + formatRupees(back) + "." };
    }
    var parts2 = [part("Course fee", p.fee, p.paid), part("Hostel and mess", p.hFee, p.hPaid)].filter(Boolean);
    var bad = parts2.filter(function (x) { return x.error; }).map(function (x) { return x.error; });
    if (bad.length) return { ok: false, errors: bad };
    var lawDays = st.refund.prorata ? figValue(code, "refundDays") : null, own = parseCount(inp.ownDays, "Refund period"), notes = [];
    if (!own.ok) return { ok: false, errors: [own.error] };
    var days = lawDays != null ? lawDays : own.value;
    if (p.paid < p.fee && st.refund.prorata) notes.push("The " + SHORT[code] + " rule is written for a student who paid the full course fee. For a student paying in instalments the tool refunds what was paid beyond the fee for the days used; check your state's rules for that case.");
    if (!st.refund.prorata) notes.push(st.refund.text + " The figure above uses this tool's pro-rata-by-calendar-days basis; your published policy must say the same, or the figure does not apply.");
    notes.push("Pro rata by calendar days, counting the day the student left as used. The law says 'pro rata' without fixing days, classes or months.");
    var due = days != null ? addDays(inp.left, days) : null;
    return { ok: true, total: total, used: used, remaining: total - used, parts: parts2,
      refund: parts2.reduce(function (a, x) { return a + x.refund; }, 0), due: due,
      dueText: lawDays != null ? "Within " + days + " days (" + SHORT[code] + " " + st.refund.ref + "): by " + nice(due) + ", counting from the day the student left. The law does not say from which day the " + days + " days run; paying earlier is safe."
        : due ? "Within " + days + " days, the period in your own policy (no refund period was found in " + SHORT[code] + "): by " + nice(due) + "."
        : "No refund period was found in " + SHORT[code] + ", and you have not set one in your policy (Centre tab).",
      notes: notes };
  }

  /* ---------- 5. counsellors and floor area ---------- */
  function counsellors(code, students) {
    var st = state(code); if (!st) return null;
    var c = st.counsellor;
    if (c.mode === "per") {
      if (students == null) return { need: null, text: "Enter the number of students. " + c.text, ref: c.ref };
      var need = Math.max(1, Math.ceil(students / c.per));
      return { need: need, text: need + " certified counsellor" + (need > 1 ? "s" : "") + " for " + students + " students (at least one per " + c.per + ", rounded up). " + c.text, ref: c.ref };
    }
    if (c.mode === "fulltime") return { need: 1, text: "At least 1 full-time counsellor. " + c.text, ref: c.ref };
    return { need: null, text: c.text, ref: c.ref };
  }
  function area(code, batch, areaH, unit) {
    var per = figValue(code, "areaPerStudent"), f0 = fig(code, "areaPerStudent");
    if (per == null) return { status: "none", text: "No floor-area rule was found for this state; check its rules." };
    if (batch == null || areaH == null) return { status: "unknown", text: "Enter the largest class size and the classroom area to check " + per + " sq m per student (" + f0.ref + ")." };
    if (unit !== "sqm" && unit !== "sqft") return { status: "unknown", text: "Choose the unit of the area." };
    // in hundredths of a square metre; 1 sq ft = 0.09290304 sq m exactly
    var sqmH = unit === "sqm" ? BigInt(areaH) : BigInt(areaH) * 9290304n / 100000000n;
    var need = BigInt(batch) * BigInt(per) * 100n, fits = Number(sqmH / (BigInt(per) * 100n));
    var shown = (Number(sqmH) / 100).toFixed(2);
    return { status: sqmH >= need ? "ok" : "short", fits: fits,
      text: (sqmH >= need ? "Enough: " : "Too small: ") + shown + " sq m for " + batch + " students needs at least " + batch * per + " sq m (" + per + " sq m each, " + SHORT[code] + " " + f0.ref + "). This room holds at most " + fits + " students." + (unit === "sqft" ? " Converted from square feet at 1 sq ft = 0.09290304 sq m, rounded down." : "") };
  }

  /* ---------- 6. deadlines ---------- */
  function existingDeadline(code, fromDate) {
    var st = state(code); if (!st) return null;
    var e = st.existing, add = function (d) { return e.months != null ? addMonths(d, e.months) : addDays(d, e.days); };
    var span = e.months != null ? e.months + " months" : e.days + " days";
    if (validDate(fromDate)) return { status: "date", date: add(fromDate), text: "Apply within " + span + " of " + e.fromLabel + " (" + SHORT[code] + " " + e.ref + "): " + nice(fromDate) + " + " + span + " = " + nice(add(fromDate)) + ".", candidates: [] };
    if (e.fromDates.length) {
      var c = e.fromDates.map(function (x) { return { from: x[0], label: x[1], date: add(x[0]) }; });
      var earliest = c.reduce(function (a, b) { return b.date < a.date ? b : a; });
      return { status: "date", date: earliest.date, candidates: c,
        text: "Apply within " + span + " of " + e.fromLabel + " (" + SHORT[code] + " " + e.ref + "). " + c.map(function (x) { return "From the " + x.label + " (" + nice(x.from) + "): " + nice(x.date); }).join("; ") + "." + (c.length > 1 ? " The tool uses the earlier date, " + nice(earliest.date) + "." : "") };
    }
    return { status: "unknown", date: null, candidates: [], text: "Not known: " + span + " from " + e.fromLabel + ", and this tool does not know that date. Enter it from the gazette notification." };
  }
  function renewal(code, issue, expiry) {
    var st = state(code); if (!st) return null;
    var r = st.renewal, out = { expiry: null, estimated: false, applyBy: null, text: [] };
    if (validDate(expiry)) out.expiry = expiry;
    else if (validDate(issue) && r.validityYears) { out.expiry = addYears(issue, r.validityYears); out.estimated = true; out.text.push("Expiry ESTIMATED as " + nice(out.expiry) + " (" + r.validityYears + " years from issue); use the date printed on your certificate."); }
    else { out.text.push("Enter the expiry date printed on your registration certificate."); return out; }
    if (r.leadMonths != null) { out.applyBy = addMonths(out.expiry, -r.leadMonths); out.text.push("Apply for renewal by " + nice(out.applyBy) + ": " + r.leadMonths + " month" + (r.leadMonths > 1 ? "s" : "") + " before expiry (" + SHORT[code] + " " + r.ref + ")."); }
    else out.text.push("No renewal lead time was found for this state: apply well before " + nice(out.expiry) + ".");
    if (r.renewalYears != null && r.renewalYears !== r.validityYears) out.text.push("A renewal runs for " + r.renewalYears + " year" + (r.renewalYears > 1 ? "s" : "") + ", not " + r.validityYears + ".");
    return out;
  }

  /* ---------- 7. figures the operator must confirm before printing a final copy ---------- */
  function confirmKey(code, f0) { return code + ":" + f0.id + ":" + String(f0.value); }
  function draftStatus(code, confirms) {
    var st = state(code); if (!st) return { draft: true, unconfirmed: [], missing: [], reasons: ["No state chosen."] };
    var un = [], miss = [], reasons = [];
    st.figures.forEach(function (x) { if (x.value == null) miss.push(x); else if (!(confirms && confirms[confirmKey(code, x)])) un.push(x); });
    if (un.length) reasons.push(un.length + " figure" + (un.length > 1 ? "s" : "") + " not yet checked by you against the current rules");
    if (st.status === "draft") reasons.push("the law is a draft");
    if (st.status === "advisory") reasons.push("the 2024 central guidelines are advisory, and your own state's law was not checked");
    return { draft: reasons.length > 0, unconfirmed: un, missing: miss, reasons: reasons };
  }

  /* ---------- 8. documents, undertaking and policy pack ---------- */
  function fill(text, ctx, gaps) {
    return text.replace(/\[([a-z' ]+)\]|\{(\w+)\}/g, function (m, sq, key) {
      var k = key || { proprietor: "proprietor", centre: "centre" }[sq], v = ctx[k];
      if (v == null || String(v).trim() === "") { var g = "[" + (LABELS[k] || k) + "]"; if (gaps.indexOf(g) < 0) gaps.push(g); return g; }
      return String(v);
    });
  }
  var LABELS = { centre: "centre name", proprietor: "proprietor's name", address: "address", counsellor: "counsellor's name", counsellorHours: "counsellor's days and hours", weeklyOff: "weekly off day", maxBatch: "maximum students per batch", refundDays: "refund period in days", hours: "class hours", grievance: "grievance contact", website: "website address" };
  function documents(code, ctx) {
    var st = state(code), gaps = [];
    if (!st) return null;
    var u = st.undertaking ? { ref: st.undertaking.ref, intro: fill(st.undertaking.intro, ctx, gaps), lines: st.undertaking.lines.slice() } : null;
    return { law: st.law, authority: st.authority, items: st.documents.map(function (d) { return { text: d[0], ref: d[1] }; }), undertaking: u, gaps: gaps };
  }

  /* A clause: t = text, or { "*": default, XX: the wording for state XX }; b = its basis per state
     (RJ/JH/HR/MP/MH = that state's law, OTHER = the 2024 central guidelines, CCPA = the advertisement guidelines, own = the centre's own choice);
     only = shown only in these states. A clause with no basis for the chosen state is left out. */
  var POLICIES = [
    { id: "refund", title: "Fee and refund policy", clauses: [
      { t: "The fee for a course is the one stated in the prospectus on the date of enrolment. It is not increased during the course.", b: { RJ: "s.13(5)", OTHER: "guidelines", own: true } },
      { t: "Parents may pay the course fee in at least four equal instalments within the duration of the course; the whole fee is never demanded at once.", b: { RJ: "s.6(2)(d)" }, only: ["RJ"] },
      { t: "A receipt is issued for every payment.", b: { RJ: "s.13(1)", own: true } },
      { t: "The prospectus, notes and study material are given to enrolled students without a separate fee.", b: { RJ: "s.13(3)", OTHER: "guidelines" } },
      { t: "A student who leaves before the course ends, by a written request, is refunded the fee paid for the remaining period, worked out pro rata by calendar days (the day of leaving counts as a day used), within {refundDays} days of leaving. Hostel and mess fees paid to the centre are refunded the same way.",
        b: { RJ: "s.13(4)", MH: "draft", OTHER: "guidelines", JH: "s.17(1)(o) requires a refund policy allowing timely refund; these pro-rata terms are the centre's choice", HR: "s.5(4)(a) requires the refund terms in the prospectus; these terms are the centre's choice", MP: "a refund policy must be disclosed; these terms are the centre's choice" } },
      { t: "If the centre's registration is cancelled or the centre closes, the entire fee is refunded.", b: { RJ: "s.6(2)(q)", own: true } },
      { t: "If the centre winds up, the Overseeing Officer is shown that students can complete their courses and that fees have been refunded under this policy.", b: { JH: "s.27(2)" }, only: ["JH"] },
      { t: "Students may transfer their candidature to another coaching centre on the terms set out here.", b: { JH: "s.13(6)(b)(xvi)" }, only: ["JH"] }
    ] },
    { id: "wellbeing", title: "Student wellbeing and counselling policy", clauses: [
      { t: "The centre's counsellor is {counsellor}, available on {counsellorHours}. These names and times are given to every student and parent at admission.", b: { RJ: "s.14(2)", JH: "s.13(7)(h)", HR: "s.7", MH: "draft", OTHER: "guidelines", MP: "as reported" } },
      { t: "Each counsellor is a Clinical or Rehabilitation Psychologist, or holds another RCI certification the Authority accepts, and is registered on the portal with a CMC-ID linked to this centre. At least one counsellor is engaged for every 1000 students, with free counselling sessions on at least 200 calendar days a year.", b: { JH: "s.13(7)(h), s.15" }, only: ["JH"] },
      { t: "At least one counsellor is engaged full time.", b: { HR: "s.7" }, only: ["HR"] },
      { t: "A student in distress gets immediate, targeted and sustained help. Tutors are trained to recognise distress and to speak about areas of improvement sensitively.", b: { RJ: "s.14(1), (6)", own: true } },
      { t: "Classes are not more than 5 hours a day.", b: { RJ: "s.11(vii)", MH: "draft", OTHER: "guidelines", own: true } },
      { t: "The centre operates only between 06:00 and 21:00.", b: { JH: "s.13(6)(b)(iii), s.17(1)(e)" }, only: ["JH"] },
      { t: "Classes run {hours}.", b: { own: true } },
      { t: "Students and tutors have a weekly off on {weeklyOff}, with no lectures, tests or tutorials that day.", b: { RJ: "s.11(iv)", JH: "s.13(6)(c)(ii)", MH: "draft", OTHER: "guidelines" } },
      { t: "No test is held on the day after the weekly off. Leave is arranged so students can be with their families at major festivals.", b: { RJ: "s.11(v), (vi)", OTHER: "guidelines" } },
      { t: "No class is held during the school or college hours of a student who is also enrolled there.", b: { RJ: "s.9(1)(b)", JH: "s.13(7)(c)", OTHER: "guidelines" } },
      { t: "Results of the centre's own assessment tests are not made public; they are used to support each student, and a student whose performance falls gets counselling. Batches are not divided by performance.", b: { RJ: "s.12(viii), (ix)", own: true } },
      { t: "On a student's request, the centre anonymises that student's results, and offers counselling sessions to students who underperform.", b: { JH: "s.17(1)(k)" }, only: ["JH"] },
      { t: "Displayed at a conspicuous place: hospitals and doctors for emergencies, police helpline, child helpline 1098, fire service and women helpline.", b: { RJ: "s.10(c)", own: true } },
      { t: "Details of all emergency services and the women helpline are displayed at every prominent place in the premises.", b: { JH: "s.13(6)(a)(v)" }, only: ["JH"] },
      { t: "Complaints go in the complaint box or register, or to {grievance}. The centre's grievance committee answers each one.", b: { RJ: "s.10(g)", JH: "s.13(6)(a)(x)", own: true } }
    ] },
    { id: "conduct", title: "Code of conduct", clauses: [
      { t: { "*": "Every tutor is at least a graduate, and no tutor or employee has been convicted of an offence involving moral turpitude.", JH: "Every tutor is at least a graduate and has not been convicted of any offence by a court; any conviction is reported to the Committee at once." },
        b: { RJ: "s.8(1)(i), (iv)", JH: "s.13(7)(e), s.16", OTHER: "guidelines" } },
      { t: "No teacher serving in a government institution teaches here.", b: { RJ: "s.6(2)(j)" } },
      { t: { "*": "Each batch has at most {maxBatch} students, as stated in the prospectus and on the website, and it is not increased during the course.", HR: "Each batch has at most {maxBatch} students, as stated in the application.", JH: "Each batch has at most {maxBatch} students, not more than the seats stated in the application." },
        b: { RJ: "s.12(i)", JH: "s.17(1)(f)", HR: "s.5(4)(b)", own: true } },
      { t: "Before enrolment, each student and parent is told the difficulty of the examination, the syllabus and the effort it takes, and the other career options open to them; an aptitude test is offered.", b: { RJ: "s.12(iii)-(vi)", JH: "s.13(6)(b)(x)", own: true } },
      { t: "No student is discriminated against on the basis of religion, race, caste, sex or place of birth.", b: { JH: "s.17(1)(h)", own: true } },
      { t: "Doubts are cleared by the tutor who taught the class.", b: { RJ: "s.14(8)" } },
      { t: "Coaching is given only at the registered address.", b: { RJ: "s.16", JH: "s.24", own: true } }
    ] },
    { id: "disclosure", title: "Disclosures and advertising", clauses: [
      { t: { "*": "The website ({website}) and the notice board show: tutors' qualifications, courses and curriculum, duration, hostel facilities, fees, this easy exit and fee refund policy, the number of students coached, and how many got admission to higher education.",
             HR: "The prospectus filed with the application gives the curriculum, its duration, all fees including tuition fee, the fee refund and easy exit terms, and the number of lectures, tutorials, group discussions and test schedules." },
        b: { RJ: "s.8(3), s.9(1)(c), s.13(2)", JH: "s.13(7)(d), (j), s.17(1)(p)", HR: "s.5(4)(a)", OTHER: "guidelines", own: true } },
      { t: "The centre calls itself a 'registered coaching centre' only, never 'recognized' or 'approved'.", b: { RJ: "s.9(1)(a)", JH: "s.13(7)(a)" } },
      { t: "The centre's CCR-ID and name are shown outside the premises and on every advertisement and material.", b: { JH: "s.13(7)(b), s.13(19)" }, only: ["JH"] },
      { t: "No advertisement promises or guarantees selection, a rank, marks, admission or a job, or creates a false sense of urgency.", b: { RJ: "s.8(1)(ii), s.22", JH: "s.13(8)(c)-(e)", HR: "s.9", CCPA: true } },
      { t: "An advertisement showing a successful student states the rank, the course taken, its duration, and whether it was paid, beside the student's photo or name, and uses that student only with written consent taken after the result.", b: { JH: "s.17(1)(l), (m)", CCPA: true } },
      { t: "Any disclaimer is printed in the same font size as the claim it qualifies.", b: { CCPA: true } }
    ] }
  ];
  function basisLabel(code, b) {
    var st = state(code);
    if (b[code]) {
      if (st.status === "draft") return { kind: "advisory", text: "Draft rule, not law: " + SHORT[code] };
      if (st.status === "advisory") return { kind: "advisory", text: "Advisory, not binding: 2024 central guidelines" };
      return { kind: st.status === "reported" ? "advisory" : "req", text: (st.status === "reported" ? "As reported: " : "Required: ") + SHORT[code] + " " + b[code] };
    }
    if (b.CCPA) return { kind: "req", text: "Required above 50 students, in every state: CCPA coaching advertisement guidelines 2024" };
    if (b.OTHER) return { kind: "advisory", text: "Advisory only: 2024 central guidelines (not found in " + SHORT[code] + ")" };
    if (b.own) return { kind: "own", text: "The centre's own choice" + (b.RJ && code !== "RJ" ? " (the Rajasthan Act requires it; " + SHORT[code] + " does not, as far as this tool found)" : "") };
    return null;
  }
  function clauseText(t, code) { return typeof t === "string" ? t : (t[code] || t["*"]); }
  function policies(code, ctx) {
    var st = state(code), gaps = [];
    if (!st) return null;
    var c2 = Object.assign({}, ctx);
    var days = figValue(code, "refundDays");
    if (st.refund.prorata && days != null) c2.refundDays = days; // the law's figure, not the user's
    return { gaps: gaps, sections: POLICIES.map(function (p) {
      return { id: p.id, title: p.title, clauses: p.clauses.filter(function (c) { return !c.only || c.only.indexOf(code) >= 0; })
        .map(function (c) { var bl = basisLabel(code, c.b); return bl ? { text: fill(clauseText(c.t, code), c2, gaps), basis: bl } : null; }).filter(Boolean) };
    }) };
  }

  /* ---------- 9. the state-tailored compliance checklist ---------- */
  function checklist(code, centre, checks, today) {
    var st = state(code); if (!st) return null;
    checks = checks || {};
    var items = [];
    function add(id, text, ref, extra) {
      var done = checks[code + ":" + id] === true, it = Object.assign({ id: id, text: text, ref: ref, done: done, state: done ? "done" : "open" }, extra || {});
      if (!done && it.due && it.due < today) it.state = "overdue";
      if (!done && it.unknown) it.state = "unknown";
      items.push(it);
    }
    if (centre.existing === "yes") {
      var ed = existingDeadline(code, centre.lawStart);
      add("apply-existing", "Apply for registration (centre already running when the law came in)" + (ed.date ? " by " + nice(ed.date) : ""), ed.text, { due: ed.date, unknown: ed.status === "unknown" });
    } else if (centre.existing === "no") add("apply-new", "Register before starting to coach", st.law);
    else add("existing-q", "Answer 'was the centre running before the law came in?' on the Centre tab", "—", { unknown: true });
    var rn = renewal(code, centre.issue, centre.expiry);
    if (rn.expiry) {
      // keyed to this certificate: a tick for one renewal must not mark the next one done
      add("renew:" + rn.expiry, "Apply for renewal" + (rn.applyBy ? " by " + nice(rn.applyBy) : "") + (rn.estimated ? " (expiry estimated)" : ""), rn.text.join(" "), { due: rn.applyBy || rn.expiry });
    } else if (validDate(centre.issue) || validDate(centre.expiry) || centre.existing) add("renew", "Renewal date", rn.text.join(" "), { unknown: true });
    var cs = counsellors(code, centre.students);
    add("counsellor", cs.need != null ? "Engage " + cs.need + " counsellor" + (cs.need > 1 ? "s" : "") : "Counselling system in place", cs.text + " (" + cs.ref + ")", { unknown: cs.need == null && st.counsellor.mode === "per" });
    var ar = area(code, centre.batch, centre.areaH, centre.areaUnit);
    if (ar.status !== "none") add("area", "Floor area per student", ar.text, { unknown: ar.status === "unknown", warn: ar.status === "short" });
    st.checklist.forEach(function (c) { add("s:" + c[0], c[0], c[1]); }); // by wording, not position: a rules update must not move a tick
    add("policies", "Fee and refund, wellbeing and conduct policies published on the website and notice board, and in the prospectus", "Policies tab");
    add("ads", "Advertisements checked against the CCPA coaching guidelines: " + R.CCPA.rules.join(" "), R.CCPA.ref);
    var open = items.filter(function (x) { return x.state === "open"; }).length, over = items.filter(function (x) { return x.state === "overdue"; }).length, unk = items.filter(function (x) { return x.state === "unknown"; }).length;
    return { items: items, open: open, overdue: over, unknown: unk, done: items.length - open - over - unk,
      summary: over ? over + " overdue, " + open + " open, " + unk + " not known" : open + unk ? open + " open, " + unk + " not known" : "Every item ticked by you. Ticks are your own record, not a check by this tool or any authority." };
  }

  /* ---------- 10. saved state ---------- */
  function emptyState() {
    return { v: 1, centre: { state: "", name: "", proprietor: "", address: "", students: null, competitive: true, homeTuition: false, existing: "", lawStart: "", issue: "", expiry: "",
      batch: null, areaH: null, areaUnit: "sqm", counsellor: "", counsellorHours: "", weeklyOff: "", maxBatch: null, hours: "", grievance: "", website: "", ownRefundDays: null, agePolicy: true }, confirms: {}, checks: {}, log: [] };
  }
  function validateLog(log) {
    if (!Array.isArray(log)) return "the register is not a list";
    var seen = {};
    for (var i = 0; i < log.length; i++) {
      var e = log[i], at = "register entry " + (i + 1);
      if (!e || typeof e !== "object") return at + " is not an entry";
      if (e.seq !== i + 1) return at + " is out of order (numbered " + e.seq + ")";
      if (KINDS.indexOf(e.kind) < 0) return at + " has an unknown kind";
      if (typeof e.recordedAt !== "string" || (i && e.recordedAt < log[i - 1].recordedAt)) return at + " has a recording time earlier than the entry before it";
      if (e.kind !== "admit" && (!seen[e.target] || typeof e.reason !== "string")) return at + " changes an entry that does not exist";
      if (e.kind !== "void" && (!e.data || typeof e.data.name !== "string" || !validDate(e.data.dob) || !e.gate)) return at + " is missing the student's details";
      if (e.kind === "admit") seen[e.seq] = true;
    }
    return null;
  }
  function validateState(text) {
    if (text == null || String(text).trim() === "") return { ok: false, error: "The file is empty. Nothing was changed." };
    var d;
    try { d = JSON.parse(text); } catch (e) { return { ok: false, error: "The file is cut off or is not this tool's data (" + e.message + "). Nothing was changed." }; }
    if (!d || d.v !== 1 || typeof d.centre !== "object" || typeof d.confirms !== "object" || typeof d.checks !== "object") return { ok: false, error: "This is not a file from this tool. Nothing was changed." };
    if (d.centre.state && !state(d.centre.state)) return { ok: false, error: "The file names a state this tool does not know. Nothing was changed." };
    var le = validateLog(d.log);
    if (le) return { ok: false, error: "The file is damaged: " + le + ". Nothing was changed." };
    var base = emptyState();
    Object.keys(base.centre).forEach(function (k) { if (!(k in d.centre)) d.centre[k] = base.centre[k]; });
    return { ok: true, data: d };
  }

  return { SHORT: SHORT, POLICIES: POLICIES, state: state, fig: fig, figValue: figValue, statusLabel: statusLabel,
    parseRupees: parseRupees, parseCount: parseCount, parseArea: parseArea, formatRupees: formatRupees, rupeesInput: rupeesInput,
    validDate: validDate, addDays: addDays, addMonths: addMonths, addYears: addYears, daysFrom: daysFrom, todayISO: todayISO, nice: nice, ageOn: ageOn,
    coverage: coverage, gateRule: gateRule, ruleLabel: ruleLabel, gate: gate, normName: normName, replay: replay, appendEntry: appendEntry, lookalikes: lookalikes, registerCsv: registerCsv,
    refund: refund, counsellors: counsellors, area: area, existingDeadline: existingDeadline, renewal: renewal, confirmKey: confirmKey, draftStatus: draftStatus,
    documents: documents, policies: policies, checklist: checklist, emptyState: emptyState, validateState: validateState, validateLog: validateLog };
});
