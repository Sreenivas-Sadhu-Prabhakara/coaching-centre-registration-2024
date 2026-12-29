# Coaching Centre Registration & 2024-Guidelines Compliance Kit

A free, browser-only kit for private coaching and test-prep centres in India. You choose the state a branch is in, and the kit:

- **says whether that state's law covers the branch**, with the rule it used;
- **lists the registration document set** that state's law asks for, and fills in the **proprietor's undertaking** from the section text;
- **drafts the policy pack**: the fee and refund policy, the student wellbeing and counselling policy, the code of conduct, and the disclosures and advertising policy. Each clause is marked *Required* (with its section), *Advisory*, *Draft rule* or *the centre's own choice*;
- **works out one student's refund** on leaving midway, in integer paise;
- **runs an age gate on the admission register**: it refuses, or asks for written parental consent, exactly as the state's rule says, and keeps the register append-only;
- **builds a dated renewal and compliance checklist**: the deadline for existing centres, the renewal apply-by date, counsellors needed and floor area, plus the state's own items.

Part of **Open MSME**, open-source tools for micro and small businesses in India and the Philippines: <https://sreenivas-sadhu-prabhakara.github.io/openmsme/>

Related tools: [Admission intake & merit list](https://sreenivas-sadhu-prabhakara.github.io/admission-intake-document-checklist/) · [Fee instalment & dropout-risk tracker](https://sreenivas-sadhu-prabhakara.github.io/fee-installment-dropout-risk-tracker/).

## Who it's for

Owners of private coaching and test-prep centres who are setting up, or regularising an existing centre, under the new state coaching laws.

## Important: the 2024 guidelines are not the law

The Ministry of Education's *Guidelines for Registration and Regulation of Coaching Center 2024* are a **model** sent to the states. They are not binding law; **the state's own law decides**. The final Rajasthan Act has **no bar on students under 16**. In Jharkhand a student under 16, or one who has not passed matriculation, may be enrolled with written parental consent. The Maharashtra draft says 13. So the kit asks for the state first and never presents the 16-year rule as national law. Where a state has no age rule, the kit offers the 16-year rule as **the centre's own policy**, clearly labelled as such, and the centre can switch it off.

## How it avoids a wrong or falsely reassuring answer

| Risk | What the kit does | Tests (`test/core.test.cjs`) |
| --- | --- | --- |
| 1. The wrong law: the advisory model or a draft shown as binding, or one state's figure used for another | One data file (`assets/rules.js`). Every figure carries its section and source, and a status: in force, start date not confirmed, reported, draft, advisory. A figure that was not found stays "not found" and is never borrowed. The documents, policies and checklist print stamped **DRAFT** until the operator has ticked every figure against the current rules. A draft or advisory law stays DRAFT even then. Each policy clause names its basis. | `risk 1: …` (4 tests) |
| 2. A false "you don't need to register" | "More than N" is tested at N and N+1. A missing count, or an unknown threshold (the 2024 guidelines), gives "not known", never "not covered". The Haryana scope (competitive-exam coaching; only individual home tuition up to 50 a day excluded) is modelled as written. The verdict always prints its rule, the counting caveat and branch-wise registration. Centres below 50 students are told that general misleading-advertisement law still applies. | `risk 2: …` (3 tests) |
| 3. A wrong age gate | Age is completed years on the date of admission, exact at the birthday. Someone born on 29 February turns a year older on 1 March in a common year (the stricter reading). A missing date of birth, an admission dated after today, and an unknown Class 10 result are never "allowed". Jharkhand's rule needs the guardian's name and a consent date on or before admission. | `risk 3: …` (4 tests) |
| 4. A wrong refund | Integer paise. Pro rata by calendar days, with the day of leaving counted as used. The fee for the days used is rounded down to the paisa, so any rounding favours the student. A zero refund says why. Overpayment and an ended course are refused. States with no refund formula say so and use the centre's own period. Commas are accepted only as well-formed thousands separators (Indian `1,00,000` or `100,000`), and every value the kit writes into an input reads back through the same parser. | `risk 4: …` (4 tests) |
| 5. A register that can be rewritten | Append-only: no single entry can be edited or deleted. **Clear everything** and **Import a backup** replace the whole register at once (each asks first), so export a backup before either. A correction or strike-out is a new entry naming the original and a reason, and a correction goes through the age gate again. The age rule an entry was judged under is stored **inside the entry**. Recording time comes from the device clock, cannot go backwards, and is kept apart from the admission date you type. A correction recorded late gives the same register as one recorded in order. A damaged, cut-off or renumbered saved file is refused, not opened as empty. A student typed two ways ("Kavya Nair" / "nair, KAVYA") is shown next to the new entry. The CSV neutralises formula-like cells, and its file name holds no student data. | `risk 5: …` (5 tests) |
| 6. Wrong or missing deadlines, or an empty checklist read as all clear | Month arithmetic lands on the month's last day when needed (31 Aug + 6 months = 28/29 Feb). Deadlines show their base date and working, and where the base is ambiguous (Jharkhand's "from the enactment") they show both readings and use the earlier one. The renewal date comes from the printed expiry; an estimate is labelled ESTIMATED. Overdue and not-known items are flagged. "Today" is read at every render. The summary never says all clear while an item is open. | `risk 6: …` (4 tests) |

