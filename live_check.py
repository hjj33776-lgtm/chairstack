#!/usr/bin/env python3
"""ChairStack — live audit against the deployed GitHub Pages URL.

Checks HTTP status of the page and every asset, console errors, failed requests,
external requests, layout at 360/390/412/1440 px, and that the picker works on
the live copy. Saves live screenshots.

Usage: python3 work/venture/directory_p3/live_check.py [url]
"""
import os
import pathlib
import sys

os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", "/workspace/.pw-browsers")
os.environ.setdefault("LD_LIBRARY_PATH",
                      "/workspace/.libs/root/usr/lib/x86_64-linux-gnu:/workspace/.libs/root/lib/x86_64-linux-gnu")
os.environ.setdefault("TMPDIR", "/workspace/tmp/pw")
from playwright.sync_api import sync_playwright  # noqa: E402

URL = sys.argv[1] if len(sys.argv) > 1 else "https://chairstack.pickteller.com/"
SHOTS = pathlib.Path(__file__).resolve().parent / "screenshots"
SHOTS.mkdir(exist_ok=True)
WIDTHS = [360, 390, 412, 1440]
fails = []


def goto_retry(pg, url, tries=3):
    """새 인증서 발급 직후 GitHub 엣지가 간헐적으로 TLS 오류를 돌려줄 때 재시도."""
    last = None
    for _ in range(tries):
        try:
            return pg.goto(url, wait_until="networkidle")
        except Exception as e:  # noqa: BLE001
            last = e
            if "ERR_SSL_PROTOCOL_ERROR" not in str(e) and "ERR_CONNECTION" not in str(e):
                raise
            pg.wait_for_timeout(1500)
    raise last


def check(cond, name, detail=""):
    print(("  OK   " if cond else "  FAIL ") + name + ((" — " + str(detail)) if detail else ""))
    if not cond:
        fails.append(name)


OVERFLOW = """
() => {
  const vw = innerWidth, out = {sw: document.documentElement.scrollWidth, vw, bad: []};
  const sc = el => { for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (/auto|scroll|hidden/.test(o)) return p; } return null; };
  document.querySelectorAll('body *').forEach(el => {
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.right < 0) return;
    if ((r.right > vw + 1 || r.left < -1) && !sc(el)) out.bad.push(el.tagName + '.' + (el.className || ''));
  });
  return out;
}
"""

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
    errors, failed, external = [], [], []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("requestfailed", lambda r: failed.append(r.url))
    page.on("request", lambda r: external.append(r.url) if not r.url.startswith(URL.rstrip("/")) and "hjj33776-lgtm.github.io/chairstack" not in r.url and "chairstack.pickteller.com" not in r.url else None)

    resp = goto_retry(page, URL)
    page.wait_for_timeout(500)
    check(resp and resp.status == 200, "live page HTTP 200", resp.status if resp else "no response")
    check(not errors, "no console errors", errors[:3])
    check(not failed, "no failed requests", failed[:3])
    nonfont = [u for u in external if "fonts.googleapis.com" not in u and "fonts.gstatic.com" not in u]
    check(not nonfont, "no external requests except fonts", nonfont[:3])

    title = page.title()
    check("ChairStack" in title, "title carries the brand", title[:70])
    check(page.locator("#grid .card").count() >= 24, "cards render live", page.locator("#grid .card").count())
    check(page.locator("#board-body tr").count() == page.locator("#grid .card").count(), "board rows match cards")

    # picker on the live copy
    for k, v in (("chairs", "3-5"), ("pain", "phone"), ("stack", "opendental")):
        page.click('.opt[data-key="%s"][data-val="%s"]' % (k, v))
    page.wait_for_timeout(250)
    names = page.evaluate("() => Array.from(document.querySelectorAll('.pick-name b')).map(e=>e.textContent)")
    total = page.evaluate("() => (document.querySelector('.total b')||{}).textContent || ''")
    check(2 <= len(names) <= 3, "live picker returns 2-3 picks", names)
    check(total.startswith("$"), "live picker shows a monthly total", total)

    # modal on the live copy
    page.click('#grid .card[data-id="opendental"] button[data-detail]')
    page.wait_for_timeout(200)
    check(page.locator("#tool-modal[open]").count() == 1, "live detail modal opens")
    page.keyboard.press("Escape")
    page.wait_for_timeout(150)
    page.screenshot(path=str(SHOTS / "live-desktop.png"))
    page.evaluate("() => window.scrollTo(0,0)")
    page.screenshot(path=str(SHOTS / "live-hero.png"))

    for w in WIDTHS:
        pg = browser.new_page(viewport={"width": w, "height": 880}, device_scale_factor=2)
        goto_retry(pg, URL)
        pg.wait_for_timeout(300)
        m = pg.evaluate(OVERFLOW)
        check(m["sw"] <= m["vw"] + 1 and not m["bad"], "no overflow at %dpx" % w,
              "%s %s" % (m["sw"], m["bad"][:2]))
        if w in (360, 390):
            pg.screenshot(path=str(SHOTS / ("live-%d.png" % w)), full_page=True)
        pg.close()

    browser.close()

print("\nLIVE: %s" % ("ALL PASS" if not fails else "FAIL %d" % len(fails)))
sys.exit(0 if not fails else 1)
