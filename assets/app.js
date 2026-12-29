/* coaching-centre-registration-2024 — the page. DOM and storage only; every decision is in core.js. */
(function () {
  "use strict";
  var R = window.Rules, C = window.Core, KEY = "omsme-coaching-centre-kit-v1";
  var S = C.emptyState(), saveBlocked = false, damagedRaw = null, correcting = null;
  var $ = function (id) { return document.getElementById(id); };
  function today() { return C.todayISO(); } // asked fresh every time: a page left open overnight moves on

  /* Elements by hand, text by textContent: nothing typed is ever parsed as HTML. */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "text") el.textContent = v;
      else if (k === "class") el.className = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, "");
      else el.setAttribute(k, v);
    });
    [].concat(kids || []).forEach(function (c) { if (c != null) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
  function link(text, url) { return h("a", { href: url, rel: "noopener", text: text }); }

  /* ---- storage: memory changes only after the browser has accepted the write ---- */
  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (raw == null) return;
    var r = C.validateState(raw);
    if (r.ok) { S = r.data; return; }
    saveBlocked = true; damagedRaw = raw;
    $("load-error-text").textContent = r.error.replace(" Nothing was changed.", "");
    $("load-error").hidden = false;
  }
  function trySave(next) {
    if (saveBlocked) { $("save-error").hidden = false; return false; }
    try { localStorage.setItem(KEY, JSON.stringify(next)); $("save-error").hidden = true; return true; }
    catch (e) { $("save-error").hidden = false; return false; }
  }
  function save() { trySave(S); }
  function download(name, type, text) {
    var url = URL.createObjectURL(new Blob([text], { type: type }));
    var a = h("a", { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function code() { return S.centre.state; }
  function st() { return C.state(code()); }

  /* ---- the Centre tab ---- */
  var TEXT = { "c-name": "name", "c-proprietor": "proprietor", "c-address": "address", "c-counsellor": "counsellor", "c-chours": "counsellorHours", "c-off": "weeklyOff", "c-hours": "hours", "c-grievance": "grievance", "c-website": "website", "c-lawstart": "lawStart", "c-issue": "issue", "c-expiry": "expiry" };
  var COUNTS = { "c-students": ["students", "Students", "c-students-err"], "c-batch": ["batch", "Largest class", "c-room-err"], "c-maxbatch": ["maxBatch", "Students per batch", "c-room-err"], "c-ownrefund": ["ownRefundDays", "Refund period", "c-ownrefund-err"] };
  function areaText(v) { return v == null ? "" : (v / 100).toFixed(2).replace(/\.00$/, ""); }
  function paintCentre() {
    var c = S.centre;
    $("c-state").value = c.state || "";
    Object.keys(TEXT).forEach(function (id) { $(id).value = c[TEXT[id]] || ""; });
    Object.keys(COUNTS).forEach(function (id) { var v = c[COUNTS[id][0]]; $(id).value = v == null ? "" : String(v); });
    $("c-area").value = areaText(c.areaH); $("c-unit").value = c.areaUnit === "sqft" ? "sqft" : "sqm";
    $("c-existing").value = c.existing || ""; $("c-competitive").checked = !!c.competitive; $("c-home").checked = !!c.homeTuition;
    $("a-policy").checked = !!c.agePolicy;
  }
  function fillStates() {
    var sel = clear($("c-state"));
    sel.appendChild(h("option", { value: "", text: "Choose…" }));
    Object.keys(R.STATES).forEach(function (k) { sel.appendChild(h("option", { value: k, text: R.STATES[k].name })); });
  }
  function renderStatus() {
    var s = st(), box = $("c-status");
    [].forEach.call(document.querySelectorAll(".needstate"), function (p) { p.hidden = !!s; });
    if (!s) { box.hidden = true; return; }
    box.hidden = false; box.className = "note" + (s.status === "in-force" ? "" : " bad");
    clear(box).appendChild(h("strong", { text: s.law + ": " + R.STATUS_LABEL[s.status] + "." }));
    box.appendChild(document.createTextNode(" " + s.statusText + " Registers with: " + s.authority + ". Source: "));
    box.appendChild(link(R.SOURCES[s.src].title, R.SOURCES[s.src].url));
    box.appendChild(document.createTextNode(" (" + R.SOURCES[s.src].kind + ", read " + C.nice(R.SOURCES[s.src].read) + ")."));
    $("hr-only").hidden = code() !== "HR";
    var e = s.existing, needStart = S.centre.existing === "yes" && !e.fromDates.length;
    $("lawstart-field").hidden = !needStart;
    $("c-lawstart-label").textContent = "Date of " + e.fromLabel;
    $("c-lawstart-hint").textContent = "Existing centres apply within " + (e.months != null ? e.months + " months" : e.days + " days") + " of it (" + e.ref + "). This tool does not know the date: copy it from the gazette notification.";
    $("ownrefund-field").hidden = s.refund.prorata;
  }
  function renderCoverage() {
    var c = S.centre, cv = C.coverage(code(), { students: c.students, competitive: c.competitive, homeTuition: c.homeTuition });
    var box = $("cov");
    box.setAttribute("data-status", { covered: "covered", below: "draft", outside: "draft", unknown: "none", nostate: "none" }[cv.status]);
    $("cov-k").textContent = { covered: "Covered", below: "Below the count", outside: "Check the rules", unknown: "Not known", nostate: "Verdict" }[cv.status];
    $("cov-v").textContent = cv.headline; $("cov-sub").textContent = cv.text;
    var ul = clear($("cov-notes")); cv.notes.forEach(function (n) { ul.appendChild(h("li", { text: n })); });
    $("cov-basis").textContent = cv.basis ? "Rule: " + cv.basis + ". This is not a legal opinion." : "";
  }
  function figShown(f) { return f.value == null ? "not found" : f.unit === "paise" ? C.formatRupees(f.value) : f.value + " " + f.unit; }
  function renderFigs() {
    var s = st(), box = clear($("figs"));
    $("figs-card").hidden = !s;
    if (!s) return;
    s.figures.forEach(function (f) {
      var src = R.SOURCES[f.src], k = C.confirmKey(code(), f), id = "fig-" + f.id;
      var row = h("div", { class: "fig" + (f.value == null ? " missing" : "") }, [
        h("div", { class: "fig-top" }, [h("span", { class: "fig-label", text: f.label }), h("span", { class: "fig-val", text: figShown(f) })]),
        h("p", { class: "fig-meta" }, [f.ref + " · ", link(src.kind === "primary" ? "the Act" : "report", src.url), " · " + src.kind + " source" + (f.note ? " · " + f.note : "")])
      ]);
      if (f.value == null) row.appendChild(h("p", { class: "fig-meta bad-text", text: "Not found by this tool: get it from your state's rules or the District office. Nothing is assumed for it." }));
      else {
        var cb = h("input", { type: "checkbox", id: id });
        cb.checked = !!S.confirms[k];
        cb.addEventListener("change", function () { if (cb.checked) S.confirms[k] = true; else delete S.confirms[k]; changed(); });
        row.appendChild(h("label", { class: "tick", for: id }, [cb, h("span", { text: "I checked this against the current rules" })]));
      }
      box.appendChild(row);
    });
  }
  function stamps() {
    var d = C.draftStatus(code(), S.confirms);
    [].forEach.call(document.querySelectorAll("[data-stamp]"), function (el) {
      el.hidden = !st() || !d.draft;
      el.textContent = "DRAFT: " + d.reasons.join("; ") + ". Check before you file or display.";
    });
  }

  /* ---- Documents ---- */
  function renderDocs() {
    var box = clear($("docs")), d = C.documents(code(), ctx());
    $("print-docs").hidden = !d;
    if (!d) return;
    box.appendChild(h("p", { class: "lead-line" }, [h("strong", { text: d.law }), " · registers with " + d.authority + "."]));
    box.appendChild(h("p", { class: "fine", text: st().branches }));
    var ol = h("ol", { class: "doclist" });
    d.items.forEach(function (i) { ol.appendChild(h("li", {}, [h("span", { text: i.text }), h("span", { class: "ref", text: i.ref })])); });
    box.appendChild(ol);
    if (d.undertaking) {
      box.appendChild(h("h3", { class: "sub", text: "Undertaking (" + d.undertaking.ref + ")" }));
      box.appendChild(h("p", { class: "fine warn", text: "This wording is this tool's own drafting from " + d.undertaking.ref + ". The prescribed form, if the rules set one, decides the layout: copy the substance into it." }));
      var u = h("div", { class: "undertaking" }, [h("p", { text: d.undertaking.intro })]);
      var ul = h("ol", {}); d.undertaking.lines.forEach(function (l) { ul.appendChild(h("li", { text: l })); });
      u.appendChild(ul);
      u.appendChild(h("p", { class: "sign", text: "Place: ____________   Date: ____________   Signature of proprietor: ________________________" }));
      box.appendChild(u);
    }
    if (d.gaps.length) box.appendChild(h("p", { class: "bad-text", text: "Still blank: " + d.gaps.join(", ") + " (Centre tab)." }));
  }

  /* ---- Policies ---- */
  function ctx() { var c = Object.assign({}, S.centre); c.refundDays = c.ownRefundDays; c.centre = c.name; c.maxBatch = c.maxBatch == null ? "" : String(c.maxBatch); return c; }
  function renderPolicies() {
    var box = clear($("policies")), p = C.policies(code(), ctx());
    $("print-policy").hidden = !p;
    if (!p) return;
    box.appendChild(h("p", { class: "lead-line" }, [h("strong", { text: (S.centre.name || "[centre name]") }), " · policies under " + st().law + "."]));
    box.appendChild(h("p", { class: "fine warn", text: "Draft policies written by this tool. Each clause says what it rests on: 'Required' means the section cited asks for it; 'Advisory' and 'Draft rule' are not binding; 'the centre's own choice' is good practice you may change. Adopting them does not make the centre compliant." }));
    p.sections.forEach(function (s) {
      box.appendChild(h("h3", { class: "sub", text: s.title }));
      var ol = h("ol", { class: "policy" });
      s.clauses.forEach(function (c) { ol.appendChild(h("li", {}, [h("span", { text: c.text }), h("span", { class: "basis b-" + c.basis.kind, text: c.basis.text })])); });
      box.appendChild(ol);
    });
    if (p.gaps.length) box.appendChild(h("p", { class: "bad-text", text: "Still blank: " + p.gaps.join(", ") + ". Fill them on the Centre tab before you adopt the policies." }));
  }
  function renderRefund() {
    var card = $("refund-card"); card.hidden = !st();
    if (!st()) return;
    var inp = { fee: $("r-fee").value, paid: $("r-paid").value, hFee: $("r-hfee").value, hPaid: $("r-hpaid").value, start: $("r-start").value, end: $("r-end").value, left: $("r-left").value, ownDays: S.centre.ownRefundDays == null ? "" : String(S.centre.ownRefundDays) };
    var empty = !inp.fee && !inp.paid && !inp.start && !inp.end && !inp.left, ul = clear($("r-lines"));
    if (empty) { $("r-out").setAttribute("data-status", "none"); $("r-v").textContent = "—"; $("r-sub").textContent = "Enter the fee, what was paid and the dates."; return; }
    var r = C.refund(code(), inp);
    if (!r.ok) { $("r-out").setAttribute("data-status", "blocked"); $("r-v").textContent = "Not worked out"; $("r-sub").textContent = ""; r.errors.forEach(function (e) { ul.appendChild(h("li", { class: "bad-text", text: e })); }); return; }
    $("r-out").setAttribute("data-status", "ok");
    $("r-v").textContent = C.formatRupees(r.refund);
    $("r-sub").textContent = r.remaining + " of " + r.total + " days remain. " + r.dueText;
    r.parts.forEach(function (x) { ul.appendChild(h("li", { text: x.label + ": " + x.why })); });
    r.notes.forEach(function (n) { ul.appendChild(h("li", { class: "fine", text: n })); });
  }

  /* ---- Admissions ---- */
  function rule() { return C.gateRule(code(), S.centre.agePolicy); }
  function formData() { return { name: $("a-name").value, course: $("a-course").value, dob: $("a-dob").value, admitted: $("a-date").value, secondary: $("a-sec").value, guardian: $("a-guardian").value, consentDate: $("a-consent").value }; }
  function renderRule() {
    var s = st(), box = $("a-rule");
    box.hidden = !s; $("a-policy-wrap").hidden = !s || !!s.age;
    if (!s) return;
    var r = rule();
    clear(box).appendChild(h("strong", { text: C.ruleLabel(r) + "." }));
    box.appendChild(document.createTextNode(" " + (r ? r.text : "Your state's law has no age rule that this tool found, and the centre's own policy is off: every age is recorded.") + (!s.age ? " No age bar was found in " + s.law + "; the 16-year rule of the 2024 central guidelines is advisory, not national law." : "")));
  }
  function renderGate() {
    if (!st()) return;
    var d = formData(), box = $("a-gate"), ul = clear($("a-gate-why"));
    var blank = !d.name && !d.dob && !d.admitted;
    if (blank) { box.setAttribute("data-status", "none"); $("a-gate-v").textContent = "Fill in the student's details"; renderAlike(d); return; }
    var g = C.gate(rule(), d, today());
    box.setAttribute("data-status", g.ok ? "ok" : "blocked");
    $("a-gate-v").textContent = { allow: "Can be recorded", "allow-consent": "Can be recorded, on the written consent", "needs-consent": "Not recorded until consent is entered", refuse: "Not admitted under this rule", error: "Not recorded yet" }[g.decision] + (g.age != null ? " · age " + g.age + " on admission" : "");
    g.errors.concat(g.reasons).forEach(function (t) { ul.appendChild(h("li", { text: t })); });
    renderAlike(d);
  }
  function renderAlike(d) {
    var ul = clear($("a-alike"));
    C.lookalikes(C.replay(S.log), d, correcting).forEach(function (x) {
      ul.appendChild(h("li", { class: "bad-text", text: "Same name as entry " + x.no + " (" + x.name + ", born " + C.nice(x.dob) + ")" + (x.sameDob ? ": same date of birth too. Is this the same student? Correct that entry instead of adding a second one." : ". A different student, or a typing slip?") }));
    });
  }
  function resetForm() {
    ["a-name", "a-course", "a-dob", "a-date", "a-guardian", "a-consent", "a-reason"].forEach(function (id) { $(id).value = ""; });
    $("a-sec").value = "unknown"; correcting = null;
    $("a-correcting").hidden = true; $("a-reason-wrap").hidden = true; $("a-cancel").hidden = true;
    $("a-form-h").textContent = "New admission"; $("a-save").textContent = "Record admission";
  }
  function startCorrect(row) {
    correcting = row.no;
    $("a-name").value = row.data.name; $("a-course").value = row.data.course; $("a-dob").value = row.data.dob; $("a-date").value = row.data.admitted;
    $("a-sec").value = row.data.secondary; $("a-guardian").value = row.data.guardian; $("a-consent").value = row.data.consentDate; $("a-reason").value = "";
    $("a-form-h").textContent = "Correct entry " + row.no; $("a-save").textContent = "Record the correction";
    $("a-correcting").hidden = false; $("a-correcting").textContent = "The correction is a new entry. Entry " + row.no + " stays in the register, marked as corrected, and the age check runs again on the corrected details under today's rule.";
    $("a-reason-wrap").hidden = false; $("a-cancel").hidden = false;
    renderGate(); $("a-name").focus();
  }
  function commit(inp) {
    var r = C.appendEntry(S.log, inp, rule(), new Date().toISOString(), today());
    if (!r.ok) { $("a-err").textContent = r.errors.join(" "); return false; }
    var next = Object.assign({}, S, { log: r.log });
    if (!trySave(next)) { $("a-err").textContent = "Not recorded: this browser would not save it. Nothing was changed."; return false; }
    S = next; $("a-err").textContent = "";
    return true;
  }
  function saveAdmission() {
    if (!st()) { $("a-err").textContent = "Choose your state on the Centre tab first."; return; }
    var inp = correcting ? { kind: "correct", target: correcting, reason: $("a-reason").value, data: formData() } : { kind: "admit", data: formData() };
    if (commit(inp)) { resetForm(); renderGate(); renderRegister(); }
  }
  function strike(row) {
    var why = window.prompt("Strike out entry " + row.no + " (" + row.data.name + ")? The entry stays in the register, marked struck out. Give the reason:");
    if (why == null) return;
    if (commit({ kind: "void", target: row.no, reason: why })) renderRegister();
  }
  function stamp(iso) { var d = new Date(iso); return isNaN(d) ? iso : d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }); }
  function renderRegister() {
    var box = clear($("reg")), rows = C.replay(S.log);
    if (!rows.length) { box.appendChild(h("p", { class: "fine", text: "No admissions recorded yet." })); return; }
    var list = h("ol", { class: "reg" });
    rows.slice().reverse().forEach(function (r) {
      var d = r.data, li = h("li", { class: "reg-row" + (r.status === "void" ? " void" : "") });
      li.appendChild(h("div", { class: "reg-head" }, [h("span", { class: "chip", text: "No. " + r.no }), h("strong", { text: d.name }), r.status === "void" ? h("span", { class: "chip bad", text: "struck out" }) : null, r.versions.length > 1 && r.status !== "void" ? h("span", { class: "chip", text: "corrected" }) : null]));
      var dl = h("dl", { class: "reg-dl" });
      [["Born", C.nice(d.dob)], ["Admitted", C.nice(d.admitted)], ["Age on admission", r.gate.age], ["Course", d.course || "—"], ["Class 10", { yes: "passed", no: "not passed", unknown: "not known" }[d.secondary]],
        ["Guardian", d.guardian || "—"], ["Consent dated", d.consentDate ? C.nice(d.consentDate) : "—"], ["Age rule", C.ruleLabel(r.gate.rule)], ["Recorded", stamp(r.firstRecorded) + (r.lastRecorded !== r.firstRecorded ? "; last change " + stamp(r.lastRecorded) : "")]]
        .forEach(function (p) { dl.appendChild(h("dt", { text: p[0] })); dl.appendChild(h("dd", { text: String(p[1]) })); });
      li.appendChild(dl);
      r.notes.forEach(function (n) { li.appendChild(h("p", { class: "fine", text: n })); });
      if (r.status !== "void") li.appendChild(h("div", { class: "btnrow tight" }, [
        h("button", { class: "btn ghost small", type: "button", text: "Correct", onclick: function () { startCorrect(r); } }),
        h("button", { class: "btn ghost small", type: "button", text: "Strike out", onclick: function () { strike(r); } })]));
      list.appendChild(li);
    });
    box.appendChild(list);
  }

  /* ---- Checklist ---- */
  function renderChecklist() {
    var box = clear($("checks")), t = today(), l = C.checklist(code(), S.centre, S.checks, t);
    $("print-check").hidden = !l; $("k-sum").hidden = !l;
    if (!l) return;
    $("k-today").textContent = "As of today, " + C.nice(t);
    $("k-v").textContent = l.summary;
    $("k-sum").setAttribute("data-status", l.overdue ? "blocked" : l.open || l.unknown ? "draft" : "ok");
    l.items.forEach(function (it, i) {
      var id = "chk-" + i, cb = h("input", { type: "checkbox", id: id });
      cb.checked = it.done;
      cb.addEventListener("change", function () { if (cb.checked) S.checks[code() + ":" + it.id] = true; else delete S.checks[code() + ":" + it.id]; changed(); });
      var chip = { done: "done (your tick)", open: "open", overdue: "OVERDUE", unknown: "not known" }[it.state];
      box.appendChild(h("li", { class: "chk st-" + it.state + (it.warn ? " st-warn" : "") }, [
        h("label", { class: "tick", for: id }, [cb, h("span", { class: "chk-text", text: it.text })]),
        h("span", { class: "chip st-" + it.state, text: chip }),
        h("p", { class: "chk-src", text: it.ref })]));
    });
  }

  /* ---- wiring ---- */
  function renderDerived() { renderStatus(); renderCoverage(); renderFigs(); stamps(); renderDocs(); renderPolicies(); renderRefund(); renderRule(); renderGate(); renderRegister(); renderChecklist(); }
  function changed() { save(); renderDerived(); }
  function renderAll() { paintCentre(); renderDerived(); }
  function selectTab(btn) {
    [].forEach.call(document.querySelectorAll("[role=tab]"), function (t) {
      var on = t === btn; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
      $(t.getAttribute("aria-controls")).hidden = !on;
    });
    renderDerived();
  }
  function printPart(what) { document.body.setAttribute("data-print", what); window.print(); }

  function init() {
    fillStates(); load();
    var tabs = [].slice.call(document.querySelectorAll("[role=tab]"));
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { selectTab(t); });
      t.addEventListener("keydown", function (e) {
        var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
        if (j == null) return; var n = tabs[(j + tabs.length) % tabs.length]; selectTab(n); n.focus();
      });
    });
    $("c-state").addEventListener("change", function () {
      var v = $("c-state").value, c = S.centre;
      if (v && !C.state(v)) v = "";
      if (c.state && v !== c.state) { c.lawStart = ""; c.issue = ""; c.expiry = ""; c.ownRefundDays = null; c.competitive = true; c.homeTuition = false; } // they belong to the other state's law
      c.state = v; paintCentre(); changed();
    });
    Object.keys(TEXT).forEach(function (id) { $(id).addEventListener("input", function () { S.centre[TEXT[id]] = $(id).value; changed(); }); });
    Object.keys(COUNTS).forEach(function (id) {
      $(id).addEventListener("input", function () {
        var m = COUNTS[id], r = C.parseCount($(id).value, m[1]);
        $(m[2]).textContent = r.ok ? "" : r.error;
        if (r.ok) { S.centre[m[0]] = r.value; changed(); }
      });
    });
    $("c-area").addEventListener("input", function () { var r = C.parseArea($("c-area").value, "Area"); $("c-room-err").textContent = r.ok ? "" : r.error; if (r.ok) { S.centre.areaH = r.value; changed(); } });
    $("c-unit").addEventListener("change", function () { S.centre.areaUnit = $("c-unit").value === "sqft" ? "sqft" : "sqm"; changed(); });
    $("c-existing").addEventListener("change", function () { var v = $("c-existing").value; S.centre.existing = v === "yes" || v === "no" ? v : ""; changed(); });
    $("c-competitive").addEventListener("change", function () { S.centre.competitive = $("c-competitive").checked; changed(); });
    $("c-home").addEventListener("change", function () { S.centre.homeTuition = $("c-home").checked; changed(); });
    $("a-policy").addEventListener("change", function () { S.centre.agePolicy = $("a-policy").checked; changed(); });
    ["a-name", "a-course", "a-dob", "a-date", "a-sec", "a-guardian", "a-consent"].forEach(function (id) { $(id).addEventListener("input", renderGate); $(id).addEventListener("change", renderGate); });
    $("a-save").addEventListener("click", saveAdmission);
    $("a-cancel").addEventListener("click", function () { resetForm(); renderGate(); });
    $("a-csv").addEventListener("click", function () {
      var rows = C.replay(S.log);
      if (!rows.length) { $("a-csv-msg").textContent = "Nothing to download: no admissions recorded."; return; }
      download("admission-register-" + today() + ".csv", "text/csv", C.registerCsv(rows));
      $("a-csv-msg").textContent = rows.length + " entries downloaded. The file holds students' personal data: keep it where only you can read it.";
    });
    ["r-fee", "r-paid", "r-hfee", "r-hpaid", "r-start", "r-end", "r-left"].forEach(function (id) { $(id).addEventListener("input", renderRefund); $(id).addEventListener("change", renderRefund); });
    $("print-docs").addEventListener("click", function () { printPart("docs"); });
    $("print-policy").addEventListener("click", function () { printPart("policy"); });
    $("print-check").addEventListener("click", function () { printPart("check"); });

    $("export").addEventListener("click", function () { download("coaching-centre-kit-" + today() + ".json", "application/json", JSON.stringify(S, null, 2)); $("data-msg").textContent = "Exported. The file holds students' personal data: keep it where only you can read it."; });
    $("import").addEventListener("change", function () {
      var f = $("import").files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var r = C.validateState(String(rd.result));
        $("import").value = "";
        if (!r.ok) { $("data-msg").textContent = "Import refused: " + r.error; return; }
        if (!window.confirm("Replace everything in this browser with the imported kit?")) { $("data-msg").textContent = "Import cancelled. Nothing was changed."; return; }
        saveBlocked = false;
        if (!trySave(r.data)) { $("data-msg").textContent = "Import refused: this browser would not save it. Nothing was changed."; return; }
        S = r.data; $("load-error").hidden = true; resetForm(); renderAll();
        $("data-msg").textContent = "Imported: " + C.replay(S.log).length + " admission(s).";
      };
      rd.onerror = function () { $("data-msg").textContent = "Import refused: the file could not be read. Nothing was changed."; };
      rd.readAsText(f);
    });
    $("reset-all").addEventListener("click", function () {
      if (!window.confirm("Clear everything this kit has saved in this browser, including the admission register? Export first if you want a copy.")) return;
      S = C.emptyState(); try { localStorage.removeItem(KEY); } catch (e) { /* nothing saved */ }
      resetForm(); renderAll(); $("data-msg").textContent = "Cleared.";
    });
    $("download-damaged").addEventListener("click", function () { download("coaching-centre-kit-damaged.txt", "text/plain", damagedRaw || ""); });
    $("discard-damaged").addEventListener("click", function () {
      if (!window.confirm("Discard the saved data that could not be opened?")) return;
      saveBlocked = false; damagedRaw = null; $("load-error").hidden = true; S = C.emptyState(); save(); renderAll();
    });
    window.addEventListener("storage", function (e) {
      if (e.key !== KEY || saveBlocked || e.newValue == null) return;
      var r = C.validateState(e.newValue); if (r.ok) { S = r.data; renderAll(); }
    });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) renderDerived(); });
    window.addEventListener("afterprint", function () { document.body.removeAttribute("data-print"); });
    renderAll();
  }
  init();
})();
