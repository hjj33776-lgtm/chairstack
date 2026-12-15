/* ChairStack — picker engine, directory, compare tray.
   No external libraries, no analytics, no storage: everything runs in this page. */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const byId = {};
  TOOLS.forEach(t => { byId[t.id] = t; });
  const catLabel = id => (CATS.find(c => c.id === id) || {}).label || id;
  const catShort = id => (CATS.find(c => c.id === id) || {}).short || id;

  const kindWord = t => t.priceKind === "published" ? "vendor price" : t.priceKind === "quote" ? "no public price" : t.priceKind === "usage" ? "per claim" : "no monthly fee";

  const kindBadge = t => {
    if (t.priceKind === "published") return '<span class="badge pub">Published price</span>';
    if (t.priceKind === "quote") return '<span class="badge quote">Quote only</span>';
    if (t.priceKind === "usage") return '<span class="badge usage">Per use</span>';
    return '<span class="badge free">No monthly fee</span>';
  };

  const money = n => {
    const v = Math.round(n * 100) / 100;
    return "$" + (v % 1 === 0 ? v.toLocaleString("en-US") : v.toFixed(2));
  };

  function priceShort(t) {
    if (t.est === null) return t.priceKind === "usage" ? "Per claim" : "Quote";
    if (t.est[0] === 0 && t.est[1] === 0) return "No monthly fee";
    if (t.est[0] === t.est[1]) return money(t.est[0]) + "/mo";
    return money(t.est[0]) + "–" + money(t.est[1]) + "/mo";
  }

  /* ───────────────────────── picker ───────────────────────── */

  const state = { chairs: null, pain: null, stack: null, filter: "all", q: "", sort: "default", pubOnly: false };
  const compare = [];

  function recommend(chairs, pain, stack) {
    const picks = [];
    const notes = [];
    const swap = [];
    const small = chairs === "1-2" || chairs === "3-5";
    const big = chairs === "6-10" || chairs === "11+";
    const group = chairs === "11+";
    const hasPms = stack !== "none";
    const od = stack === "opendental";
    const cloud = stack === "cloud";
    const legacy = stack === "legacy";

    const add = (id, role, why, cost) => {
      if (!picks.some(p => p.id === id)) picks.push({ id, role, why, cost: cost || null });
    };

    if (!hasPms) {
      if (pain === "cost") add("tab32", "Base system", "A complete browser PM for a flat $95 a month with unlimited providers — the lowest published base in this list.");
      else if (group) add("carestack", "Base system", "At 11+ chairs the all-in-one maths work: one bill replaces PM, forms, payments and claims.");
      else if (big) add("oryx", "Base system", "Cloud PM from $650/mo with engagement and eligibility included; payments start 3 months after signup.");
      else add("tab32", "Base system", "A complete browser PM for a flat $95 a month with unlimited providers — the lowest published base in this list.");
    }

    if (pain === "cost" && hasPms) {
      add("tab32", "Replace the base", "Flat $95/mo, unlimited providers, no per-provider pricing. Whether it is cheaper depends on what you pay today — add up your licences and modules first.");
      notes.push("Switching PM systems also means migrating your data — Practice-Web publishes $1,195 for a conversion, and the downtime is real. Price that before you move.");
      swap.push("practiceweb");
    }

    switch (pain) {
      case "phone":
        add("weave", od ? "Answer the phone" : "Phones + missed calls",
          "$199 covers the phone, two-way texting and missed-call text. " +
          (od ? "It is the part Open Dental does not do — booking comes from Web Sched below."
              : legacy ? "Add the $149 Coordinate bundle only if you also want its reminders and forms; booking comes from NexHealth below."
                        : "Your cloud PM may already include reminders and booking, so start with the phone."));
        if (od) add("websched", "Book without a call", "One $75/mo module (new-patient or existing-patient booking) puts real slots on your website — no extra vendor, no extra BAA. Both modules is $150.");
        else if (legacy) add("nexhealth", "Book without a call", "Real-time booking that writes into Dentrix and Eaglesoft — quote only, but it removes the “can I book?” calls.");
        else if (cloud) notes.push("Cloud PMs often include online booking already — check before you pay a second vendor for it.");
        swap.push("mango", "arini");
        break;
      case "noshow":
        if (od) {
          add("flex", "Reminders + texting", "$299 covers confirmations, two-way texting and web forms. Its booking (FlexSchedule) is a $399 tier, so pairing it with Web Sched below is cheaper.", [314, 314]);
          add("websched", "Self-service booking", "$75 buys one booking module (new or existing patients); Web Sched Recall is another $75 if hygiene recall is the leak.");
        } else {
          add("solutionreach", "Reminders + recall", "From $199, with recall and the AI receptionist in higher packages — the page does not say which package holds recall, so ask.");
          if (legacy) add("nexhealth", "Real-time booking", "Writes appointments straight into Dentrix or Eaglesoft — worth a quote once reminders alone stop being enough.");
        }
        swap.push("revenuewell", "lighthouse");
        break;
      case "claims":
        if (!hasPms) {
          if (small) add("tab32", "Base with claims built in", "tab32 files claims itself at $0.25 each and checks eligibility at $0.75, so a separate clearinghouse would be a second bill for the same job.");
          else notes.push("The base system above already files claims; price its per-claim rate before adding a clearinghouse.");
          add("dentalintel", "Find the leaks", "Quote-only, but it shows which claims and unpaid balances are actually leaking. Ask for the per-location price in writing.");
        } else {
          add("dentalxchange", "Claims & eligibility", "$0.43 a claim, $25/mo attachments, $20/mo eligibility — the rates Practice-Web publishes for ClaimConnect.");
          if (od) {
            add("flex", "Eligibility inside Open Dental", "Only the $599 Ultimate tier injects eligibility back into Open Dental, so nobody retypes benefits.", [614, 614]);
            notes.push("Flex Ultimate already includes eligibility — skip ClaimConnect's $20/mo eligibility module and pay only its per-claim rate.");
          }
          else add("dentalintel", "Find the leaks", "Quote-only, but it shows which claims and balances are actually leaking. Ask for the per-location price in writing.");
          if (cloud) notes.push("Cloud PMs often include claims and eligibility in the subscription — price ClaimConnect only for what yours does not cover.");
        }
        swap.push("revenuewell");
        break;
      case "intake":
        if (od) {
          add("flex", "Forms + check-in", "$299 covers smart web forms and self check-in, written straight back into Open Dental.", [314, 314]);
          add("websched", "Booking", "One $75 module (new or existing patients) puts real slots on your website; both is $150.");
        } else {
          add("intakeq", "Digital intake", "$54.90 for branded forms, e-signature and a HIPAA BAA. Its $84.90 tier adds an appointment booking widget if you need booking too.");
          if (!hasPms) notes.push("Your new PM may include digital intake; check before paying for a separate forms tool.");
        }
        swap.push("jotform", "clara");
        break;
      case "growth":
        add("nicejob", "Reviews on autopilot", "$95/mo automates review requests after visits — the cheapest published reputation tool here that is not a quote.");
        add("dentalintel", "Find the unscheduled treatment", "Quote-only, but it surfaces unscheduled treatment and recall gaps already sitting in your PMS — the cheapest growth is work you have already sold.");

        swap.push("podium", "swell");
        break;
    }

    const finalPicks = picks.slice(0, 3);
    const nums = finalPicks.map(p => p.cost || byId[p.id].est).filter(e => Array.isArray(e));
    const quoteCount = finalPicks.length - nums.length;
    let total = null;
    if (nums.length) {
      total = [nums.reduce((a, e) => a + e[0], 0), nums.reduce((a, e) => a + e[1], 0)];
    }

    let usage = false;
    if (finalPicks.some(p => p.id === "tab32")) {
      usage = true;
      notes.push("tab32 bills per claim on top of the subscription: $0.25 a claim, $0.50 with attachments, $0.75 per AI eligibility check. A 300-claim month with 300 checks is roughly $300 extra.");
    }
    if (finalPicks.some(p => p.id === "dentalxchange")) {
      usage = true;
      notes.push("ClaimConnect bills per claim: $0.43 each. A 300-claim month is about $129, before attachments ($25/mo) and eligibility ($20/mo).");
    }
    if (finalPicks.some(p => p.id === "solutionreach")) {
      notes.push("Solutionreach's $199 is its entry package, and its page does not say which package includes recall — treat that figure as a floor and ask.");
    }
    if (finalPicks.some(p => p.id === "nexhealth") && cloud) {
      notes.push("NexHealth lists CareStack, Curve and Denticon among its supported systems, but not Oryx or tab32 — confirm yours on its integration list before buying.");
    }
    if (group) notes.push("At 11+ chairs ask every vendor for multi-location pricing; the figures shown are per-location list prices.");
    if (cloud) notes.push("Cloud PMs do not all integrate with the same tools, and some already include booking and forms. Check the system list on each card before you buy.");
    if (finalPicks.length === 1) notes.push("One tool is the honest answer here — adding a second for the same job would just be another bill.");
    if (quoteCount) notes.push(quoteCount + " of these is " + (quoteCount === 1 ? "a quote" : "quotes") + ", so the total is a floor, not a final bill.");
    notes.push("Totals exclude tax, text message usage and implementation fees.");

    const swapOut = swap.filter(id => !finalPicks.some(p => p.id === id)).slice(0, 2);
    return { picks: finalPicks, total, quoteCount, notes, swap: swapOut, usage };
  }

  function renderResult() {
    const box = $("#result");
    if (!box) return;
    const { chairs, pain, stack } = state;
    if (!chairs || !pain || !stack) {
      const missing = [];
      if (!chairs) missing.push("chair count");
      if (!pain) missing.push("what hurts");
      if (!stack) missing.push("what you run today");
      box.innerHTML = '<div class="result-empty">Pick ' + missing.join(", ") + " — the stack appears here, with the bill.</div>";
      return;
    }
    const r = recommend(chairs, pain, stack);
    const totalTxt = r.total
      ? (r.total[0] === r.total[1] ? money(r.total[0]) : money(r.total[0]) + "–" + money(r.total[1]))
      : null;

    const head = '<div class="result-head"><div><h3>Your stack · ' +
      CHAIRS.find(c => c.id === chairs).label + " · " + PAINS.find(p => p.id === pain).label + '</h3>' +
      '<p>Each pick is here for one job. Prices are the vendors\' own, read 16 Dec 2026.</p></div>' +
      '<div class="total"><span>' + (state.stack === "none" ? ((r.quoteCount || r.usage) ? "Est. floor" : "Est. monthly") : ((r.quoteCount || r.usage) ? "Added · floor" : "Added monthly")) + '</span>' +
      (totalTxt ? "<b>" + totalTxt + "</b><i>/mo" + (r.usage ? " + usage" : "") + (r.quoteCount ? " · quote" : "") + "</i>"
                : "<b>Quote</b><i>only</i>") +
      "</div></div>";

    const cards = r.picks.map(p => {
      const t = byId[p.id];
      return '<article class="pick">' +
        '<div class="pick-top"><span class="mono" data-cat="' + t.cat + '" aria-hidden="true">' + t.mono + "</span>" +
        '<div class="pick-name"><b>' + t.name + "</b><i>" + catLabel(t.cat) + "</i></div></div>" +
        '<span class="role">' + p.role + "</span>" +
        (t.priceKind === "quote" ? '<span class="need">Needs a call for price</span>' : "") +
        "<p>" + p.why + "</p>" +
        '<div class="pick-foot"><div class="pick-price">' + (p.cost ? money(p.cost[0]) + "/mo" : priceShort(t)) +
        "<small>" + (t.estNote || (t.priceKind === "published" ? "vendor list price" : t.priceKind === "usage" ? "usage-based" : t.priceKind === "quote" ? "no public price" : "no monthly fee")) + "</small></div>" +
        '<button class="more" type="button" data-detail="' + t.id + '">Details</button></div></article>';
    }).join("");

    const swapHtml = r.swap.length
      ? '<div class="swaps"><b>Instead, if you prefer</b><p>' +
        r.swap.map(s => '<a href="#" data-detail="' + s + '">' + byId[s].name + "</a> (" + priceShort(byId[s]) + ")").join(" · ") +
        " — same job, different contract length and price model.</p></div>"
      : "";

    box.innerHTML = head + '<div class="picks">' + cards + "</div>" + swapHtml +
      '<div class="result-notes">' + r.notes.map(n => "<span>" + n + "</span>").join("") + "</div>";
  }

  /* ───────────────────────── options ───────────────────────── */

  function renderOptions() {
    const mk = (list, key, wrapId) => {
      const el = $("#" + wrapId);
      if (!el) return;
      el.innerHTML = list.map(o =>
        '<button class="opt" type="button" role="radio" aria-checked="false" data-key="' + key + '" data-val="' + o.id + '">' +
        '<span class="tick" aria-hidden="true"></span><span class="opt-txt"><b>' + o.label + "</b><i>" + o.note + "</i></span></button>"
      ).join("");
    };
    mk(CHAIRS, "chairs", "opt-chairs");
    mk(PAINS, "pain", "opt-pain");
    mk(STACKS, "stack", "opt-stack");
  }

  function setOption(key, val) {
    state[key] = state[key] === val ? null : val;
    $$('.opt[data-key="' + key + '"]').forEach(b => b.setAttribute("aria-checked", String(b.dataset.val === state[key])));
    renderResult();
  }

  /* ───────────────────────── directory ───────────────────────── */

  function renderDirectory() {
    const grid = $("#grid");
    if (!grid) return;
    const q = state.q.trim().toLowerCase();
    let list = TOOLS.filter(t => {
      const catOk = state.filter === "all" || t.cat === state.filter;
      if (!catOk) return false;
      if (state.pubOnly && t.priceKind !== "published") return false;
      if (!q) return true;
      return (t.name + " " + t.blurb + " " + t.features.join(" ") + " " + catLabel(t.cat) + " " + t.tags.join(" ")).toLowerCase().includes(q);
    });

    if (state.sort === "price") {
      list = list.slice().sort((a, b) => {
        const av = a.est ? a.est[0] : 1e9, bv = b.est ? b.est[0] : 1e9;
        return av - bv;
      });
    } else if (state.sort === "name") {
      list = list.slice().sort((a, b) => a.name.localeCompare(b.name));
    }

    $("#count").textContent = list.length + " of " + TOOLS.length + " tools" + (state.filter === "all" ? "" : " · " + catLabel(state.filter)) + (state.pubOnly ? " · published prices only" : "");

    if (!list.length) {
      grid.innerHTML = '<div class="empty-note">No tool matches that. Try “claims”, “forms” or clear the filter.</div>';
      return;
    }

    grid.innerHTML = list.map(t =>
      '<article class="card" data-id="' + t.id + '">' +
        '<div class="card-top"><span class="mono" data-cat="' + t.cat + '" aria-hidden="true">' + t.mono + "</span>" +
        '<div class="card-name"><b>' + t.name + "</b><i>" + catLabel(t.cat) + "</i></div>" +
        kindBadge(t) + "</div>" +
        "<p>" + t.blurb + "</p>" +
        '<div class="card-price"><b>' + t.priceLabel + '</b><span>' + kindWord(t) + "</span></div>" +
        '<div class="card-actions"><button type="button" data-detail="' + t.id + '">Details</button>' +
        '<button type="button" data-compare="' + t.id + '" aria-pressed="false">Compare</button></div>' +
      "</article>"
    ).join("");
    syncCompareButtons();
  }

  /* ───────────────────────── price board ───────────────────────── */

  function renderBoard() {
    const body = $("#board-body");
    if (!body) return;
    const order = CATS.map(c => c.id);
    const list = TOOLS.slice().sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat) || a.name.localeCompare(b.name));
    body.innerHTML = list.map(t =>
      '<tr><td class="name"><b>' + t.name + "</b><i>" + catShort(t.cat) + "</i></td>" +
      "<td>" + kindBadge(t) + "</td>" +
      '<td class="price"><b>' + t.priceLabel + '</b><a class="psrc" href="' + t.src + '" target="_blank" rel="noopener">source ↗</a></td>' +
      '<td class="ctr">' + (typeof CONTRACT !== "undefined" && CONTRACT[t.id] ? CONTRACT[t.id] : "Ask the vendor") + '</td>' +
      '<td class="why">' + t.priceNote + '</td></tr>'
    ).join("");
  }

  /* ───────────────────────── modal ───────────────────────── */

  const modal = $("#tool-modal");

  function openTool(id) {
    const t = byId[id];
    if (!t) return;
    $("#m-body").innerHTML =
      '<div class="modal-top"><span class="mono" data-cat="' + t.cat + '" aria-hidden="true">' + t.mono + "</span>" +
      '<div class="modal-title"><h3 id="m-title">' + t.name + "</h3><i>" + catLabel(t.cat) + " · checked " + CHECKED + "</i></div>" +
      '<button class="modal-close" type="button" data-close aria-label="Close">✕</button></div>' +
      '<div class="modal-price"><b>' + t.priceLabel + "</b><span>" + (t.priceKind === "published" ? "PUBLISHED BY THE VENDOR" : t.priceKind === "usage" ? "PER-USE PRICING" : t.priceKind === "quote" ? "NO PUBLIC PRICE" : "NO MONTHLY FEE") + "</span></div>" +
      '<div class="modal-sec"><h4>What it does</h4><p>' + t.blurb + "</p></div>" +
      '<div class="modal-sec"><h4>Best for</h4><p>' + t.best + "</p></div>" +
      '<div class="modal-sec"><h4>Price, as read on ' + CHECKED + "</h4><p>" + t.priceNote + "</p></div>" +
      '<div class="modal-sec"><h4>What is included</h4><ul class="feat">' + t.features.map(f => "<li>" + f + "</li>").join("") + "</ul></div>" +
      '<div class="modal-sec"><h4>Watch out for</h4><p class="warn">' + t.caution + "</p></div>" +
      '<div class="modal-actions"><a class="btn" href="' + t.url + '" target="_blank" rel="noopener">Official site ↗</a>' +
      '<button class="btn ghost" type="button" data-compare="' + t.id + '">Add to compare</button></div>' +
      '<p class="src">Price source: <a href="' + t.src + '" target="_blank" rel="noopener">' + t.src.replace(/^https?:\/\//, "") + "</a>. Not an affiliate link — ChairStack is not paid by any vendor listed here.</p>";
    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", "");
    syncCompareButtons();
  }

  function closeModal() {
    if (typeof modal.close === "function") modal.close();
    else modal.removeAttribute("open");
  }

  const cmpModal = $("#cmp-modal");

  function openCompare() {
    if (!compare.length) return;
    const rows = [
      ["Price", t => t.priceLabel],
      ["Price model", t => t.priceKind === "published" ? "Published" : t.priceKind === "quote" ? "Quote" : t.priceKind === "usage" ? "Per use" : "No monthly fee"],
      ["Best for", t => t.best],
      ["Included", t => t.features.join(", ")],
      ["Watch out", t => t.caution]
    ];
    $("#cmp-body").innerHTML =
      '<div class="modal-top"><div class="modal-title"><h3 id="cmp-title">Compare ' + compare.length + " tools</h3><i>Terms as read from vendors on " + CHECKED + "</i></div>" +
      '<button class="modal-close" type="button" data-close aria-label="Close">✕</button></div>' +
      '<div class="tbl-wrap"><table style="min-width:' + (compare.length * 180 + 110) + 'px">' +
      "<thead><tr><th></th>" + compare.map(t => "<th>" + byId[t].name + "</th>").join("") + "</tr></thead><tbody>" +
      rows.map(([label, fn], i) => "<tr><td class=\"name\"><b>" + label + "</b></td>" +
        compare.map(t => "<td>" + (i === 0 ? "<b>" + fn(byId[t]) + "</b>" : fn(byId[t])) + "</td>").join("") + "</tr>").join("") +
      "</tbody></table></div>" +
      '<div class="modal-actions"><button class="btn ghost" type="button" data-clear-compare>Clear all</button></div>';
    if (typeof cmpModal.showModal === "function") cmpModal.showModal();
    else cmpModal.setAttribute("open", "");
  }

  /* ───────────────────────── compare tray ───────────────────────── */

  function syncCompareButtons() {
    $$("[data-compare]").forEach(b => {
      const on = compare.includes(b.dataset.compare);
      if (b.closest(".card")) b.setAttribute("aria-pressed", String(on));
      if (b.closest("dialog")) b.textContent = on ? "In compare" : "Add to compare";
    });
    const tray = $("#tray");
    if (!tray) return;
    tray.classList.toggle("show", compare.length > 0);
    $("#tray-txt").innerHTML = compare.length === 1
      ? "<b>1</b> tool selected"
      : "<b>" + compare.length + "</b> tools selected";
  }

  function toggleCompare(id) {
    const i = compare.indexOf(id);
    if (i >= 0) compare.splice(i, 1);
    else if (compare.length >= 3) { compare.shift(); compare.push(id); }
    else compare.push(id);
    syncCompareButtons();
  }

  /* ───────────────────────── events ───────────────────────── */

  document.addEventListener("click", e => {
    const opt = e.target.closest(".opt");
    if (opt) { setOption(opt.dataset.key, opt.dataset.val); return; }

    const det = e.target.closest("[data-detail]");
    if (det) { e.preventDefault(); openTool(det.dataset.detail); return; }

    const cmp = e.target.closest("[data-compare]");
    if (cmp) { e.preventDefault(); toggleCompare(cmp.dataset.compare); return; }

    if (e.target.closest("[data-close]")) { closeModal(); if (cmpModal.open) cmpModal.close(); return; }
    if (e.target.closest("[data-clear-compare]")) { compare.length = 0; syncCompareButtons(); cmpModal.close(); return; }
    if (e.target.id === "cmp-open" || e.target.id === "tray-cmp") { e.preventDefault(); openCompare(); return; }
    if (e.target.id === "tray-clear") { compare.length = 0; syncCompareButtons(); return; }
    if (e.target.id === "copy-stack") {
      const { chairs, pain, stack } = state;
      if (!chairs || !pain || !stack) return;
      const r = recommend(chairs, pain, stack);
      const lines = r.picks.map(p => "- " + byId[p.id].name + " (" + p.role + "): " + priceShort(byId[p.id]));
      const txt = "ChairStack stack — " + CHAIRS.find(c => c.id === chairs).label + ", " + PAINS.find(p => p.id === pain).label + ", " + STACKS.find(s => s.id === stack).label + "\n" + lines.join("\n") + (r.total ? "\nEst. " + money(r.total[0]) + (r.total[0] !== r.total[1] ? "–" + money(r.total[1]) : "") + "/mo" : "") +
        "\n\nAsk each vendor for, in writing: the full monthly price, implementation and setup fees, contract length and auto-renewal notice, and any per-claim, per-text or per-minute charges.";
      const btn = e.target;
      const done = () => { const o = btn.textContent; btn.textContent = "Copied"; setTimeout(() => { btn.textContent = o; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done);
      else done();
      return;
    }
    if (e.target.id === "example") {
      e.preventDefault();
      state.chairs = null; state.pain = null; state.stack = null;
      setOption("chairs", "3-5"); setOption("pain", "phone"); setOption("stack", "opendental");
      $("#picker").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (e.target.closest("[data-reset]")) {
      state.chairs = null; state.pain = null; state.stack = null;
      $$(".opt").forEach(b => b.setAttribute("aria-checked", "false"));
      renderResult();
      return;
    }
  });

  document.addEventListener("input", e => {
    if (e.target.id === "q") { state.q = e.target.value; renderDirectory(); }
  });

  document.addEventListener("change", e => {
    if (e.target.id === "sort") { state.sort = e.target.value; renderDirectory(); }
  });

  const pubChip = document.getElementById("pubonly");
  if (pubChip) pubChip.addEventListener("click", () => {
    state.pubOnly = !state.pubOnly;
    pubChip.setAttribute("aria-pressed", String(state.pubOnly));
    renderDirectory();
  });

  $$(".chip[data-cat]").forEach(chip => {
    chip.addEventListener("click", () => {
      state.filter = chip.dataset.cat;
      $$(".chip[data-cat]").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.cat === state.filter)));
      renderDirectory();
    });
  });

  // close dialog on backdrop click
  [modal, cmpModal].forEach(d => {
    if (!d) return;
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
  });

  /* ───────────────────────── boot ───────────────────────── */
  renderOptions();
  renderResult();
  renderDirectory();
  renderBoard();
  syncCompareButtons();

  // count facts
  const pub = TOOLS.filter(t => t.priceKind === "published").length;
  const withPrice = TOOLS.filter(t => Array.isArray(t.est)).length;
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt("fact-tools", TOOLS.length);
  setTxt("fact-prices", pub);
  setTxt("fact-est", withPrice);
  setTxt("fact-checked", CHECKED);
})();
