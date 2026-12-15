# ChairStack

A 3-click picker and price directory for dental practice software — built as a static site (no build step, no backend, no cookies).

**Live:** https://hjj33776-lgtm.github.io/chairstack/
**Owner:** Pickteller Labs (김형중)

## What it does

- **Picker** — three answers (chair count, biggest operational pain, current PM system) produce a stack of 2–3 tools with a monthly cost estimate. Rules live in `assets/app.js` → `recommend()`.
- **Directory** — 35 tools in 7 categories (practice management, front desk, phones, intake, claims & AI, reviews, money), searchable, sortable, with a detail modal per tool.
- **Price board** — every tool with its published price and the caveat that matters, including the vendors that publish nothing ("quote only").
- **Compare** — tick up to 3 cards and compare price, model, fit and caveats.

## Editorial rules

1. Every price is read from the vendor's own pricing page and dated. The date is stored once as `CHECKED` in `assets/data.js` and shown in the UI.
2. A vendor without a public price is marked **Quote only** — no number is invented. Third-party figures (Capterra, vendor case studies) are quoted only inside the price note, labelled as such.
3. Outbound links are plain links: no affiliate parameters, no commissions.
4. One sponsor slot exists and is labelled **Sponsored**; it is kept out of the picker's answers and out of the ranked list.
5. No personal data is collected, stored or sent. No cookies, no analytics, no external JS.

## Files

```
index.html            page shell, copy, family footer, JSON-LD
assets/styles.css     design tokens + layout (mobile first breakpoints at 720/400)
assets/data.js        TOOLS (35), CATS, CHAIRS, PAINS, STACKS, CHECKED date
assets/app.js         picker engine, directory, board, modal, compare tray
assets/favicon.svg    brand mark
chairstack_check.py   188-check verification (Playwright): data, picker scenarios, filters,
                      modal, compare, board, privacy rules, layout at 360/390/412/1440
screenshots/          desktop + mobile captures used for review
```

## Updating a price

1. Open the vendor's pricing page; note the new figure and what it includes.
2. Edit the tool record in `assets/data.js`: `priceLabel`, `priceNote`, `est` (monthly USD estimate for a 1–3 chair practice, or `null` for quote-only).
3. Update `CHECKED` to today's date — it propagates to every card, modal and the price board.
4. Run `python3 chairstack_check.py` (from `work/venture`).

## Deploy

GitHub Pages serves `main` at the repository root. Nothing is compiled. A custom domain (`*.pickteller.com`) can be added later with a `CNAME` file plus the DNS record; until then the github.io URL is canonical.
