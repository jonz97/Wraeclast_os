# Wraeclast OS v1.5.1
A dependency-free, static PoE2 1.0 endgame dashboard for Conquerors of Wraeclast.

## Automatic market sync

Open the [arbitrage desk](https://jonz97.github.io/Wraeclast_os/#exchange). The desk checks the published hour every 60 seconds while visible, and checks again when you return. Prices use [GGG’s completed hourly trades](https://www.pathofexile.com/developer/docs/reference#currencyexchange). Check quantities, stock and gold in game before trading.

GitHub may delay scheduled deployments for hours. The desk flags the gap and keeps your newest validated report. To fill gaps automatically on desktop, install the optional helper once.

1. Download [market-helper.zip](https://jonz97.github.io/Wraeclast_os/market-helper.zip) and extract it to a folder you will keep. The three source files are in [market-helper](market-helper/).
2. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge. Enable **Developer mode**, click **Load unpacked**, and select the extracted folder containing `manifest.json`.
3. Reload the [arbitrage desk](https://jonz97.github.io/Wraeclast_os/#exchange). If the published data is behind, the helper requests the newest completed hour from GGG. Look for **Latest completed hour**. Remove the helper from your browser’s Extensions page at any time.

The helper runs only on this project’s Pages path. Its background worker can read `web.poecdn.com` and uses a fixed PoE2 report URL. It accepts no URL from the page, sends no game or browser credentials, and saves no account data. It cannot place orders. If you prefer to skip installation, a delayed desk links directly to GGG’s report. Open it, save the JSON, then use **Import report JSON**.

The market table and selected route are recalculated together. If a route drops out, the execution panel closes and keeps the entered lots saved by route and stake. While editing, finish the field to apply a queued update. A manual conversion override remains under your control.

## Deploy on GitHub Pages
1. Create a public repository named `wraeclast-os`. Upload the contents of this archive to its root, including the hidden `.github` folder.
2. On GitHub, open **Settings → Pages**, choose **GitHub Actions** as the source. In **Actions**, run **Publish Wraeclast OS** manually if required. The Pages workflow deploys on pushes and checks for the latest completed GGG hourly market digest up to six times an hour (GitHub schedule is best-effort).
3. Open the deployment URL shown by GitHub Pages (typically https://YOUR-USERNAME.github.io/wraeclast-os/).
4. Alternatively choose **Deploy from a branch** → main → /(root). The site works without the workflow but automatic server-side market refresh is not available. Use Refresh market or import JSON.

There are no credentials, server secrets, or account data required. The page uses browser-local storage and can export/import its complete save. No automatic trading.

## Run locally
Open index.html directly, or start a static server with `python3 -m http.server 8000`. For smoke tests, run `node smoke.cjs` on Node 22+.

## Included
- 9×9 square/isometric temple grid, editable screenshot reconstruction, room library, offers, restricted slots, medallion tracking, estimated tiers, partial base effects, reachability, and illustrative loss preview.
- Reused Exile Forge recipe catalog, cost/probability model, editable quote inputs, shopping list and official trade searches.
- Reused Exile Exchange calculation engine, historical hourly snapshot, whole-lot routes, price buffer, depth and gold filters, manual live quotes.
- Profit ledger and complete JSON export/import.

## Data and limitations
- Room rules are from 1.0 sources: https://poe2db.tw/us/Atziris_Temple and https://ninthskygames.com/en/poe2/temple-planner. The guide is based on https://ninthskygames.com/en/poe2/guides/poe2-temple-of-atzoatl-guide. Placement adjacency is approximate, the loss preview is illustrative, and room names not discernible in the supplied screenshot are marked Unknown.
- Embedded crafting and exchange reports are distinct historical snapshots from the existing tools. Each shows its actual timestamp. The hourly GGG digest gives past traded volumes and averages, not the live in-game order book. Quote gear in-game or on official trade. The workflow uses a validated previous public cache if the newest report is unavailable; it does not roll back a working site to older embedded prices.
- The user-specific saved state of existing private sites has not been migrated; this package includes public game data, recipe templates and rules, not private server records or secret credentials. Existing sites are unchanged.

## Version 1.1 / PoE2 1.0.1
- Original summaries of 1.0 community guides in `temple-guides.js`: boss progression and permanent snake options, source links, room reference, medallion reserve, ranked offers and patch-specific restricted placement counter.
- Added all six Terraforming Research biome rooms, an Atziri marker and Secrets of the Ancients bonus tracking. Exact connections, tier calculations and destabilisation remain estimates.
- Market report freshness is based on the end of its completed hour. The browser polls the published cache. A Chrome or Edge helper can fetch missing reports directly. No live order-book access; current manual prices must still be confirmed in game.


## Version 1.2 / PoE2 1.0.1
- Three original target schematics: Atziri progression, Forge & pack farm, and Permanent snake. Loading targets preserves the recorded board. Target occupancy, stage progress and offered cards determine the next move. The player can record the green slots shown for each card; otherwise the suggestions are estimates, not game-validated placements.
- Actual room and currency icons are referenced from the PoE2DB CDN (https://poe2db.tw/us/Atziris_Temple) and public game currency metadata/CDN. Original game artwork belongs to Grinding Gear Games; the app is unofficial. Text and fallback symbols remain usable if external assets fail.
- Twelve additional premium crafting projects (20–100 Divine **target** bands), with relevant trade searches, editable material and base costs, comparable finished sale quotes, manual success probability, and stop checkpoints. The target bands are not verified prices or guaranteed returns. Existing browser recipes and saved boards are retained when the catalogue migrates.


## Version 1.3 / Market desk
- Reuses the warm amber visual design and original header art from the user's Exile Exchange site. A responsive workspace navigation, market rate strip, featured opportunities, searchable route table, buy/sell quantities and gold-efficiency sorting are added.
- Official GGG Currency Exchange API (https://www.pathofexile.com/developer/docs/reference#currencyexchange) publishes completed hourly history only. The browser checks once per minute for a newer completed report; GitHub schedules the cache refresh every ten minutes (best effort). The UI displays the actual report window, age, pending hour and most recent attempted check, never pretending a refreshed page is a live order book.
- Live lot verification: manually enter each exact whole-currency give/receive amount, check the in-game stock and confirm. Confirmations and rate overrides expire after 60 seconds. The checked route stays separate from the scanner and recalculates the wallet, return and estimated gold from amounts supplied by the user. No automation of trading or unsupported internal API.
- Crafting supports Exalted, Chaos and Divine quote units and budget conversions, including manual conversion-rate overrides. The gear search opens official trade without a maximum-price cap. A budget/ROI ceiling is not a listing price. Existing quotes are preserved but gear is excluded from recommendations unless the player enters or confirms actual base and comparable finished-item asks within 15 minutes. No matching bases blocks a recipe. Official trade requires the player's own sign-in; there is no automatic real-time gear listing feed or fabricated gear price.
- This product is not affiliated with or endorsed by Grinding Gear Games.

The 90 currency icons from the original Exile Exchange are bundled in a lightweight local atlas (remaining icons retain their existing CDN/fallback behavior).

## Weapon Crafting Lab (v1.4.0)

The main Crafting Lab now opens a single-slam weapon model. Previous standard and premium recipe tools are retained under All crafting recipes (#recipes). The default is an 8 Divine bankroll, 2 Divine maximum total cash committed per attempt, 25% return-on-cost requirement, and a 5% quote discount editable by the user. Nothing is auto-purchased or assumed available.

- The local tier snapshot contains 757 normal modifier tiers for five weapon classes (daggers, bows, quarterstaves, crossbows, wands). Source: https://poe2crafting.com/modifiers (patch 1.0.0, derived from PoE2DB); primary source https://poe2db.tw/us/. Dagger and quarterstaff prefix pool totals cross-checked at 44,655. Approximate or placeholder weights are explicitly flagged and cannot qualify without manually confirmed pool totals. No hidden or special affix mechanics are modeled.
- A controlled single normal affix addition uses the chosen side (an Exaltation Omen or three occupied opposite affix slots), excludes blocked groups, respects item level, and compares normal (0), Greater (35), and Perfect (50) minimum modifier levels; best eligible tier retained for a group if none meets the floor. Sources: https://poe2db.tw/us/Crafting, https://poe2crafting.com/guides/poe2-greater-perfect-orbs, https://www.poe2wiki.net/wiki/Greater_Exalted_Orb.
- Price inputs are user-entered Exalted/Chaos/Divine values. Hourly estimates are reference only. Base, hit and salvage prices must be confirmed from comparable available listings within 15 minutes; no matching base blocks a recommendation. No live gear-price scraping. Trade links open a broad uncorrupted rare base search, and require manual affix filtering.
- Expected cost = base + setup + orb + side Omen + probability × finishing. Expected revenue = (p × hit sale + (1−p) × salvage) × (1−discount). Expected markup = (revenue − cost) / cost. The base ceiling and required hit-sale price are calculated, not market offers. Batch stress test uses worst cash outlay and no recycled proceeds. The quote inputs, saved candidates and past workspace persist locally.

## v1.5 — guided crafting and conservative trade screening

- Crafting has five guided stages (choose item, modifiers, market research, costs/decision, live craft); reference material, saved candidates and stress testing are behind expanders.
- Nine normal-modifier pools / 1,495 tier records: the five weapon pools plus rings, amulets, Armour/Evasion boots and Armour/Evasion gloves. New tier data: [PoE2Crafting modifier index](https://poe2crafting.com/modifiers); verify exact item and pool with [PoE2DB](https://poe2db.tw/us/). The [1.0.1 notes](https://poe2db.tw/Version_1.0.1) update jewellery roll ranges; relative frequency changes are approximate, explicitly flagged and cannot qualify without verification. Armour/Evasion means hybrid Str/Dex only.
- [PoE2Vault build adoption](https://www.poe2vault.com/poe2/meta), December 24, 2026, is a demand proxy, not realized sales. Research supports multiple manually checked distinct asking-price observations for each acceptable modifier, optional manually confirmed actual sales, conservative lower-quartile asking prices, and probability-weighted outcome valuations. No fabricated rare item price or sale data.
- Live craft session is independent of projections and tracks actual purchased base cost, roll costs, hit/miss outcomes, amount remaining, target listing, estimated recovery, and actual sold amount. A newly recorded roll invalidates confirmations; user must update the item and next-roll quotes. Continue only when incremental EV improves on selling now, expected total ROI meets target and additional spend fits budget. Reset clears only the session, not the ledger. Supports one active item and normal single-mod addition; pivot suggestions are hypotheses to check, not a general multi-stage simulator.
- Arbitrage defaults to ×250 hourly historical lot volume, with ×50/100 discovery and ×500 tight screens, per-route actual volume multiple, historical rate ranges when available, advanced filters folded, and route execution shown only after selection. [Official exchange reports](https://www.pathofexile.com/developer/docs/reference#currencyexchange) do not include live stock. Prior manual lot checks remain available.
