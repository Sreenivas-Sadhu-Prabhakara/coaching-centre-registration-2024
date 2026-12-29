/* coaching-centre-registration-2024 — THE ONE DATA FILE.
   Every rule, figure, document list, undertaking wording and checklist item the tool prints lives here,
   each with the section it came from and the source it was read in. core.js only computes with it.

   status of a state's law:
     "in-force"         Act in force (commencement confirmed from the Act's own text)
     "start-unconfirmed" Act passed, but this tool could not confirm the date it came into force
     "reported"         Rules reported in the news; this tool did not read the rules' own text
     "draft"            a draft published for comments: NOT law
     "advisory"         the Ministry of Education's 2024 guidelines: a model sent to the states, not binding law
   kind of a source: "primary" (the Act's gazette text) or "secondary" (a news or practitioner report).
   Read on 29 December 2026 unless stated. Check each against the current rules before you rely on it. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Rules = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var READ = "2026-12-29";
  var SOURCES = {
    rj: { title: "Rajasthan Coaching Centres (Control and Regulation) Act, 2025 (Act No. 16 of 2025), Rajasthan Gazette 26 Sep 2025, authorised English text", url: "https://prsindia.org/files/bills_acts/acts_states/rajasthan/2025/Act16of2025RJ.pdf", kind: "primary", read: READ },
    jh: { title: "Jharkhand Coaching Centre (Control and Regulation) Act, 2025 (Jharkhand Act 01 of 2026), Jharkhand Gazette 2 Mar 2026, English text", url: "https://prsindia.org/files/bills_acts/acts_states/jharkhand/2026/Act1of2026JH.pdf", kind: "primary", read: READ },
    hr: { title: "Haryana Registration and Regulation of Private Coaching Institutes Act, 2024 (Haryana Act No. 12 of 2024), Haryana Gazette 30 May 2024", url: "https://prsindia.org/files/bills_acts/acts_states/haryana/2024/Act12of2024HR.pdf", kind: "primary", read: READ },
    hrRules: { title: "Haryana Private Coaching Institutes (Registration and Regulation) Rules, 2026: TeamLease RegTech summary of 28 Aug 2026 (the Rules' own text was not read)", url: "https://teamleaseregtech.com/updates/article/59094/haryana-private-coaching-institutes-registration-and-regulation-rules-2026/", kind: "secondary", read: READ },
    mp: { title: "Madhya Pradesh Coaching Centres (Registration and Regulation) Rules, 2026: Punjab Kesari / IANS report of 21 Dec 2026 (the Rules' own text was not read)", url: "https://english.punjabkesari.com/india/mp-govt-to-start-online-portal-for-registration-of-coaching-centres-tuesday", kind: "secondary", read: READ },
    mh: { title: "Draft Maharashtra Private Coaching Centers (Registration and Regulation) Act, 2026: SCC Online report of 25 Aug 2026 (the draft's own text was not read)", url: "https://www.scconline.com/blog/post/2026/08/25/draft-maharashtra-private-coaching-centers-act-2026/", kind: "secondary", read: READ },
    moe: { title: "Guidelines for Registration and Regulation of Coaching Center 2024, Ministry of Education, 16 Jan 2024: The Quint report of 19 Jan 2024 (the Ministry's PDF link no longer opens)", url: "https://www.thequint.com/news/education/new-guidelines-for-coaching-institutes-education-ministry", kind: "secondary", read: READ },
    ccpa: { title: "Guidelines for Prevention of Misleading Advertisement in Coaching Sector, 2024 (Central Consumer Protection Authority, 13 Nov 2024)", url: "https://livelaw.in/pdf_upload/guidelines-for-prevention-of-misleading-advertisement-in-coaching-sector-2024-571711.pdf", kind: "secondary", read: "2026-12-22" }
  };

  /* A figure: id, label, value (number, or null when not known), unit, ref (section), src (key of SOURCES).
     A figure with value null is shown as "not found: enter it from your state's rules", never as zero. */
  function f(id, label, value, unit, ref, src, note) { return { id: id, label: label, value: value, unit: unit, ref: ref, src: src, note: note || "" }; }

  var STATES = {
    RJ: {
      name: "Rajasthan", status: "start-unconfirmed", src: "rj",
      law: "Rajasthan Coaching Centres (Control and Regulation) Act, 2025 (Act No. 16 of 2025)",
      statusText: "Act passed (assent 23 Sep 2025). Section 1(3): it comes into force on a date the State Government notifies. This tool could not confirm that date, or any rules made under the Act. Fees and forms are left to those rules.",
      authority: "District Committee of your district (s.5, s.7(3))",
      coverage: { mode: "more-than", n: 100, ref: "s.2(d)", text: "a centre that coaches more than 100 students in any study programme, competitive examination or academic support" },
      branches: "Each branch is a separate coaching centre and needs its own application (s.7(4)).",
      figures: [
        f("threshold", "Covered above this many students", 100, "students", "s.2(d)", "rj"),
        f("existingMonths", "Existing centres apply within (months from the date the Act came into force)", 3, "months", "s.7(2)", "rj"),
        f("validityYears", "Registration certificate valid for", 3, "years", "s.7(6)", "rj"),
        f("renewalLeadMonths", "Apply for renewal this many months before expiry", 2, "months", "s.7(7)", "rj"),
        f("refundDays", "Refund on leaving midway, pro rata for the remaining period, within", 10, "days", "s.13(4)", "rj", "Hostel and mess fees are refunded the same way."),
        f("areaPerStudent", "Minimum floor area per student in a class or batch", 1, "sq m", "s.8(1)(iii), s.10(a)", "rj"),
        f("maxHours", "Coaching classes not more than", 5, "hours a day", "s.11(vii)", "rj"),
        f("instalments", "Parents may pay in at least this many equal instalments", 4, "instalments", "s.6(2)(d)", "rj"),
        f("penalty1", "Penalty, first violation", 5000000, "paise", "s.19(1)(i)", "rj"),
        f("penalty2", "Penalty, second violation (then cancellation)", 20000000, "paise", "s.19(1)(ii)", "rj"),
        f("regFee", "Registration fee", null, "paise", "s.7(3): 'as may be prescribed'", "rj", "Set by rules this tool did not find.")
      ],
      refund: { prorata: true, ref: "s.13(4)", text: "If the student has paid for the course in full and leaves in the middle of the prescribed period, the fee for the remaining period is refunded pro rata within ten days; hostel and mess fees too." },
      age: null,
      counsellor: { mode: "system", ref: "s.8(1)(v), s.14", text: "No registration without a counselling system. Names of the psychologists and counsellors and the times they serve are to be given to every student and parent." },
      existing: { months: 3, ref: "s.7(2)", fromLabel: "the date the Act came into force (from the gazette notification)", fromDates: [] },
      renewal: { leadMonths: 2, validityYears: 3, renewalYears: null, ref: "s.7(6), s.7(7)" },
      documents: [
        ["Application in the prescribed form, to the District Committee, with the registration fee", "s.7(3)"],
        ["Affidavit that every condition in s.8(1) is met (graduate tutors, no misleading promises, 1 sq m per student, no tutor convicted of an offence involving moral turpitude, a counselling system)", "s.8(2)"],
        ["Undertaking by the proprietor in the terms of s.9(1) (wording below)", "s.9(1)"],
        ["Fire and Building Safety Certificate from the local body", "s.10(b)"],
        ["Website address showing tutors' qualifications, courses, duration, hostel, fees, easy exit policy, fee refund policy, students coached and the percentage who got admission", "s.8(3)"],
        ["Prospectus with courses, duration, number of classes, hostel, mess, fees, easy exit and fee refund", "s.13(2)"],
        ["Any other document the rules prescribe", "s.9(2)"],
        ["At renewal: statement of accounts audited by a Chartered Accountant", "s.9(3)"]
      ],
      undertaking: { ref: "s.9(1)", intro: "I, [proprietor], proprietor of [centre], undertake that:", lines: [
        "I shall use only the words 'registered coaching centre' and shall not use the words 'recognized' or 'approved' on any sign board, prospectus, correspondence or communication.",
        "Coaching classes for students who also study in institutions shall not be held during their institution's hours.",
        "The qualifications of the tutors, the time table, the fee charged and the general information about the coaching class shall be displayed on the website and on a notice board at a prominent place in the premises.",
        "Neither I nor any tutor or person employed in the coaching centre has been convicted of an offence involving moral turpitude.",
        "I shall abide by the condition on the specified number of students to be admitted in the coaching class.",
        "I shall abide by the other terms and conditions that may be prescribed."
      ] },
      checklist: [
        ["Tutors are all graduates; none convicted of an offence involving moral turpitude", "s.8(1)(i), (iv)"],
        ["No teacher serving in a government institution teaches at the centre", "s.6(2)(j)"],
        ["Fire and Building Safety Certificate from the local body is current", "s.10(b)"],
        ["First aid kit; referral list (hospitals, doctors, police, child helpline 1098, fire, women helpline) displayed", "s.10(c)"],
        ["Safe drinking water; separate toilets for male and female students; CCTV where required", "s.10(e), (f), (h)"],
        ["Complaint box or register, and a grievance committee", "s.10(g), s.6(2)(l)"],
        ["Weekly off for students and tutors; no test on the day after the weekly off", "s.11(iv), (v)"],
        ["No classes during the school hours of students who are also in school", "s.9(1)(b), s.6(2)(m)"],
        ["Batch size stated in the prospectus and on the website, and not increased during the course", "s.12(i)"],
        ["Assessment-test results kept confidential; no batches segregated by performance", "s.12(viii), (ix)"],
        ["Fee receipts issued; notes and study material supplied free; fee not raised during the course", "s.13(1), (3), (5)"],
        ["Coaching only at the registered address (prior written approval to shift)", "s.16"]
      ]
    },

    JH: {
      name: "Jharkhand", status: "in-force", src: "jh",
      law: "Jharkhand Coaching Centre (Control and Regulation) Act, 2025 (Jharkhand Act 01 of 2026)",
      statusText: "Assent 20 Jan 2026, published in the Jharkhand Gazette on 2 Mar 2026. Section 1(3): in force from publication in the Official Gazette. Section 31: the English text prevails over the Hindi. Application fees are notified separately and were not found.",
      authority: "District Coaching Centre Regulatory Committee, through the web portal (s.13(3))",
      coverage: { mode: "more-than", n: 50, ref: "s.2(c), (d)", text: "a centre that coaches more than 50 students, in physical, online or hybrid mode, at school, college or university level or for competitive examinations" },
      branches: "Each campus or branch is a separate coaching centre, registered in its own district (s.13(4)). A franchisor applies for its franchisee (s.13(5)).",
      figures: [
        f("threshold", "Covered above this many students (physical, online or hybrid)", 50, "students", "s.2(c), (d)", "jh"),
        f("existingMonths", "Existing centres apply within (months from the enactment of the Act)", 6, "months", "s.13(1)", "jh", "'or such extended time as may be provided by the State Government'."),
        f("validityYears", "Registration valid for", 5, "years", "s.13(16)", "jh"),
        f("renewalLeadMonths", "Apply for renewal at least this many months before expiry", 6, "months", "s.13(21)", "jh"),
        f("minAge", "Students under this age, or who have not passed the secondary school (matriculation) examination, only with written informed consent of a parent or guardian", 16, "years", "s.13(8)(b), s.14(1)", "jh"),
        f("perCounsellor", "At least one certified mental health counsellor for every", 1000, "students", "s.13(7)(h)", "jh", "With free counselling sessions on at least 200 calendar days."),
        f("areaPerStudent", "Minimum built-up classroom area per student, for batches run at the same time", 1, "sq m", "s.13(6)(a)(iii)", "jh"),
        f("pbgCorp", "Performance bank guarantee, Municipal Corporation area", 50000000, "paise", "s.13(13)(a)", "jh", "Within 30 days of the Letter of Intent, valid 6 years."),
        f("pbgMuni", "Performance bank guarantee, Municipality, NAC or other urban local body", 10000000, "paise", "s.13(13)(b)", "jh"),
        f("pbgOther", "Performance bank guarantee, other areas", 5000000, "paise", "s.13(13)(c)", "jh"),
        f("penalty1", "Penalty, first offence: up to", 50000000, "paise", "s.26(10)(a)", "jh"),
        f("penalty2", "Penalty, second offence: up to (then cancellation)", 100000000, "paise", "s.26(10)(b)", "jh"),
        f("regFee", "Application fee (non-refundable)", null, "paise", "s.13(3), (9)", "jh", "Determined and notified separately; not found by this tool.")
      ],
      refund: { prorata: false, ref: "s.17(1)(o)", text: "The Act does not fix a refund formula. The centre must make its own fee refund policy allowing timely refund when a student leaves during the course, publish it, and embed it in admission forms and the prospectus (s.17(1)(o), (p))." },
      age: { minAge: 16, needSecondary: true, mode: "consent", ref: "s.13(8)(b), s.14(1)", text: "No student below 16, or who has not passed the secondary school examination (matriculation), without the explicit written informed consent of a parent or guardian." },
      counsellor: { mode: "per", per: 1000, ref: "s.13(7)(h), s.15", text: "At least one certified mental health counsellor (Clinical or Rehabilitation Psychologist, or other RCI certification the Authority accepts) for every 1000 students, with free counselling on at least 200 calendar days. Each counsellor registers on the portal (CMC-ID); one CMC-ID cannot be linked to two active centres." },
      existing: { months: 6, ref: "s.13(1)", fromLabel: "the enactment of the Act", fromDates: [["2026-01-20", "Governor's assent"], ["2026-03-02", "publication in the Gazette"]] },
      renewal: { leadMonths: 6, validityYears: 5, renewalYears: 5, ref: "s.13(16), (21), (23)" },
      documents: [
        ["Application on the web portal to the District Committee, with the non-refundable application fee", "s.13(3), (9)"],
        ["Place of operation with geotagged coordinates; ownership or lease free of encumbrance; occupancy certificate for commercial use if applicable", "s.13(6)(a)(i), (ii)"],
        ["Classroom area: 1 sq m built-up per student for batches run at the same time", "s.13(6)(a)(iii)"],
        ["Fire and Building Safety Certificate; compliance with the National Building Code 2016, Jharkhand Building Bylaws 2016 and the Rights of Persons with Disabilities Act 2016", "s.13(6)(a)(iv)"],
        ["Facilities: first aid and emergency doctors, emergency numbers and women helpline displayed, electricity and lighting, drinking water, CCTV and security, child care, complaint box, separate toilets, parking, infrastructure utilisation policy", "s.13(6)(a)(v)-(xiii)"],
        ["Courses, curriculum and lesson plans; batch-wise timetable with start and end dates; hours within 06:00 to 21:00; batches and maximum students per batch", "s.13(6)(b)(i)-(iv)"],
        ["Actual numbers: students registered, students selected, percentage of selection", "s.13(6)(b)(v)"],
        ["Tutors per course with qualifications; tutor-student ratio policy; fees and how they are collected, accounted and audited", "s.13(6)(b)(viii), (ix), (xiii)"],
        ["Daily computerised attendance; easy exit, fee refund and transfer policies", "s.13(6)(b)(xv), (xvi)"],
        ["Statements of accounts for the last three financial years audited by a Chartered Accountant", "s.13(6)(b)(xvii)"],
        ["In an urban local body area: valid trade licence and property tax paid", "s.13(6)(c)(iv)"],
        ["Undertaking in the terms of s.13(7) and undertaking in the terms of s.13(8) (wording below)", "s.13(7), (8)"],
        ["After the Letter of Intent: performance bank guarantee within 30 days, compliance report within 90 days", "s.13(13), (14)"]
      ],
      undertaking: { ref: "s.13(7), s.13(8)", intro: "I, [proprietor], for [centre], undertake that the centre shall:", lines: [
        "use only the words 'registered Coaching Centre' and not 'recognized' or 'approved' anywhere;",
        "show its CCR-ID and name outside the place of operation and on all materials and advertisements;",
        "not hold coaching classes for school or college students during their institution's hours;",
        "show tutors' qualifications, the timetable, the fees and general information on its website or notice board;",
        "employ only graduate tutors not convicted by a court, and report any conviction to the Committee;",
        "keep to the stated number of students;",
        "follow a human resource policy consistent with labour laws;",
        "engage at least one certified mental health counsellor for every 1000 students, with free counselling on at least 200 calendar days;",
        "give each student and parent a monthly progress report;",
        "keep its website updated as s.13(7)(j) requires;",
        "admit students under subsidised or free State schemes;",
        "inform the Committee of any possible activity against the interest of the State Government;",
        "abide by the other terms and conditions of the Act;",
        "and that the centre shall NOT: engage tutors below graduation; enrol a student below 16 years of age or who has not passed the secondary school examination (matriculation) without the explicit written informed consent of a parent or guardian; promise or guarantee a rank or marks; make false claims about courses, duration, faculty, fees, the exit and refund policy, selections, ranks or success rates; create a false sense of urgency or scarcity; engage in any other unfair trade practice or misleading advertisement; segregate or create special classes for students admitted under subsidised or free schemes; engage or allow tutors or employees in any activity against the interest of the State Government, or post, reshare or follow posts made against the State Government on a digital platform; publish misleading advertisements about the quality of coaching, facilities or results."
      ] },
      checklist: [
        ["Every student registered on the portal (CED-ID) and linked to the centre's CCR-ID", "s.14, s.17(1)(a)"],
        ["Every tutor registered (CTR-ID) and shown with the CTR-ID on the website", "s.16, s.17(1)(c)"],
        ["Every counsellor registered (CMC-ID) and linked to the centre", "s.15, s.17(1)(b)"],
        ["Monthly attendance and progress reports shared with each student, and the sharing recorded on the portal", "s.17(1)(d)"],
        ["Hours of operation between 06:00 and 21:00", "s.17(1)(e)"],
        ["Batch sizes not above the seats stated in the application", "s.17(1)(f)"],
        ["Written informed consent before using a student's name, photo, testimonial or video in publicity; the CED-ID and course shown with any published result", "s.17(1)(l), (m)"],
        ["Fee, refund, transfer and exit policies on the website and in the admission form and prospectus", "s.17(1)(o), (p)"],
        ["24x7 helpline for exigent circumstances", "s.17(1)(q)"],
        ["Annual financial audit by an independent CA within 3 months of the year end, uploaded to the portal", "s.17(1)(r), (s)"],
        ["Annual report published on the website within 3 months of the year end", "s.17(1)(t)"],
        ["Hostels: separate rooms and wardens, NBC 2016 hostel provisions, CCTV with 90 days of footage", "s.17(2)"],
        ["CCR-ID shown in every advertisement and communication", "s.13(19)"]
      ]
    },

    HR: {
      name: "Haryana", status: "start-unconfirmed", src: "hr",
      law: "Haryana Registration and Regulation of Private Coaching Institutes Act, 2024 (Haryana Act No. 12 of 2024), with the Rules of 2026",
      statusText: "Act published 30 May 2024; section 1(3): in force on a date notified. The Rules were reported notified on 24 Aug 2026 (S.O. 44/H.A. 12/2024/S. 16/2026); this tool read only a summary of them, and did not confirm the Act's commencement date.",
      authority: "District Authority chaired by the Deputy Commissioner (s.3, s.5(2))",
      coverage: { mode: "haryana", n: 50, ref: "s.2(iv)", text: "a private coaching institute providing a study programme for competitive examinations; individual home tuitions of up to fifty students a day, and regular courses of recognised institutions, are excluded" },
      branches: "A branch needs its own registration certificate (s.5(3)).",
      figures: [
        f("threshold", "Individual home tuition excluded up to this many students a day", 50, "students a day", "s.2(iv)", "hr", "Any other private coaching institute for competitive examinations is covered whatever its size."),
        f("existingMonths", "Existing institutes register within (months from the date the Act came into force)", 3, "months", "s.5(1)", "hr"),
        f("validityYears", "Registration certificate valid for", 3, "years", "s.5(7)", "hr"),
        f("regFee", "Registration fee", 1000000, "paise", "Rules 2026, as summarised", "hrRules"),
        f("renewalFee", "Renewal fee", 500000, "paise", "Rules 2026, as summarised", "hrRules"),
        f("renewalYears", "A renewal certificate is valid for", 1, "years", "Rules 2026, as summarised", "hrRules"),
        f("renewalLeadMonths", "Apply for renewal this many months before expiry", 1, "months", "Rules 2026, as summarised", "hrRules"),
        f("penalty1", "Fine, first violation", 2500000, "paise", "s.10", "hr"),
        f("penalty2", "Fine, subsequent violation (then cancellation if it continues)", 10000000, "paise", "s.10", "hr")
      ],
      refund: { prorata: false, ref: "s.5(4)(a)", text: "The Act sets no refund formula. The prospectus filed with the application must give the fee refund and easy exit terms (s.5(4)(a)). Check the Rules of 2026 for any refund rule; this tool did not read them." },
      age: null,
      counsellor: { mode: "fulltime", ref: "s.7", text: "At least one full-time counsellor to address mental health and stress among the students." },
      existing: { months: 3, ref: "s.5(1)", fromLabel: "the date the Act came into force (from the notification)", fromDates: [] },
      renewal: { leadMonths: 1, validityYears: 3, renewalYears: 1, ref: "s.5(7); Rules 2026 as summarised" },
      documents: [
        ["Application to the District Authority in the prescribed form, with the fee", "s.5(2)"],
        ["Prospectus: curriculum, duration, all fees including tuition fee, fee refund, easy exit, number of lectures, tutorials, group discussions and test schedules", "s.5(4)(a)"],
        ["Maximum number of students in each batch", "s.5(4)(b)"],
        ["Academic qualifications and bio-data of the teachers", "s.5(4)(c)"],
        ["Bio-data and experience of the counsellor", "s.5(4)(d)"],
        ["Coaching area and its ratio to the number of students", "s.5(4)(e)"],
        ["Facilities: furniture, lighting, drinking water, separate toilets, fire safety measures, first aid, parking, reading room or library", "s.5(4)(f)"],
        ["Any other information the Rules prescribe", "s.5(4)(g)"]
      ],
      undertaking: null,
      checklist: [
        ["At least one full-time counsellor engaged", "s.7"],
        ["No misleading advertisement or false information about coaching", "s.9"],
        ["Prescribed records kept, uploaded to the website, and annual information sent to the District Authority (as summarised from the Rules)", "Rules 2026, as summarised"],
        ["Fire safety measures, first aid, drinking water, separate toilets in place", "s.5(4)(f)"]
      ]
    },

    MP: {
      name: "Madhya Pradesh", status: "reported", src: "mp",
      law: "Madhya Pradesh Coaching Centres (Registration and Regulation) Rules, 2026",
      statusText: "Reported notified in the Gazette on 23 Oct 2026, with an online portal launched on 22 Dec 2026. This tool read only a news report, not the Rules; the parent law, fees and refund rule were not found.",
      authority: "As notified in the Rules (district monitoring committees headed by the Collector, as reported)",
      coverage: { mode: "more-than", n: 50, ref: "Rules 2026, as reported", text: "a centre that provides tuition, guidance or academic support and enrols more than 50 students" },
      branches: "Each branch registers separately (as reported).",
      figures: [
        f("threshold", "Covered above this many students", 50, "students", "Rules 2026, as reported", "mp"),
        f("existingDays", "Existing centres register within (days from 23 Oct 2026)", 90, "days", "Rules 2026, as reported", "mp"),
        f("validityYears", "Registration valid for", 3, "years", "Rules 2026, as reported", "mp"),
        f("regFee", "Registration fee", null, "paise", "not reported", "mp")
      ],
      refund: { prorata: false, ref: "Rules 2026, as reported", text: "The report says centres must disclose their refund policy; no refund formula was reported. Check the Rules." },
      age: null,
      counsellor: { mode: "unknown", ref: "Rules 2026, as reported", text: "The report mentions mental health counselling facilities; the exact requirement was not found." },
      existing: { days: 90, ref: "Rules 2026, as reported", fromLabel: "the notification of 23 Oct 2026", fromDates: [["2026-10-23", "notification"]] },
      renewal: { leadMonths: null, validityYears: 3, renewalYears: null, ref: "Rules 2026, as reported" },
      documents: [
        ["Online application on the state portal, one per branch", "Rules 2026, as reported"],
        ["Fee structure and refund policy (to be disclosed)", "Rules 2026, as reported"],
        ["Details of mental health counselling facilities", "Rules 2026, as reported"],
        ["Everything else the Rules list: get the form from the portal; this tool did not read the Rules", "—"]
      ],
      undertaking: null,
      checklist: [
        ["Fee structure and refund policy disclosed", "Rules 2026, as reported"],
        ["Mental health counselling facilities in place", "Rules 2026, as reported"]
      ]
    },

    MH: {
      name: "Maharashtra (draft only)", status: "draft", src: "mh",
      law: "Draft Maharashtra Private Coaching Centers (Registration and Regulation) Act, 2026",
      statusText: "A DRAFT published on 20 Aug 2026 for suggestions. It is not law. Nothing here is a legal obligation in Maharashtra until an Act is passed and brought into force. This tool read a report of the draft, not the draft itself.",
      authority: "Not settled (draft)",
      coverage: { mode: "more-than", n: 25, ref: "draft, as reported", text: "a centre giving academic coaching to more than 25 students for consideration (draft)" },
      branches: "Not reported.",
      figures: [
        f("threshold", "Draft: covered above this many students", 25, "students", "draft, as reported", "mh"),
        f("existingMonths", "Draft: existing centres register within (months from the Act coming into force)", 6, "months", "draft, as reported", "mh"),
        f("validityYears", "Draft: registration valid for", 3, "years", "draft, as reported", "mh"),
        f("renewalLeadMonths", "Draft: renewal started at least this many months before expiry", 3, "months", "draft, as reported", "mh"),
        f("refundDays", "Draft: pro-rata refund on leaving midway within", 10, "days", "draft, as reported", "mh", "Tuition, and hostel and mess where applicable."),
        f("minAge", "Draft: no students below", 13, "years", "draft, as reported", "mh"),
        f("areaPerStudent", "Draft: minimum area per student", 1, "sq m", "draft, as reported", "mh"),
        f("maxHours", "Draft: classes not more than", 5, "hours a day", "draft, as reported", "mh")
      ],
      refund: { prorata: true, ref: "draft, as reported", text: "Draft: a student who paid the full fee and leaves midway gets a pro-rata refund of tuition, and of hostel and mess charges where applicable, within ten days." },
      age: { minAge: 13, needSecondary: false, mode: "refuse", ref: "draft, as reported", text: "Draft: centres may not enrol students below 13 years of age." },
      counsellor: { mode: "system", ref: "draft, as reported", text: "Draft: every centre must establish a counselling system as prescribed." },
      existing: { months: 6, ref: "draft, as reported", fromLabel: "the Act coming into force (not yet)", fromDates: [] },
      renewal: { leadMonths: 3, validityYears: 3, renewalYears: null, ref: "draft, as reported" },
      documents: [
        ["Nothing to file yet: the Act is a draft. Prepare the policies below so you are ready.", "draft"]
      ],
      undertaking: null,
      checklist: [
        ["Draft: weekly off; classes not too early or too late; not more than five hours a day", "draft, as reported"]
      ]
    },

    OTHER: {
      name: "Another state or UT (2024 central guidelines only)", status: "advisory", src: "moe",
      law: "Guidelines for Registration and Regulation of Coaching Center 2024 (Ministry of Education)",
      statusText: "A model the Ministry sent to the States and UTs on 16 Jan 2024 to adopt through their own law. It is ADVISORY, not binding law. Your own state's law decides; this tool has not checked states other than those in the list. The Ministry's PDF no longer opens, so the figures here come from a news report of the guidelines.",
      authority: "Your state's own law or rules decide",
      coverage: { mode: "unknown", n: null, ref: "guidelines", text: "the size at which the guidelines apply was not confirmed by this tool" },
      branches: "Check your state's law.",
      figures: [
        f("threshold", "Covered above this many students", null, "students", "not confirmed", "moe"),
        f("existingMonths", "Existing centres register within (months from the guidelines taking effect in your state)", 3, "months", "guidelines, as reported", "moe"),
        f("refundDays", "Proportionate coaching and hostel fee refunded on leaving mid-course within", 10, "days", "guidelines, as reported", "moe"),
        f("minAge", "No students below (and only after the secondary school examination)", 16, "years", "guidelines, as reported", "moe"),
        f("maxHours", "Classes not more than", 5, "hours a day", "guidelines, as reported", "moe")
      ],
      refund: { prorata: true, ref: "guidelines, as reported", text: "Advisory: a student who leaves mid-course gets the proportionate coaching fee, and hostel fee, back within ten days." },
      age: { minAge: 16, needSecondary: true, mode: "refuse", ref: "guidelines, as reported", text: "Advisory: no student below 16 years of age, and enrolment only after the secondary school examination." },
      counsellor: { mode: "system", ref: "guidelines, as reported", text: "Advisory: trained counsellors and career counsellors, a healthy student-counsellor ratio; registration only with a counselling system." },
      existing: { months: 3, ref: "guidelines, as reported", fromLabel: "the date your state's rule took effect", fromDates: [] },
      renewal: { leadMonths: null, validityYears: null, renewalYears: null, ref: "your state's law" },
      documents: [
        ["Your state's own application form, if your state has a coaching law", "your state"],
        ["Prospectus and website: tutors' qualifications, courses, duration, hostel, fees, easy exit and fee refund policies, students enrolled and admitted to higher education", "guidelines, as reported"],
        ["Evidence of a counselling system", "guidelines, as reported"]
      ],
      undertaking: null,
      checklist: [
        ["Tutors all graduates; none convicted of an offence involving moral turpitude", "guidelines, as reported"],
        ["Weekly off; no test the day after it; festival leave", "guidelines, as reported"],
        ["No classes during school hours", "guidelines, as reported"],
        ["Fee not raised during the course; notes not charged separately", "guidelines, as reported"]
      ]
    }
  };

  /* The age rule the centre may adopt as ITS OWN policy where the state law has none (the 2024 guidelines' rule). */
  var CENTRE_AGE_POLICY = { minAge: 16, needSecondary: true, mode: "refuse", ref: "centre policy, modelled on the 2024 central guidelines", text: "This centre's own policy: no student below 16 years of age, and only after the secondary school (Class 10) examination." };

  /* Applies in every state: the CCPA guidelines on coaching advertisements. */
  var CCPA = {
    ref: "CCPA coaching advertisement guidelines, 2024", src: "ccpa", aboveStudents: 50,
    rules: [
      "No claim of guaranteed selection, rank, marks, admission or job.",
      "No false sense of urgency or scarcity.",
      "An advertisement that shows a successful student names the rank, the course the student took, its duration, and whether the student paid for it.",
      "The student's written consent for that use is taken after the result, not at admission.",
      "A disclaimer is in the same font size as the claim it qualifies."
    ],
    small: "The CCPA guidelines treat a provider as coaching when it coaches more than 50 students. A smaller centre is still bound by the general law on misleading advertisements under the Consumer Protection Act, 2019."
  };

  var STATUS_LABEL = {
    "in-force": "Act in force",
    "start-unconfirmed": "Act passed, start date not confirmed",
    "reported": "Rules reported, text not read",
    "draft": "DRAFT, not law",
    "advisory": "Advisory model, not binding"
  };

  return { SOURCES: SOURCES, STATES: STATES, CENTRE_AGE_POLICY: CENTRE_AGE_POLICY, CCPA: CCPA, STATUS_LABEL: STATUS_LABEL, READ: READ };
});
