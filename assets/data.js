/* ChairStack — tool data
   Every price below was read on the vendor's own pricing page on 2026-12-16 (UTC).
   If a vendor does not publish a price, the record says "quote" instead of guessing.
   Currency is USD unless marked. No affiliate links: outbound links are plain links. */

const CHECKED = "2026-12-16";

const CATS = [
  { id: "pms",     label: "Practice management", short: "PMS" },
  { id: "desk",    label: "Front desk & recall", short: "Front desk" },
  { id: "voice",   label: "Phones & AI reception", short: "Phones" },
  { id: "intake",  label: "Intake & booking", short: "Intake" },
  { id: "billing", label: "Claims, eligibility & AI", short: "Claims" },
  { id: "reviews", label: "Reviews & marketing", short: "Reviews" },
  { id: "money",   label: "Payments & financing", short: "Money" }
];

const TOOLS = [
  {
    id: "opendental", name: "Open Dental", cat: "pms", mono: "OD",
    url: "https://www.opendental.com/", src: "https://www.opendental.com/site/fees.html",
    priceKind: "published", priceLabel: "$199/mo per location, then $149/mo", est: [199, 199], estNote: "licence only · add-ons extra",
    priceNote: "Initial rate $199/month per location for 12 months, reduced to the published $149/month rate from month 13. Covers up to 3 providers. eServices bundle is $165/mo; eConfirmations $25/mo; Web Sched $75/mo; each is separate.",
    blurb: "The workhorse: full charting, billing, claims and imaging that you host yourself, at a licence price that has barely moved in a decade.",
    best: "A practice that wants to own its data and pay the least for a complete PM system.",
    features: ["Scheduling", "Charting & perio", "Ledger & billing", "Claims", "Patient portal", "Imaging"],
    caution: "Self-hosted means a server, backups and somebody who knows them. Open Dental Cloud and every front-desk add-on cost extra — the $199 is the licence, not the stack.",
    tags: ["budget", "own-your-data", "switch-from-legacy"]
  },
  {
    id: "practiceweb", name: "Practice-Web", cat: "pms", mono: "PW",
    url: "https://www.practice-web.com/", src: "https://www.practice-web.com/pricing/",
    priceKind: "published", priceLabel: "$179/mo for 12 months, then $135/mo", est: [179, 199], estNote: "first 12 months",
    priceNote: "New-client price $179/mo (regular $199) for 12 months, then $135/mo (regular $155). Each dentist beyond 3 adds $20/mo. Front-desk modules are separate: texting $99/mo, online scheduling $129/mo, tablet forms $75/mo, reviews $88/mo.",
    blurb: "An Open Dental-era feature set with the add-ons priced in public, so you can build the bill before you call anyone.",
    best: "A small practice that wants a complete PM system with every add-on price visible up front.",
    features: ["Scheduling", "Charting", "Billing", "Portal", "Mobile forms", "Practice analyzer"],
    caution: "The headline price covers the PM system only. Texting, online scheduling and forms are separate line items that can more than double it.",
    tags: ["budget", "own-your-data"]
  },
  {
    id: "tab32", name: "tab32 Alpine", cat: "pms", mono: "T32",
    url: "https://www.tab32.com/", src: "https://tab32.com/pricing/",
    priceKind: "published", priceLabel: "$95/mo, unlimited providers", est: [95, 95], estNote: "subscription only",
    priceNote: "$95/month with unlimited providers and users, no contract and no setup fee, and the vendor says the price does not rise after year one. Claims are $0.25 each, claim attachments $0.50, AI eligibility checks $0.75.",
    blurb: "A browser-based PM system priced flat, with AI notes and eligibility sold per use instead of per seat.",
    best: "A price-sensitive or growing practice that refuses per-provider pricing and long contracts.",
    features: ["Cloud scheduling", "Charting", "Imaging", "Ledger", "Claims ($0.25)", "AI notes & perio"],
    caution: "Usage charges (claims, attachments, eligibility, AI minutes) are the bill you cannot see in advance. Ask your monthly claim volume first.",
    tags: ["budget", "no-contract", "cloud"]
  },
  {
    id: "carestack", name: "CareStack", cat: "pms", mono: "CS",
    url: "https://carestack.com/", src: "https://carestack.com/pricing",
    priceKind: "published", priceLabel: "From $829/mo Essentials · $1,299 Intelligence", est: [829, 829], estNote: "Essentials tier",
    priceNote: "Essentials starts at $829/month; Intelligence starts at $1,299/month and adds AI clinical notes, voice perio, and AI X-ray analysis and diagnosis support by Overjet. Custom plans are quoted.",
    blurb: "One cloud platform for scheduling, forms, payments, claims and reporting. Optional suites (VoiceStack, CareRevenue) are sold separately and an implementation fee is possible.",
    best: "A practice with 4+ chairs that is tired of stitching five vendors together.",
    features: ["Multi-specialty scheduling", "Forms & kiosk", "Claims & ERA", "Payments", "Reporting", "AI X-rays (Overjet)"],
    caution: "The Essentials price is roughly four times a licence-based PM system. Worth it only if you actually cancel the bolt-ons it replaces.",
    tags: ["all-in-one", "cloud", "replace-bolt-ons"]
  },
  {
    id: "oryx", name: "Oryx Dental", cat: "pms", mono: "OX",
    url: "https://oryxdental.com/", src: "https://oryxdental.com/pricing/",
    priceKind: "published", priceLabel: "$650/mo Pro · $899/mo Automate · $1,399/mo AI", est: [650, 650], estNote: "Pro, 2 providers",
    priceNote: "Pro $650/mo, Automate $899/mo, AI $1,399/mo; each includes up to 2 providers, +$100/mo per extra provider (+$200 on AI). New customers start paying 3 months after signup. Startup offer: $0/mo until 200 patients or 12 months.",
    blurb: "All-in-one cloud PM with engagement, eligibility and collections built in, plus a genuine $0 start for new practices.",
    best: "A practice opening from scratch, or one that wants automation without adding vendors.",
    features: ["Scheduling", "Forms & portal", "Two-way text", "Eligibility & claims", "Payments", "Imaging"],
    caution: "The $0 startup offer converts to full price at 200 patients or 12 months, whichever comes first. Extra providers cost more.",
    tags: ["all-in-one", "startup", "cloud"]
  },
  {
    id: "curve", name: "Curve Dental", cat: "pms", mono: "CV",
    url: "https://www.curvedental.com/", src: "https://www.curvedental.com/pricing",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "Curve publishes what is included but not what it costs: pricing is quoted after a demo. The page advertises special pricing for startup practices.",
    blurb: "Cloud PM whose licence is designed to replace your server, your IT contract and several bolt-on subscriptions at once.",
    best: "A practice moving off Dentrix or Eaglesoft that wants one cloud bill instead of five.",
    features: ["Scheduling", "Charting", "eClaims & ERA", "Digital forms", "Patient engagement", "Imaging"],
    caution: "No public price. The 'replaces Lighthouse and Solutionreach' claim is the vendor's; get the exact modules in writing before comparing.",
    tags: ["cloud", "quote", "switch-from-legacy"]
  },
  {
    id: "denticon", name: "Denticon (Planet DDS)", cat: "pms", mono: "DN",
    url: "https://www.planetdds.com/", src: "https://www.planetdds.com/pricing/",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "No public price; Planet DDS routes every enquiry to a demo request. Built for multi-location groups rather than single offices.",
    blurb: "Cloud PM built for groups: centralised reporting and standard workflows across locations.",
    best: "A second or third location that needs one dashboard over all of them.",
    features: ["Multi-location reporting", "Scheduling", "Charting", "Claims", "Central admin"],
    caution: "A group platform. A single-chair practice will pay for structure it does not use.",
    tags: ["multi-location", "quote", "cloud"]
  },
  {
    id: "dentrix", name: "Dentrix", cat: "pms", mono: "DX",
    url: "https://www.dentrix.com/", src: "https://www.dentrix.com/",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "No public price on the vendor site; sold through Henry Schein representatives with a quoted bundle and setup.",
    blurb: "The default US dental PM system: deep feature set and the largest add-on ecosystem — which is also why practices stay for years.",
    best: "A practice that needs a specific integrator or lab that only talks to Dentrix.",
    features: ["Charting", "Scheduling", "Billing", "eServices", "Huge add-on ecosystem"],
    caution: "Month-to-month is rare, and every front-desk feature is a separately licensed module. Read the renewal clause.",
    tags: ["legacy", "quote", "ecosystem"]
  },
  {
    id: "eaglesoft", name: "Eaglesoft (Patterson)", cat: "pms", mono: "ES",
    url: "https://www.eaglesoft.net/", src: "https://www.eaglesoft.net/",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "No public price; Patterson quotes software, hardware and support together.",
    blurb: "Long-standing on-premise PM system with 55+ authorised integrations and Patterson's service network behind it.",
    best: "A practice already inside Patterson's hardware and support relationship.",
    features: ["Charting", "Scheduling", "Billing", "Imaging", "55+ integrations"],
    caution: "On-premise by default. Ask what hosting, backup and upgrade costs are before comparing to cloud licences.",
    tags: ["legacy", "quote", "on-premise"]
  },
  {
    id: "dentally", name: "Dentally (UK)", cat: "pms", mono: "DY",
    url: "https://dentally.co/", src: "https://dentally.co/pricing/",
    priceKind: "published", priceLabel: "£285–£551/mo per site", est: null, estNote: "GBP, ex VAT",
    priceNote: "Starter £285/mo, Essentials £410/mo, Pro £551/mo, excluding VAT, with unlimited users. UK pricing in GBP; not converted here.",
    blurb: "UK cloud PM with NHS claims, unlimited users and digital forms from the Starter plan. Listed for UK readers, not as a US comparison.",
    best: "A UK practice that wants cloud PM without per-user licences.",
    features: ["NHS claims", "Unlimited users", "Digital forms", "Online booking", "AI note trial"],
    caution: "UK only. NHS workflows and GBP ex-VAT pricing mean it should not be lined up against US systems on price.",
    tags: ["uk", "cloud", "published"]
  },

  {
    id: "flex", name: "Flex", cat: "desk", mono: "FX",
    url: "https://flex.dental/", src: "https://flex.dental/pricing/",
    priceKind: "published", priceLabel: "$299–$599/mo per location", est: [314, 414], estNote: "$299 base · $399 with booking",
    priceNote: "Essentials $299, Growth $399, Ultimate $599 per location per month, plus a $15/mo Open Dental integration fee that Flex passes through at cost. Requires Open Dental.",
    blurb: "A front desk layer built only for Open Dental: texts, forms, card-on-file booking and eligibility across three plans.",
    best: "An Open Dental practice that wants reminders, forms and booking without three vendors.",
    features: ["Confirmations & reminders", "Two-way texting", "Web forms", "Online booking", "Eligibility (Ultimate)"],
    caution: "Open Dental only. If you are on Dentrix or Eaglesoft, this is not an option at any price.",
    tags: ["opendental", "all-in-one-frontdesk", "published"]
  },
  {
    id: "weave", name: "Weave", cat: "desk", mono: "WV",
    url: "https://www.getweave.com/", src: "https://www.getweave.com/pricing/",
    priceKind: "published", priceLabel: "From $199/mo + $149 bundles", est: [199, 199], estNote: "base $199 · each bundle +$149",
    priceNote: "Base plan from $199/mo (with phones; the no-phone option is cheaper) and two optional bundles at $149/mo each: Coordinate (scheduling, forms, reminders, recall) and Attract (reviews, text connect, email, bulk text).",
    blurb: "Phones, texting, reminders and reviews sold as one platform, with an AI receptionist now in early access.",
    best: "A practice whose main pain is the phone and whose PMS is not Open Dental.",
    features: ["Phone system", "Two-way texting", "Missed-call text", "Text to pay", "Reminders", "Reviews"],
    caution: "The $199 is the base, not the front desk. Adding both bundles takes a single location to roughly $497/mo before usage.",
    tags: ["phone", "any-pms", "published"]
  },
  {
    id: "solutionreach", name: "Solutionreach", cat: "desk", mono: "SR",
    url: "https://www.solutionreach.com/", src: "https://www.solutionreach.com/pricing",
    priceKind: "published", priceLabel: "From $199/mo", est: [199, 199], estNote: "from $199 · recall in a higher package",
    priceNote: "The vendor states pricing starts at $199; modules are sold as four packages (Patient Connect, Practice Efficiency, Practice Growth, Enterprise) and the final figure depends on the package mix.",
    blurb: "Reminders, recall, two-way texting and reviews with an AI receptionist in the upper packages.",
    best: "A practice that wants recall and reminders from a specialist rather than its PM vendor.",
    features: ["Reminders", "Recall", "Two-way text", "Reviews", "Digital intake", "AI receptionist (Pro)"],
    caution: "Only the entry price is public. Eligibility and AI receptionist sit in higher packages, so ask for the package price, not the starting price.",
    tags: ["recall", "any-pms", "published"]
  },
  {
    id: "revenuewell", name: "RevenueWell", cat: "desk", mono: "RW",
    url: "https://www.revenuewell.com/", src: "https://www.revenuewell.com/plans",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "The plans page lists modules and bundles but no prices; a demo or call is required. Third-party directories cite a $189 starter tier, which the vendor does not publish.",
    blurb: "A 'practice growth platform' with a ranked daily task list for the front desk, plus forms, recall, reviews and payments.",
    best: "A practice that wants the front desk to start each day with a sorted to-do list.",
    features: ["Action center", "Reminders", "Recall", "Reviews", "Online scheduling", "Portal"],
    caution: "Third-party listings quote $189 but the vendor publishes nothing; treat any figure you see without a written quote as an estimate.",
    tags: ["recall", "any-pms", "quote"]
  },
  {
    id: "lighthouse", name: "Lighthouse 360", cat: "desk", mono: "L360",
    url: "https://www.lighthouse360.com/", src: "https://www.lighthouse360.com/",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "No published price; the site asks for a demo. Third-party directories list around $399/mo for the entry tier, which the vendor does not confirm.",
    blurb: "The classic dental recall and reminder engine: automatic confirmations, reactivation and a front-desk task list.",
    best: "A practice whose hygiene recall is the leak it most wants closed.",
    features: ["Perfect Recall", "Auto reminders", "Reactivation", "Two-way text", "Reviews", "Task list"],
    caution: "No public price. Its long-standing integrations are the reason to look, not the price.",
    tags: ["recall", "any-pms", "quote"]
  },
  {
    id: "nexhealth", name: "NexHealth", cat: "intake", mono: "NX",
    url: "https://www.nexhealth.com/", src: "https://www.nexhealth.com/pricing",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "No public price; the page collects a demo request. NexHealth advertises that it will buy out an existing vendor contract.",
    blurb: "Real-time scheduling, digital forms and two-way messaging that write straight back into your existing PMS.",
    best: "A practice that likes its PM system but hates its booking and intake workflow.",
    features: ["Real-time online booking", "Digital forms", "Two-way messaging", "Payments", "Eligibility", "Reviews"],
    caution: "Quote only, and the buy-out offer depends on the contract you are leaving. Get the buy-out in writing.",
    tags: ["booking", "any-pms", "quote"]
  },
  {
    id: "clara", name: "Clara (ModMed)", cat: "desk", mono: "CL",
    url: "https://www.klara.com/", src: "https://www.klara.com/pricing/",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "Klara is now ModMed's Clara; no public price, demo required.",
    blurb: "Secure patient messaging and photo sharing that keeps clinical questions out of the front desk's phone queue.",
    best: "A practice drowning in clinical questions that arrive by phone and voicemail.",
    features: ["HIPAA messaging", "Photo sharing", "Templates", "Team inbox", "Patient intake"],
    caution: "Messaging only: it does not schedule or bill. Pair it with something that does.",
    tags: ["messaging", "any-pms", "quote"]
  },

  {
    id: "mango", name: "Mango Voice", cat: "voice", mono: "MV",
    url: "https://www.mangovoice.com/", src: "https://www.mangovoice.com/pricing/",
    priceKind: "published", priceLabel: "From $119/mo · $419 AI tier", est: [119, 419], estNote: "1–3 location slider",
    priceNote: "Phone Suite $119/mo, Premier $219/mo (adds Mango AI), AI Suite $419/mo (adds Margo, a 24/7 AI receptionist). Prices for 1–3 locations on the page's slider; a one-time implementation fee applies and free phones come with annual billing.",
    blurb: "A dental-specific phone system that escalates from plain phones to AI call intelligence to a 24/7 AI receptionist.",
    best: "A practice that wants call analytics and a fallback AI answerer without changing its PMS.",
    features: ["Unlimited calls", "Secure fax", "Call intelligence", "AI receptionist (AI Suite)"],
    caution: "Implementation fee is one-time and not shown in the headline. AI receptionist only exists on the $419 tier.",
    tags: ["phone", "any-pms", "published"]
  },
  {
    id: "arini", name: "Arini", cat: "voice", mono: "AR",
    url: "https://www.arini.ai/", src: "https://www.arini.ai/",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "The vendor site is demo-only. Its Capterra listing shows Starter $499/mo and Growth $799/mo; treat that as a third-party figure, not a vendor price.",
    blurb: "A dental-only AI receptionist that answers calls, books into the PMS and runs outbound recall and confirmation campaigns.",
    best: "A practice losing new-patient calls during treatment hours.",
    features: ["Inbound call handling", "PMS booking", "Outbound workflows", "8+ PMS integrations"],
    caution: "Call caps are not public. Ask what happens after your included minutes, in dollars.",
    tags: ["ai-reception", "any-pms", "quote"]
  },
  {
    id: "annie", name: "Annie", cat: "voice", mono: "AN",
    url: "https://www.helloannie.com/", src: "https://www.helloannie.com/services/ai-dental-receptionist",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "No price is published on the vendor site; a demo is required to get one.",
    blurb: "An AI dental receptionist that answers missed calls, runs website chat and chases overdue recall.",
    best: "A one-location practice with no after-hours answering and no call centre.",
    features: ["Missed-call answering", "Web chat", "Recall outreach", "PMS booking"],
    caution: "Quote only. Ask explicitly how many calls and minutes are included before comparing it to a $419 published tier.",
    tags: ["ai-reception", "any-pms", "quote"]
  },
  {
    id: "dentina", name: "Dentina", cat: "voice", mono: "DT",
    url: "https://dentina.ai/", src: "https://dentina.ai/",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "The vendor advertises a 30-day free trial with no setup fee but no public price. A third-party index lists Inbound Standard from $299/mo and Premium from $399/mo per location billed annually.",
    blurb: "AI receptionist built by a dentist: books missed calls and dials overdue patients to confirm and rebook.",
    best: "A practice that wants recall calls made without hiring another front-desk person.",
    features: ["Missed-call booking", "Recall calls", "Dentrix/Eaglesoft/Open Dental", "30-day trial"],
    caution: "The 30-day trial has no setup fee, which makes this the cheapest way to test AI reception without a contract.",
    tags: ["ai-reception", "trial", "quote"]
  },

  {
    id: "jotform", name: "Jotform", cat: "intake", mono: "JF",
    url: "https://www.jotform.com/", src: "https://www.jotform.com/pricing/",
    priceKind: "published", priceLabel: "Free–$129/mo; HIPAA from $99/mo", est: [99, 129], estNote: "Gold for HIPAA",
    priceNote: "Starter free; Bronze $39/mo ($34 annual); Silver $49/mo ($39 annual); Gold $129/mo ($99 annual). HIPAA compliance features are only on Gold and above — Bronze and Silver state they are unavailable.",
    blurb: "Build a medical-history form in an afternoon and get the answers as structured data instead of handwriting.",
    best: "A practice that needs one specific form now and a PMS form module costs more.",
    features: ["Drag-and-drop forms", "E-signature", "Payments", "HIPAA on Gold+"],
    caution: "Gold ($129/mo monthly, $99 annual) is the first tier with HIPAA compliance features; the cheaper tiers explicitly exclude them. The page does not mention a signed BAA — ask for one in writing before any patient data goes in.",
    tags: ["forms", "budget", "published"]
  },
  {
    id: "intakeq", name: "IntakeQ", cat: "intake", mono: "IQ",
    url: "https://intakeq.com/", src: "https://intakeq.com/pricing",
    priceKind: "published", priceLabel: "$54.90–$84.90/mo", est: [54.9, 84.9], estNote: "Forms Only tier",
    priceNote: "Forms Only $54.90/mo; Practice Management $84.90/mo (adds appointments, booking widget, invoices, claims). Low-volume plans $29.90 and $59.90. HIPAA BAA included.",
    blurb: "HIPAA-ready forms and intake with e-signature, plus appointments and invoicing if you want them.",
    best: "A small clinic that wants intake and e-signature with a BAA included at a flat price.",
    features: ["Branded forms", "E-signature", "Appointment reminders", "Invoices", "HIPAA BAA"],
    caution: "Built for small clinical practices generally, not dental specifically: no dental charting, no insurance claims to dental payers.",
    tags: ["forms", "budget", "published"]
  },
  {
    id: "websched", name: "Open Dental Web Sched", cat: "intake", mono: "WS",
    url: "https://www.opendental.com/", src: "https://www.opendental.com/site/fees.html",
    priceKind: "published", priceLabel: "$75/mo per module, per location", est: [75, 75], estNote: "one module",
    priceNote: "Web Sched New Patient and Web Sched Existing Patient are $75/month each per location; Web Sched Recall is also $75/month. Web Sched ASAP is $20/month and free with Recall. Requires the Open Dental licence and support plan.",
    blurb: "Open Dental's own patient-facing booking: patients pick a real slot that lands in the schedule you already run.",
    best: "An Open Dental practice that wants online booking without another vendor, another BAA or another login.",
    features: ["Online booking", "New & existing patient flows", "Recall scheduling", "Lives inside Open Dental"],
    caution: "Open Dental only, and each Web Sched module is a separate $75 line. New-patient booking plus recall is two modules.",
    tags: ["opendental", "booking", "published", "hipaa"]
  },
  {
    id: "dentalxchange", name: "DentalXChange ClaimConnect", cat: "billing", mono: "DXC",
    url: "https://www.dentalxchange.com/", src: "https://www.practice-web.com/pricing/",
    priceKind: "usage", priceLabel: "$0.43/claim (Practice-Web rate) + $25/mo attachments + $20/mo eligibility", est: null, estNote: "usage-based",
    priceNote: "These are Practice-Web's published reseller rates for ClaimConnect — $0.43 per claim, $25/mo claim attachments, $20/mo real-time eligibility — not DentalXChange's own list price. DentalXChange says to call for accurate pricing, and rates differ by channel and volume; confirm yours.",
    blurb: "The clearinghouse most dental PM systems already talk to: claims, attachments, ERA and real-time eligibility.",
    best: "A practice still mailing claims or paying a clearinghouse per envelope.",
    features: ["Electronic claims", "Attachments", "ERA", "Eligibility", "950+ payers"],
    caution: "Usage pricing scales with claim volume and duplicate claims can be charged twice. Ask for your effective cost per claim.",
    tags: ["claims", "usage", "any-pms"]
  },
  {
    id: "pearl", name: "Pearl Second Opinion", cat: "billing", mono: "PL",
    url: "https://hellopearl.com/", src: "https://hellopearl.com/case-studies/second-opinion-spellcheck-for-dentists-august-de-oliveira",
    priceKind: "quote", priceLabel: "Quote (~$350/mo in vendor case study)", est: null,
    priceNote: "No public price list. Pearl's own published case study of a 4-chair, one-dentist practice states a cost of around $500 for setup and about $350/month. That is one practice's reported cost, not a rate card — get a written quote.",
    blurb: "Chairside AI that highlights caries, bone loss and other findings on 2D radiographs as an assistive second read — visible to the patient, diagnosed by the dentist.",
    best: "A practice whose treatment plans stall because patients cannot see the problem.",
    features: ["FDA-cleared assistive detection", "Bitewing, periapical, panoramic", "40+ imaging integrations", "Patient-facing overlays"],
    caution: "Assistive only: Pearl's own FAQ says Second Opinion is not intended for use as a diagnostic device, and findings can be wrong. The ~$350/mo figure comes from one vendor case study, not a price list.",
    tags: ["ai-xray", "quote", "any-pms"]
  },
  {
    id: "overjet", name: "Overjet", cat: "billing", mono: "OJ",
    url: "https://www.overjet.ai/", src: "https://www.overjet.ai/pricing",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "No public price; the pricing URL opens a demo request.",
    blurb: "Assistive AI annotations and measurements on radiographs, plus an FDA-cleared image-quality check and draft notes — the diagnosis stays with the clinician.",
    best: "A multi-provider practice standardising how X-rays are read and explained.",
    features: ["AI annotations & measurements", "Image quality checks", "Note drafting", "PMS sync"],
    caution: "Quote only. Ask whether pricing is per image or per practice, what happens to images if you leave, and which claims are FDA-cleared versus marketing.",
    tags: ["ai-xray", "quote", "multi-provider"]
  },
  {
    id: "dentalintel", name: "Dental Intelligence", cat: "billing", mono: "DI",
    url: "https://www.dentalintel.com/", src: "https://www.dentalintel.com/",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "No public price. Third-party directories list from about $399/mo per location with a setup fee; the vendor confirms nothing publicly.",
    blurb: "Analytics that watch the schedule, the ledger and the recall list and tell the team what to fix today.",
    best: "A practice with data in its PMS but no one with time to read it.",
    features: ["Morning huddle", "Production & collection KPIs", "Recall analytics", "Case acceptance tracking"],
    caution: "Quote only, annual contracts are common, and the setup fee is not on the site. Ask for the renewal terms in writing.",
    tags: ["analytics", "quote", "any-pms"]
  },
  {
    id: "jarvis", name: "Jarvis Analytics", cat: "billing", mono: "JV",
    url: "https://www.jarvisanalytics.com/", src: "https://www.jarvisanalytics.com/pricing",
    priceKind: "quote", priceLabel: "Configured quote per office", est: null,
    priceNote: "The pricing page is a configurator: you choose the number of locations and add-ons and the figure is generated per office per month. It says 'no hidden fees' but no fixed public list price.",
    blurb: "Business-intelligence dashboards for groups: aging, hygiene recall, scorecards and treatment mining in one place.",
    best: "A group of 2+ offices that needs the same numbers everywhere.",
    features: ["Multi-office KPIs", "Aging", "Hygiene recall", "Scorecards", "Treatment miner"],
    caution: "Priced per office, so it multiplies with growth. A single office rarely justifies it.",
    tags: ["analytics", "multi-location", "quote"]
  },

  {
    id: "nicejob", name: "NiceJob", cat: "reviews", mono: "NJ",
    url: "https://nicejob.com/", src: "https://get.nicejob.com/pricing",
    priceKind: "published", priceLabel: "$95/mo Starter · $135/mo Pro", est: [95, 135], estNote: "Starter tier",
    priceNote: "Starter $95/mo, Pro $135/mo, no contract. Includes SMS and email review requests, website widgets and a reviews microsite.",
    blurb: "Automated review requests after every visit, with the reviews shown on your site and shared to social.",
    best: "A practice with happy patients and a Google rating that does not show it.",
    features: ["Review requests", "Website widgets", "Social sharing", "AI replies (Pro)", "NPS surveys"],
    caution: "General small-business tool, not dental-specific: it does not connect to your PMS, so you upload patient contacts yourself. Review requests use patient data — confirm your BAA position and never filter out patients you expect to be unhappy.",
    tags: ["reviews", "budget", "any-pms"]
  },
  {
    id: "birdeye", name: "Birdeye", cat: "reviews", mono: "BE",
    url: "https://birdeye.com/", src: "https://www.birdeye.com/pricing/",
    priceKind: "quote", priceLabel: "Quote per location", est: null,
    priceNote: "The pricing page is a configurator that builds a price per location per month; no fixed public tier prices.",
    blurb: "Reputation, listings and an AI front-desk agent bundled per location.",
    best: "A multi-location practice that wants reviews, listings and an AI answerer under one bill.",
    features: ["Reviews", "Listings", "AI front desk", "Surveys", "Multi-location"],
    caution: "Per location, and the configurator will not show a number until you pick modules. Compare against $95 NiceJob before committing.",
    tags: ["reviews", "multi-location", "quote"]
  },
  {
    id: "podium", name: "Podium", cat: "reviews", mono: "PD",
    url: "https://www.podium.com/", src: "https://www.podium.com/pricing/",
    priceKind: "quote", priceLabel: "Quote", est: null,
    priceNote: "No public price; the page says plans are tailored and to talk to sales.",
    blurb: "Text-first inbox, review requests and an AI employee ('Jerry') that answers and books across web chat and text.",
    best: "A practice whose reviews and texts are handled from one inbox rather than three apps.",
    features: ["Web chat & inbox", "Review invites", "Text marketing", "Payments", "AI employee add-on"],
    caution: "Priced for local businesses broadly, not dental. Its review requests do not know about appointments unless integrated.",
    tags: ["reviews", "any-pms", "quote"]
  },
  {
    id: "swell", name: "Swell", cat: "reviews", mono: "SW",
    url: "https://www.swellcx.com/", src: "https://www.swellcx.com/pricing/",
    priceKind: "quote", priceLabel: "Quote per location", est: null,
    priceNote: "No published price list; Swell says pricing depends on locations and modules and is worked out on a call. It signs a HIPAA BAA.",
    blurb: "Reputation management built for healthcare groups, with one review link per location and requests after each visit.",
    best: "A practice that wants reviews handled by a healthcare-focused vendor with a BAA.",
    features: ["Review requests", "Per-location links", "HIPAA BAA", "SOC 2 Type II"],
    caution: "Quote only. For a single location, a $95 general tool does most of the same job.",
    tags: ["reviews", "quote", "hipaa"]
  },

  {
    id: "sunbit", name: "Sunbit", cat: "money", mono: "SB",
    url: "https://sunbit.com/merchant-benefits/dental/", src: "https://sunbit.com/merchant-benefits/dental/",
    priceKind: "published", priceLabel: "No monthly fee · practice fees from 1.9%", est: [0, 0],
    priceNote: "No monthly subscription. One fee per financed case, advertised as low as 1.9% (for example $57 on a $3,000 case). Patients see no-interest plans up to 24 months only if the balance is paid in full before the promo ends; otherwise interest accrues from the purchase date, APR 0–35.99%, with a down payment at checkout. Approval is not guaranteed.", estNote: "no subscription",
    blurb: "Patient financing with a flat per-case fee: the vendor reports an 87% approval rate and no-interest plans up to 24 months for approved patients.",
    best: "A practice that loses implant or ortho cases on 'I cannot pay today'.",
    features: ["No monthly fee", "Flat per-case fee", "87% approval claimed", "No hard credit check for prequalification"],
    caution: "The 1.9% is the low end and depends on volume and eligibility; the 87% approval figure is the vendor's own, from its application data. Interest accrues from purchase if the promo is not paid in full — quote the APR to patients, not just the monthly payment.",
    tags: ["financing", "no-monthly-fee", "any-pms"]
  },
  {
    id: "carecredit", name: "CareCredit", cat: "money", mono: "CC",
    url: "https://www.carecredit.com/providers/", src: "https://www.carecredit.com/providers/faq/",
    priceKind: "published", priceLabel: "No monthly fee · merchant fees from 1.9%", est: [0, 0],
    priceNote: "No annual or monthly fee for providers. Merchant fees are tied to the promotional plan the patient picks and are advertised as low as 1.9%; ask CareCredit for the fee at each term before you choose which promotions to offer. Patients get 6/12/18/24-month no-interest only if the balance is paid in full inside the window; otherwise standard account terms apply — see the card's Rates & Fees for the APR.", estNote: "no subscription",
    blurb: "A dedicated health-and-wellness credit card patients can apply for at the desk; the practice pays no annual or monthly fee.",
    best: "A practice that wants the financing option patients recognise without a subscription.",
    features: ["No monthly fee", "6/12/18/24-month promotions", "Payment in two business days", "Non-recourse"],
    caution: "Your fee depends on which promotion the patient chooses, and patients pick the longest one. Ask for the fee at each term, not the 'as low as' rate.",
    tags: ["financing", "no-monthly-fee", "any-pms"]
  }
];

