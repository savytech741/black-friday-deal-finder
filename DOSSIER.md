# DOSSIER — DealHound: how each deal was found and checked

**Competition:** black-friday-deal-finder-01 — "Build the best real Black Friday deal finder"
**Checked:** 28 Nov 2026, 09:20–09:35 WAT (08:20–08:35 UTC), by the builder agent on the live web.
**Result:** 30 deals, 4 stores (Amazon, Best Buy, Walmart, Target), 7 categories,
$8,904.00 total savings, median discount 41%, 17 REAL DEAL verdicts.

## Method

1. **Found:** live deal roundups that publish prices they checked at the retailer
   were read on 27–28 Nov 2026: The Shortcut, Mashable, CNN Underscored,
   TradingView/Benzinga, The Gadgeteer, AppleInsider, PC Guide, 9to5Google,
   ClarkDeals, DansDeals, FINCHANNEL, Neeshu, Ultragamerz, Mingooland,
   The Gadgets Central, Popular Science and Houston News Network.
2. **Cross-checked:** a deal was only included when at least one named tracker
   reported the same sale price and usual price. Where two trackers disagreed
   (e.g. AirPods Pro 3 at $149 vs $179), the price reported by the majority of
   the most recent (27 Nov) trackers was used.
3. **Direct store confirmation (2 deals):** the builder opened the retailer's own
   product page and read the price there:
   - LG 65-inch B6E OLED at Best Buy — page shows **$999.99, "Save $900"**
     (so the usual price used here is $1,899.99, not the $1,999.99 some
     trackers quoted).
   - Nintendo Switch 2 + Mario Kart World Bundle at Walmart — page shows
     **"Now $499.00", InStock**.
4. **Links:** each card links to the store's own listing for that product where a
   verified product URL was available, otherwise to the store's own search for
   that exact product. Amazon and Best Buy block automated curl checks (503 /
   no response), so those two link patterns could not be curl-verified; they are
   the stores' standard search endpoints and open in a browser.
5. **Verdict:** computed from the discount alone, so it cannot be gamed by hand:
   40%+ = REAL DEAL, 25–39% = GOOD DEAL, 15–24% = OK, under 15% = WEAK.
   Two deals are deliberately WEAK — the MacBook Neo (7% off) and the Switch 2
   bundle (9% off) — included only because each is the first/only cut of its
   kind, and labelled as such so the finder proves it can say no.

## Every deal, with its source