## The named rules it implements

Read on 29 December 2026 unless stated. "Primary" means the Act's gazette text; "secondary" means a report of the rules. Rules marked secondary were **not read in their own text**.

| Rule | What the kit uses | Source |
| --- | --- | --- |
| Rajasthan Coaching Centres (Control and Regulation) Act, 2025 (Act No. 16 of 2025) | s.2(d) more than 100 students; s.7(2) existing centres apply within 3 months of commencement; s.7(4) branch-wise; s.7(6) valid 3 years; s.7(7) renew 2 months before expiry; s.8 conditions; s.9(1) undertaking; s.10 infrastructure (1 sq m per student, Fire and Building Safety Certificate); s.11 classes (5 hours a day, weekly off); s.12 code of conduct; s.13(4) pro-rata refund within 10 days, hostel and mess included; s.14 counselling; s.19 ₹50,000 / ₹2,00,000 / cancellation; s.6(2)(d) at least four instalments. **Start date (s.1(3), by notification) not confirmed.** | primary: <https://prsindia.org/files/bills_acts/acts_states/rajasthan/2025/Act16of2025RJ.pdf> |
| Jharkhand Coaching Centre (Control and Regulation) Act, 2025 (Jharkhand Act 01 of 2026) | In force on publication (Gazette 2 Mar 2026; assent 20 Jan 2026); s.2(c),(d) more than 50 students, online included; s.13(1) existing centres within 6 months "from the enactment"; s.13(6)–(8) application contents and undertakings; s.13(13) performance bank guarantee ₹5,00,000 / ₹1,00,000 / ₹50,000; s.13(16) valid 5 years; s.13(21) renew 6 months before expiry; s.13(8)(b), s.14(1) under 16 or not matriculated only with written informed parental consent; s.13(7)(h), s.15 one certified counsellor per 1000 students; s.17 operations; s.26(10) up to ₹5,00,000 / ₹10,00,000 / cancellation; s.31 English text prevails. | primary: <https://prsindia.org/files/bills_acts/acts_states/jharkhand/2026/Act1of2026JH.pdf> |
| Haryana Registration and Regulation of Private Coaching Institutes Act, 2024 (Haryana Act No. 12 of 2024) | s.2(iv) competitive-exam coaching; individual home tuition up to 50 students a day excluded; s.5(1) within 3 months of commencement; s.5(3) branch-wise; s.5(4) application information; s.5(7) valid 3 years; s.7 one full-time counsellor; s.10 ₹25,000 / ₹1,00,000 / cancellation. **Commencement date not confirmed.** | primary: <https://prsindia.org/files/bills_acts/acts_states/haryana/2024/Act12of2024HR.pdf> |
| Haryana Private Coaching Institutes (Registration and Regulation) Rules, 2026 | Notified 24 Aug 2026; fee ₹10,000 for 3 years; renewal ₹5,000 for 1 year, applied for 1 month before expiry | secondary (TeamLease RegTech, 28 Aug 2026): <https://teamleaseregtech.com/updates/article/59094/haryana-private-coaching-institutes-registration-and-regulation-rules-2026/> |
| Madhya Pradesh Coaching Centres (Registration and Regulation) Rules, 2026 | Notified 23 Oct 2026; more than 50 students; 3 years; existing centres within 90 days (21 Jan 2027); branch-wise; portal from 22 Dec 2026 | secondary (Punjab Kesari / IANS, 21 Dec 2026): <https://english.punjabkesari.com/india/mp-govt-to-start-online-portal-for-registration-of-coaching-centres-tuesday> |
| Draft Maharashtra Private Coaching Centers (Registration and Regulation) Act, 2026 | **Draft only**, published 20 Aug 2026: more than 25 students; 3 years; renew 3 months before expiry; existing centres within 6 months; pro-rata refund within 10 days; minimum age 13; 1 sq m; 5 hours a day | secondary (SCC Online, 25 Aug 2026): <https://www.scconline.com/blog/post/2026/08/25/draft-maharashtra-private-coaching-centers-act-2026/> |
| Guidelines for Registration and Regulation of Coaching Center 2024 (Ministry of Education, 16 Jan 2024) | **Advisory**, used for "another state": no students under 16, and only after the secondary school exam; proportionate refund within 10 days, hostel included; counsellors; graduate tutors; 3 months for existing centres; 5 hours a day. The Ministry's PDF link no longer opens. | secondary (The Quint, 19 Jan 2024): <https://www.thequint.com/news/education/new-guidelines-for-coaching-institutes-education-ministry> |
| CCPA Guidelines for Prevention of Misleading Advertisement in Coaching Sector, 2024 | More than 50 students; no guaranteed selection, rank or marks; no false urgency; a topper ad gives rank, course, duration and whether paid, with consent taken after the result; disclaimer in the same font size | per the catalog's law check of 22 Dec 2026: <https://livelaw.in/pdf_upload/guidelines-for-prevention-of-misleading-advertisement-in-coaching-sector-2024-571711.pdf> |