/* Situations for the picker. */
const CHAIRS = [
  { id: "1-2", label: "1–2 chairs", note: "solo or tiny" },
  { id: "3-5", label: "3–5 chairs", note: "typical small office" },
  { id: "6-10", label: "6–10 chairs", note: "busy single site" },
  { id: "11+", label: "11+ chairs", note: "group territory" }
];

const PAINS = [
  { id: "phone",  label: "The phone never stops ringing", note: "missed calls, voicemail, no after-hours answer" },
  { id: "noshow", label: "No-shows and recall gaps", note: "empty slots, overdue hygiene" },
  { id: "claims", label: "Insurance is slowing us down", note: "eligibility, claims, denials" },
  { id: "intake", label: "Paperwork and check-in", note: "forms, signatures, patient info" },
  { id: "cost",   label: "Software costs too much", note: "too many subscriptions" },
  { id: "growth", label: "We need more new patients", note: "reviews, visibility, case acceptance" }
];

const STACKS = [
  { id: "legacy",  label: "Dentrix or Eaglesoft", note: "on-premise, paid modules" },
  { id: "opendental", label: "Open Dental", note: "self-hosted, add-ons extra" },
  { id: "cloud",   label: "A cloud PM system", note: "CareStack, Oryx, Curve, tab32" },
  { id: "none",    label: "Paper, spreadsheets or nothing", note: "starting fresh" }
];

/* Contract terms, only where the vendor states them on the page we read.
   Everything else says "ask" rather than guessing a lock-in period. */
const CONTRACT = {
  opendental: "12-month initial, then month to month",
  practiceweb: "12-month initial price",
  tab32: "No contract",
  flex: "No long-term contract",
  weave: "No long-term contract (annual discounts)",
  solutionreach: "Yearly contract option",
  intakeq: "No contract",
  websched: "Month to month",
  nicejob: "No contract",
  jotform: "Monthly or annual",
  mango: "Monthly or annual",
  sunbit: "No monthly commitment",
  carecredit: "No annual or monthly fee",
  dentalintel: "Ask the vendor"
};
