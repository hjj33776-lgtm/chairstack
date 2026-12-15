#!/usr/bin/env python3
"""ChairStack — independent verification.

Runs the real page in Chromium and checks data integrity, the picker across
scenarios, filters/search, cards, modals, compare tray, the price board,
privacy/affiliate rules, console + network health, and layout at
360/390/412/1440 px (no horizontal overflow, no element past the viewport,
balanced blocks).

Usage: python3 work/venture/directory_p3/chairstack_check.py
"""
import functools
import http.server
import json
import os
import pathlib
import re
import socketserver
import sys
import threading

os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw-browsers")
os.environ.setdefault("LD_LIBRARY_PATH",
                      "/workspace/.libs/root/usr/lib/x86_64-linux-gnu:/workspace/.libs/root/lib/x86_64-linux-gnu")
os.environ.setdefault("TMPDIR", "/workspace/tmp/pw")
from playwright.sync_api import sync_playwright  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent
SHOTS = ROOT / "screenshots"
SHOTS.mkdir(exist_ok=True)
WIDTHS = [360, 390, 412, 1440]
PORT = 8811

PASS, FAIL = [], []


def ok(name, detail=""):
    PASS.append((name, detail))


def bad(name, detail=""):
    FAIL.append((name, detail))


def check(cond, name, detail=""):
    (ok if cond else bad)(name, detail)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    handler = functools.partial(Quiet, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


OVERFLOW_JS = """
() => {
  const vw = window.innerWidth;
  const out = {sw: document.documentElement.scrollWidth, vw, overflow: [], scrollers: [], off: []};
  const scrollable = el => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (ox === 'auto' || ox === 'scroll' || ox === 'hidden') return p;
    }
    return null;
  };
  const path = el => {
    const bits = [];
    for (let e = el; e && bits.length < 3; e = e.parentElement) {
      let s = e.tagName.toLowerCase();
      if (e.id) s += '#' + e.id;
      else if (e.className && typeof e.className === 'string')
        s += '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.');
      bits.unshift(s);
    }
    return bits.join('>');
  };
  document.querySelectorAll('body *').forEach(el => {
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.right < 0) return;
    if (r.right > vw + 1 || r.left < -1) {
      const sc = scrollable(el);
      (sc ? out.scrollers : out.overflow).push({sel: path(el), left: Math.round(r.left), right: Math.round(r.right)});
    }
  });
  document.querySelectorAll('body *').forEach(el => {
    const cs = getComputedStyle(el);
    if (!/auto|scroll/.test(cs.overflowX)) return;
    if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0)
      out.off.push({sel: path(el), scrollW: el.scrollWidth, clientW: el.clientWidth});
  });
  out.balance = [];
  if (vw <= 600) document.querySelectorAll('.mock, .picker, .board, .grid .card').forEach(el => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.position === 'fixed') return;
    const r = el.getBoundingClientRect();
    if (r.width < 40 || r.width > vw - 4 || r.height === 0) return;
    if (scrollable(el)) return;
    const l = Math.max(0, Math.round(r.left)), rr = Math.max(0, Math.round(vw - r.right));
    if (Math.abs(l - rr) > 24) out.balance.push({sel: path(el), left: l, right: rr});
  });
  return out;
}
"""


def main():
    httpd = serve()
    url = "http://127.0.0.1:%d/" % PORT
    with sync_playwright() as p:
        browser = p.chromium.launch()

        # ── A. load, console, network ───────────────────────────────
        page = browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
        errors, failed, external = [], [], []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
        page.on("requestfailed", lambda r: failed.append(r.url))
        page.on("request", lambda r: external.append(r.url) if not r.url.startswith(url) else None)
        page.goto(url, wait_until="networkidle")
        page.wait_for_timeout(400)

        check(not errors, "console errors = 0", str(errors[:3]))
        check(not failed, "failed requests = 0", str(failed[:3]))
        nonfont = [u for u in external if "fonts.googleapis.com" not in u and "fonts.gstatic.com" not in u]
        check(not nonfont, "external requests: only the font CDN", str(nonfont[:3]))
        check(page.locator("h1").count() == 1, "exactly one h1")
        check(page.locator("a.skip").count() == 1, "skip link present")
        check(page.locator("link[rel=icon]").count() >= 1, "favicon linked")

        # data from the page itself
        data = page.evaluate("""() => ({
          tools: TOOLS.map(t => ({id:t.id,name:t.name,cat:t.cat,url:t.url,src:t.src,priceLabel:t.priceLabel,
                  priceNote:t.priceNote,priceKind:t.priceKind,est:t.est,features:t.features,checked:CHECKED})),
          cats: CATS.map(c => c.id),
          chairs: CHAIRS.map(c => c.id), pains: PAINS.map(c => c.id), stacks: STACKS.map(s => s.id)
        })""")
        tools = data["tools"]
        check(len(tools) >= 24, "tool count >= 24", "%d tools" % len(tools))
        check(len({t["id"] for t in tools}) == len(tools), "tool ids unique")
        check(all(len(t["name"]) > 1 and len(t["priceNote"]) > 30 for t in tools), "every tool has a name and a price note")
        check(all(t["url"].startswith("https://") and t["src"].startswith("https://") for t in tools), "every tool has https url + source")
        check(all(len(t["features"]) >= 3 for t in tools), "every tool lists >= 3 features")
        check(all(t["cat"] in data["cats"] for t in tools), "every category is known")
        check({t["cat"] for t in tools} == set(data["cats"]), "all 7 categories have tools")
        pub = [t for t in tools if t["priceKind"] == "published"]
        check(len(pub) >= 10, "at least 10 published prices", "%d" % len(pub))
        check(all(t["est"] is not None for t in pub if not t["priceLabel"].startswith("£")),
              "published USD tools have a numeric estimate")
        check(all(t["priceKind"] in ("published", "quote", "usage") for t in tools), "price kinds valid")
        check(all(re.search(r"\d", t["priceLabel"]) for t in tools if t["priceKind"] == "published"),
              "published labels carry a number")

        # no invented $ figures in quote labels except where a third-party figure is named
        for t in tools:
            if t["priceKind"] == "quote":
                check("quote" in t["priceLabel"].lower() or "~" in t["priceLabel"],
                      "quote tool labelled as quote: " + t["name"], t["priceLabel"])
                break

        # ── B. picker scenarios ─────────────────────────────────────
        def pick(key, val):
            page.click('.opt[data-key="%s"][data-val="%s"]' % (key, val))
            page.wait_for_timeout(60)

        def read_result():
            return page.evaluate("""() => {
              const box = document.getElementById('result');
              return {
                empty: !!box.querySelector('.result-empty'),
                names: Array.from(box.querySelectorAll('.pick-name b')).map(e => e.textContent.trim()),
                roles: Array.from(box.querySelectorAll('.role')).map(e => e.textContent.trim()),
                prices: Array.from(box.querySelectorAll('.pick-price')).map(e => e.textContent.trim()),
                total: (box.querySelector('.total b') || {}).textContent || '',
                totalSuffix: (box.querySelector('.total i') || {}).textContent || '',
                notes: Array.from(box.querySelectorAll('.result-notes span')).map(e => e.textContent),
                cats: Array.from(box.querySelectorAll('.mono')).map(e => e.dataset.cat)
              };
            }""")

        check(page.locator('.opt[data-key="chairs"]').first.get_attribute("role") == "radio", "picker options expose radio semantics")
        check(page.locator('#opt-chairs').get_attribute("role") == "radiogroup", "picker groups are radiogroups")
        r0 = read_result()
        check(r0["empty"], "picker starts with an instruction, not a fake result")

        scenarios = [
            ("3-5", "phone", "legacy"), ("1-2", "cost", "opendental"), ("6-10", "claims", "cloud"),
            ("11+", "growth", "none"), ("3-5", "intake", "none"), ("3-5", "noshow", "opendental"),
            ("1-2", "noshow", "legacy"), ("6-10", "phone", "cloud"), ("11+", "claims", "legacy"),
            ("3-5", "growth", "legacy"), ("1-2", "intake", "legacy"), ("6-10", "noshow", "none"),
            ("11+", "phone", "opendental"), ("1-2", "phone", "none"), ("6-10", "intake", "cloud"),
            ("3-5", "claims", "none"), ("1-2", "growth", "cloud"), ("11+", "noshow", "cloud"),
        ]
        price_by_name = {t["name"]: t for t in tools}
        for chairs, pain, stack in scenarios:
            page.goto(url, wait_until="domcontentloaded")
            page.wait_for_timeout(120)
            for k, v in (("chairs", chairs), ("pain", pain), ("stack", stack)):
                pick(k, v)
            r = read_result()
            tag = "%s/%s/%s" % (chairs, pain, stack)
            check(1 <= len(r["names"]) <= 3, "picks 1-3: " + tag, str(r["names"]))
            if len(r["names"]) == 1:
                check(any("One tool is the honest answer" in n for n in r["notes"]), "single-pick results explain themselves: " + tag)
            check(len(set(r["names"])) == len(r["names"]), "no duplicate picks: " + tag)
            check(all(n in price_by_name for n in r["names"]), "picks exist in data: " + tag)
            check(bool(r["total"].strip()), "total rendered: " + tag, r["total"] + r["totalSuffix"])
            quotes = [n for n, pr in zip(r["names"], r["prices"]) if "Quote" in pr]
            chips = page.evaluate("""() => document.querySelectorAll('#result .need').length""")
            check(chips == len(quotes), "quote picks carry a needs-a-call chip: " + tag, "%d chips / %d quotes" % (chips, len(quotes)))
            # the displayed total must equal the sum of the displayed pick prices
            lows, highs, quote = [], [], 0
            for pr in r["prices"]:
                first = pr.split("/")[0]
                found = re.findall(r"[\d,]+(?:\.\d+)?", first)
                if "Quote" in pr or not found:
                    quote += 1
                    continue
                vals = [float(x.replace(",", "")) for x in found]
                lows.append(vals[0]); highs.append(vals[-1])
            if lows:
                lo, hi = sum(lows), sum(highs)
                shown = [float(x.replace(",", "")) for x in re.findall(r"[\d,]+(?:\.\d+)?", r["total"])]
                ok_total = shown and abs(shown[0] - lo) < 0.01 and abs(shown[-1] - hi) < 0.01
                check(ok_total, "total = sum of pick prices: " + tag, "%s vs %.2f-%.2f" % (r["total"], lo, hi))
            if quote:
                check("quote" in (r["totalSuffix"] or "").lower() or r["total"].strip() == "Quote", "quote picks are flagged in the total: " + tag, r["total"] + " " + (r["totalSuffix"] or ""))
            if stack != "opendental":
                od_only = [n for n in r["names"] if n in ("Flex", "Open Dental Web Sched")]
                check(not od_only, "no Open Dental-only tool off Open Dental: " + tag, str(od_only))
            if stack != "none" and pain != "cost":
                pms = [n for n, c in zip(r["names"], r["cats"]) if c == "pms"]
                check(not pms, "no second PM system when one is in place: " + tag, str(pms))


        # state reset needs the app state too: reload between scenario blocks
        page.reload(wait_until="networkidle")
        for k, v in (("chairs", "3-5"), ("pain", "phone"), ("stack", "legacy")):
            pick(k, v)
        page.wait_for_timeout(120)
        page.locator("#picker").scroll_into_view_if_needed()
        page.screenshot(path=str(SHOTS / "picker-result.png"))
        r = read_result()
        sel_bg = page.evaluate("""() => getComputedStyle(document.querySelector('.opt[data-key="chairs"][data-val="3-5"]')).backgroundColor""")
        check(sel_bg not in ("rgba(0, 0, 0, 0)", "transparent", "rgb(251, 253, 252)"), "selected option is visibly marked", sel_bg)
        check(page.get_attribute('.opt[data-key="chairs"][data-val="3-5"]', "aria-checked") == "true",
              "selected option is pressed (aria)")
        check(len(r["names"]) >= 2, "example stack renders after 3 clicks")

        # clicking the same option again clears it
        page.click('.opt[data-key="stack"][data-val="legacy"]')
        page.wait_for_timeout(80)
        check(read_result()["empty"], "unselecting an answer returns to the instruction")

        # ── C. directory, search, filter ────────────────────────────
        page.reload(wait_until="networkidle")
        cards = page.locator("#grid .card")
        check(cards.count() == len(tools), "all tools render as cards", "%d vs %d" % (cards.count(), len(tools)))
        for cat, label in (("pms", "Practice management"), ("voice", "Phones & AI reception"), ("money", "Payments & financing")):
            page.click('.chip[data-cat="%s"]' % cat)
            page.wait_for_timeout(80)
            n = page.locator("#grid .card").count()
            shown = page.evaluate("""() => Array.from(document.querySelectorAll('#grid .card')).map(c => c.dataset.id)""")
            expected = {t["id"] for t in tools if t["cat"] == cat}
            check(set(shown) == expected, "filter shows only " + label, "%d cards" % n)
        page.click('.chip[data-cat="all"]')
        page.fill("#q", "recall")
        page.wait_for_timeout(120)
        hits = page.locator("#grid .card").count()
        check(1 <= hits < len(tools), "search narrows the list", "%d hits" % hits)
        page.fill("#q", "zzzznotathing")
        page.wait_for_timeout(80)
        check(page.locator("#grid .empty-note").count() == 1, "empty search shows a helpful note")
        page.fill("#q", "")
        page.wait_for_timeout(80)
        page.select_option("#sort", "price")
        page.wait_for_timeout(100)
        first = page.evaluate("""() => document.querySelector('#grid .card .card-name b').textContent.trim()""")
        check(first in price_by_name and price_by_name[first]["est"] is not None,
              "price sort puts a published-price tool first", first)
        page.select_option("#sort", "default")
        page.click("#pubonly")
        page.wait_for_timeout(120)
        kinds = page.evaluate("""() => Array.from(document.querySelectorAll('#grid .card')).map(c => c.querySelector('.badge').textContent.trim())""")
        check(all("Published" in k for k in kinds) and len(kinds) >= 10, "published-price-only filter works", "%d cards" % len(kinds))
        page.click("#pubonly")
        page.wait_for_timeout(80)
        check(page.locator("#grid .card").count() == len(tools), "clearing the price filter restores all tools")
        check(page.locator("#board-body a.psrc").count() == len(tools), "every price board row links its source")

        # ── D. card modal ───────────────────────────────────────────
        page.click('#grid .card[data-id="flex"] button[data-detail]')
        page.wait_for_timeout(150)
        check(page.locator("#tool-modal[open]").count() == 1, "details modal opens")
        body = page.locator("#m-body").inner_text()
        check("Open Dental only" in body, "modal carries the compatibility caveat")
        check(page.locator('#m-body a[href="https://flex.dental/"]').count() == 1, "modal links the official site")
        check(page.locator('#m-body a[target="_blank"]').first.get_attribute("rel") == "noopener", "noopener on outbound link")
        check(page.locator('#m-body a[target="_blank"][rel="noopener"]').count() >= 2, "outbound links use rel=noopener")
        check("2026-12-16" in body, "modal shows the checked date")
        page.screenshot(path=str(SHOTS / "modal.png"))
        page.click("#m-body [data-close]")
        page.wait_for_timeout(120)
        check(page.locator("#tool-modal[open]").count() == 0, "modal closes")

        # ── E. compare ──────────────────────────────────────────────
        for tid in ("opendental", "flex", "weave"):
            page.click('#grid .card[data-id="%s"] button[data-compare]' % tid)
        page.wait_for_timeout(100)
        check(page.locator("#tray.show").count() == 1, "compare tray appears with a selection")
        page.screenshot(path=str(SHOTS / "compare-tray.png"))
        page.click("#tray-cmp")
        page.wait_for_timeout(150)
        check(page.locator("#cmp-modal[open]").count() == 1, "compare modal opens")
        cmp_txt = page.locator("#cmp-body").inner_text().lower()
        check(all(n.lower() in cmp_txt for n in ("Open Dental", "Flex", "Weave")), "compare shows all selected tools")
        page.screenshot(path=str(SHOTS / "compare-modal.png"))
        page.click("#cmp-body [data-close]")
        page.click("#tray-clear")
        page.wait_for_timeout(100)
        check(page.locator("#tray.show").count() == 0, "tray hides after clear")

        # ── F. price board ──────────────────────────────────────────
        rows = page.locator("#board-body tr")
        check(rows.count() == len(tools), "price board lists every tool", "%d rows" % rows.count())
        board_txt = page.locator("#board-body").inner_text()
        check("Quote" in board_txt and "$199" in board_txt, "board mixes quotes and published figures")
        check(page.locator(".tboard-note").inner_text().find("Quote only") >= 0, "board explains what quote-only means")
        check(page.locator(".board thead th").count() == 5, "board has five columns", str(page.locator(".board thead th").count()))
        ctr = page.evaluate("""() => Array.from(document.querySelectorAll('#board-body tr')).map(r => r.children[3].textContent.trim())""")
        check(all(len(c) > 2 for c in ctr), "every row states a contract position", str(ctr[:3]))
        check(any("Ask the vendor" in c for c in ctr), "unknown contract terms say so instead of guessing")

        # ── G. policy / sponsor / footer ────────────────────────────
        body_txt = page.locator("body").inner_text()
        check("No affiliate links" in body_txt, "affiliate disclosure present")
        check("Sponsored" in body_txt, "sponsored label present")
        check("no sponsor has paid" in body_txt, "sponsor slot states nobody has paid")
        check("Not affiliated with" in body_txt, "non-affiliation statement present")
        check("About ChairStack" in body_txt and "Seoul" in body_txt, "about block names the operator")
        check(page.locator("#price-mail").count() == 1, "price-error path exists outside the sponsor box")
        fam = page.locator(".pf-family .pf-tool")
        check(fam.count() >= 10, "family bar lists the Pickteller tools", "%d" % fam.count())
        hrefs = page.evaluate("""() => Array.from(document.querySelectorAll('.pf-family .pf-tool')).map(a => a.getAttribute('href'))""")
        check(any("pickteller.com" in (h or "") for h in hrefs), "family bar points at pickteller.com tools")
        check(page.locator('.pf-family .pf-tool.is-here').count() == 1, "family bar marks this site")

        html = (ROOT / "index.html").read_text(encoding="utf-8")
        check("hjj33776@gmail.com" not in html, "no plain email address in the source")
        check("utm_aff" not in html and "aff_id" not in html and "?ref=" not in html, "no affiliate parameters")
        js = (ROOT / "assets" / "app.js").read_text(encoding="utf-8")
        for banned in ("localStorage", "sessionStorage", "document.cookie", "fetch(", "XMLHttpRequest"):
            check(banned not in js, "no " + banned + " in app.js")
        check(not re.search(r"<script[^>]+src=\"http", html), "no third-party scripts")

        # ── H. layout at four widths ────────────────────────────────
        for w in WIDTHS:
            pg = browser.new_page(viewport={"width": w, "height": 880}, device_scale_factor=2)
            errs = []
            pg.on("console", lambda m, e=errs: e.append(m.text) if m.type == "error" else None)
            pg.goto(url, wait_until="networkidle")
            pg.wait_for_timeout(250)
            m = pg.evaluate(OVERFLOW_JS)
            check(m["sw"] <= m["vw"] + 1, "no horizontal scroll at %dpx" % w, "%d > %d" % (m["sw"], m["vw"]))
            check(not m["overflow"], "no element past the viewport at %dpx" % w, str(m["overflow"][:3]))
            check(not m["balance"], "mobile blocks centred at %dpx" % w, str(m["balance"][:3]))
            check(not errs, "no console errors at %dpx" % w, str(errs[:2]))
            if w == 360:
                pg.screenshot(path=str(SHOTS / "mobile-360-full.png"), full_page=True)
            if w == 390:
                pg.screenshot(path=str(SHOTS / "mobile-390-full.png"), full_page=True)
            if w == 1440:
                pg.evaluate("() => document.querySelector('#picker').scrollIntoView()")
                pg.wait_for_timeout(150)
                pg.screenshot(path=str(SHOTS / "desktop-picker.png"))
            pg.close()

        browser.close()
    httpd.shutdown()

    print("\n== ChairStack check ==")
    print("PASS %d" % len(PASS))
    for n, d in PASS:
        print("  ✓ %s%s" % (n, (" — " + str(d)) if d else ""))
    if FAIL:
        print("\nFAIL %d" % len(FAIL))
        for n, d in FAIL:
            print("  ✗ %s%s" % (n, (" — " + str(d)) if d else ""))
        return 1
    print("\nALL PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main())