The undertaking wording and the policy clauses are **this tool's own drafting** from the sections cited, not a prescribed form. Where the rules prescribe a form, that form decides the layout: copy the substance into it. All the wording lives in `assets/rules.js` and `assets/core.js` (`POLICIES`).

## Install and run

Nothing to install. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000      # then open http://127.0.0.1:8000/
```

Tests (Node 20 or later, no dependencies):

```sh
node --test
```

### Where the data is, and who can read it

Everything is in this browser's `localStorage` under the key `omsme-coaching-centre-kit-v1`, on this device only. The page makes no network requests. The admission register holds students' names, dates of birth, guardians' names and consent dates, often of minors. **Anyone who can use this browser profile can read it**, and so can anyone who gets an exported file (`coaching-centre-kit-<date>.json`, `admission-register-<date>.csv`; neither file name contains student data). Other tabs of the same browser share the kit. Other devices do not: there is no sync. Export a backup regularly. Clearing the browser's site data deletes the register.

## Scope and accuracy (what it does NOT do)

- **It does not register, file or make anyone compliant.** It prepares material for you to check and file.
- **States not in the list were not checked.** For them, "another state" shows only the advisory 2024 guidelines.
- **Not confirmed:** the Rajasthan Act's start date and its rules (fees, forms); the Haryana Act's commencement date, and the Haryana Rules' own text; the Madhya Pradesh Rules' text, fees and refund rule; the Jharkhand application fee; the 2024 guidelines' own text. Each is shown as "not found" or "as reported", and can be ticked only after you check it.
- **Coverage count:** the Acts do not say whether "more than N students" is counted at one time or over a year. The kit uses the number you enter and tells you to use the larger figure.
- **Refund:** pro rata by calendar days is the kit's own basis. The Acts say "pro rata" without fixing days, classes or months. For a student paying in instalments, the kit refunds what was paid beyond the fee for the days used; the Rajasthan rule is written for a student who paid in full. The 10 days are counted from the day the student left; the Acts do not say from which day.
- **Jharkhand deadline:** "6 months from the enactment" could run from assent (20 Jan 2026) or publication (2 Mar 2026). Both dates have passed; the kit uses the earlier one.
- **Not tamper-evident.** The register is append-only through the page, but anyone with access to the browser's storage, or to an exported file, can alter it. There is no hash chain.
- **No advertisement checker.** The advertising rules appear as policy clauses and a checklist item only. Checking ad copy is a separate tool in the catalog.
- **No document uploads, reminders or messages.** Nothing is sent anywhere.
- Printing from dark mode can give pale text (shared style). Print from light mode.