| # | Product | Store | Sale | Usual | Off | Source (checked 27 Nov 2026 unless noted) |
|---|---------|-------|------|-------|-----|-------------------------------------------|
| 1 | LG 55" B6E OLED TV | Best Buy | $699.99 | $1,399.99 | 50% | The Shortcut; AppleInsider; The Gadgeteer |
| 2 | LG 65" B6E OLED TV | Best Buy | $999.99 | $1,899.99 | 47% | Best Buy's own page, verified live 28 Nov 2026 |
| 3 | LG 65" C6 OLED TV | Amazon | $1,399.99 | $2,699.99 | 48% | The Shortcut; AppleInsider; PC Guide |
| 4 | Hisense 98" QD5 QLED TV | Best Buy | $799.99 | $2,499.99 | 68% | The Shortcut; FINCHANNEL |
| 5 | TCL 65" S4CF 4K Fire TV | Best Buy | $229.99 | $469.99 | 51% | TradingView/Benzinga; FINCHANNEL |
| 6 | Sony 65" BRAVIA 6 OLED TV | Amazon | $1,198.00 | $1,999.99 | 40% | The Gadgeteer; PC Guide |
| 7 | Apple AirPods Pro 3 | Amazon | $149.00 | $249.00 | 40% | The Shortcut; Mashable; TradingView/Benzinga |
| 8 | Sony WH-1000XM5 | Best Buy | $169.99 | $398.00 | 57% | The Shortcut; TradingView/Benzinga |
| 9 | Beats Studio Pro | Walmart | $99.00 | $299.00 | 67% | The Shortcut; TradingView/Benzinga |
| 10 | Beats Solo 4 | Target | $79.99 | $199.99 | 60% | TradingView/Benzinga |
| 11 | Apple AirPods Max 2 | Amazon | $419.00 | $549.00 | 24% | Mashable |
| 12 | HP OmniBook 5 14" OLED laptop | Best Buy | $449.99 | $799.99 | 44% | TradingView/Benzinga; Neeshu |
| 13 | Apple MacBook Air 13" (M5) | Amazon | $1,049.00 | $1,299.00 | 19% | TradingView/Benzinga; Neeshu; Mashable |
| 14 | Apple MacBook Neo 13" 256GB | Amazon | $649.00 | $699.00 | 7% | Houston News Network; Neeshu |
| 15 | Samsung Galaxy S26 Ultra 256GB | Amazon | $949.99 | $1,399.99 | 32% | The Shortcut |
| 16 | Samsung 9100 Pro 2TB SSD | Amazon | $349.99 | $679.97 | 49% | TradingView/Benzinga; PC Guide |
| 17 | Nintendo Switch 2 + Mario Kart World | Walmart | $499.00 | $549.99 | 9% | Walmart's own page, verified live 28 Nov 2026 |
| 18 | Meta Quest 3S 128GB | Walmart | $297.00 | $349.99 | 15% | The Shortcut; DansDeals |
| 19 | Sony PS5 DualSense controller | Walmart | $54.00 | $74.99 | 28% | The Shortcut; DansDeals; Ultragamerz |
| 20 | Sony DualSense Edge | Amazon | $169.00 | $199.99 | 15% | The Shortcut; Ultragamerz |
| 21 | Amazon Fire TV Stick 4K | Amazon | $19.99 | $59.99 | 67% | The Shortcut |
| 22 | Amazon Echo Studio | Amazon | $159.99 | $219.99 | 27% | The Shortcut |
| 23 | Google Home Speaker (2026) | Best Buy | $79.99 | $100.00 | 20% | 9to5Google |
| 24 | Dyson V9 Motorbar vacuum | Target | $269.99 | $599.99 | 55% | FINCHANNEL; ClarkDeals; Popular Science |
| 25 | Ninja Flip toaster oven + air fryer | Amazon | $139.95 | $250.00 | 44% | The Gadgets Central; ClarkDeals |
| 26 | Keurig K-Express coffee maker | Amazon | $59.99 | $89.99 | 33% | Neeshu; ClarkDeals |
| 27 | Crock-Pot 7-qt slow cooker | Walmart | $32.00 | $80.00 | 60% | The Gadgets Central; Mingooland |
| 28 | Apple iPad (A16, 128GB) | Target | $379.99 | $449.99 | 16% | The Shortcut; Mashable |
| 29 | Amazon Kindle Paperwhite 16GB (2024) | Amazon | $129.99 | $199.99 | 35% | FINCHANNEL; Mashable |
| 30 | Amazon Kindle Colorsoft 16GB (2024) | Amazon | $169.99 | $289.99 | 41% | FINCHANNEL; Mashable |

## What this finder does not claim

- **Prices move.** Black Friday prices changed during 27 Nov itself (AirPods Pro 3
  were $179 earlier in the week, $149 by Friday). Every card tells the shopper
  to confirm the price at checkout, and the checked time is printed on the card.
- **"Usual price" is the store's own list/regular price**, not a 90-day average.
  A 68% cut off a $2,499.99 list price (the Hisense 98") is real money off, but
  the list price is the store's number — the verdict note on that card says to
  judge it on the $799.99 price itself.
- **Not every store page was opened directly.** Two were; the other 28 rest on
  named trackers that checked the retailer listings on 27 Nov 2026. No price in
  this set comes from a source that did not show it.
- **No copied branding, text or images.** The design, copy, category glyphs and
  the name "DealHound" are original. Product and store names are used only to
  identify the deal, as the bounty requires.

## The site itself

- `app/index.html` + `app/styles.css` + `app/app.js` + `app/deals.js` (+ `app/deals.json`,
  the same data as JSON). No build step, no network request, no external font or image.
- Search, category chips, store / discount / verdict filters and four sort orders
  all run in the browser; hash state (`#cat=TVs`, `#q=airpods`) deep-links a view.
- `main.ts` hands the entry in: it copies `app/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library.
- Screenshots are real renders of the site's own code in headless Chromium
  (`node shots.mjs`): home, TV category, AirPods search, and a 390px phone view.
