# ShopLedger review · 14 December 2026

[Corrected branch](https://github.com/eswaryeluri-13/ShopLedger/tree/fix/shop) · [Compare with main](https://github.com/eswaryeluri-13/ShopLedger/compare/main...fix/shop) · [Run the app and tests](../README.md#run-the-fixed-version)

The fork preserves the starter's application on `main`. The three corrections and their tests live together on `fix/shop`. This is a reproducible replay of prior workshop work. The fixes were already known when the branch was assembled.

## Five checkpoints

1. **Explain.** [Read-only screenshot for all three tickets](evidence/CP1-read-only.png) · [Verbatim Codex response](Codex-CP1-ticket-trace.md) · [Short explanation](Codex-CP1-read-only.md) · [Overview screenshot](evidence/CP1-overview.png). Codex read the original source at `68c85a9` again on 14 December 2026. The first explanation preceded file edits, installs and server tests in this review. The detailed follow-up traces each function. These are signed-out GitHub previews of the actual responses, verified against their text. They do not show the Codex desktop interface or the original workshop session. Earlier retrospective notes for [invoice](evidence/CP1-invoice.png), [stock](evidence/CP1-stock.png) and [history](evidence/CP1-history.png) remain supplemental.
2. **Diagram.** [Open the diagram](architecture.svg) or [inspect its browser screenshot](evidence/CP2-architecture.png). The [project instructions](../AGENTS.md) and diagram precede the first characterization commit. [Full AGENTS.md screenshot](evidence/AGENTS.png).
3. **Test.** [Ten passing characterizations](evidence/CP3-characterization.png) describe the uncorrected modules at [96b58a7](https://github.com/eswaryeluri-13/ShopLedger/commit/96b58a735ad16a16131d56a258773804be07e7e2). All test records are in memory.
4. **Fix and review.** [Test results and invoice before and after](evidence/CP4-tests-and-app.png) · [Filtered TAP output](evidence/CP4-regressions.png). At [842a7b8](https://github.com/eswaryeluri-13/ShopLedger/commit/842a7b89e5e8cd2c48015f4cf6c0da632ebd5d3f) the all-18% control passed and eight expectations failed. At [8201719](https://github.com/eswaryeluri-13/ShopLedger/commit/82017199c964bb4d0ff383b67cc6a6d832e4eee3) the same nine passed. [Three additional checks](evidence/CP4-extended.png) bring the total to 12. The comparison report uses fresh Node TAP results and both invoice renderers with identical synthetic inputs.
5. **Pull request.** [PR #1](https://github.com/eswaryeluri-13/ShopLedger/pull/1) runs from `fix/shop` to `main` within this fork. The [signed-out GitHub screenshot](evidence/CP5-pull-request.png) shows the PR before this evidence update. Keep the comparison branch unmerged.

An independent clone of the public branch at `e663543` on Node.js 24.19.0 reproduced the three earlier test runs, passed all 12 final tests and passed the isolated Express checks. Its working tree stayed clean.

## What changed in each test file

The numbers here follow GitHub. The [interactive deck](https://codex-workshop-jayan.radiantbuffalo1.chatgpt.site/) and diagram put history second and stock third.

| Issue and code change | Reproduction on a disposable copy | Updated expectations |
|---|---|---|
| [1 · Invoice](https://github.com/eswaryeluri-13/ShopLedger/commit/bf0e7eb1335dc43487caccf35b19e2c90f995920) | Seven of eight invoices differed. Order 1002 printed ₹1,083.24 against ₹963.90 billed. | [Five tests](../test/invoice.test.js) cover mixed slabs, 5% and 12% without a coupon, SAVE10 before tax, its ₹150 cap and an 18% control. Reusing checkout totals fixes the calculation while preserving a warning for a one-paise difference. |
| [2 · Stock](https://github.com/eswaryeluri-13/ShopLedger/commit/38b3d8f5267d24bcb71bf50410a1e579dd6399dd) | The last unit was rejected and cancelling 1007 restored no physical units. | [Three tests](../test/inventory.test.js) replace the availability and cancellation snapshots, aggregate duplicate lines and cover older product IDs. The check allows equality. Reversal adds physical stock once while preserving holds. |
| [3 · History and khata](https://github.com/eswaryeluri-13/ShopLedger/commit/82017199c964bb4d0ff383b67cc6a6d832e4eee3) | January included a December order. A text payment of 500 yielded a balance of −₹1,198,067.99. | [Four tests](../test/orders-ledger.test.js) replace day-first ordering and numeric, text and invalid payment snapshots. Chronological keys support both date formats. Equal days sort by descending ID. A ₹500 payment leaves ₹732.01. Invalid inputs preserve the receipt counter. |

## Review and verification

Run `node scripts/check-boundaries.cjs` from the fork root. The [extra checks](../scripts/check-boundaries.cjs) use integer paise to verify 72 invoices around the minimum spend and discount cap. They also check 910 inventory combinations, 368 date ranges spanning leap day, and 1,000 successive one-paise payments that leave no balance. These generated inputs are separate from the 12 named tests.

The 14 December verification reran the [starter replay and test-by-test findings](https://github.com/eswaryeluri-13/Tillmatch/blob/main/docs/workshop/CHECKPOINTS.md) in a disposable directory. All ten library files agreed with the fork after normalizing line endings. The rebuilt demo matched the public HTML byte for byte.

- The manual diff review covered `lib/invoice.js`, `lib/inventory.js`, `lib/dates.js`, the listing comparator in `lib/orders.js` and settlement handling in `lib/ledger.js`. Fiscal-year calculation now reads the year from the new date key. No routes, configuration, dependency manifest, lockfile or source data changed.
- Run `node --test` at each linked commit in separate disposable clones. To check the original HTTP behaviour, run `node scripts/verify-routes.cjs --original ../starter` from the fixed clone, with the original and its npm dependencies installed in a sibling folder named `starter`. For the corrected version use `node scripts/verify-routes.cjs .`.
- The [HTTP checks](../scripts/verify-routes.cjs) copy the server and its fixture into temporary storage. All eight invoices reconcile. The checks include persisted receipts, rejected payments, a mixed-rate credit sale with coupon, stock holds, reversal and a second cancellation attempt.
- The [browser demo](https://eswaryeluri-13.github.io/Tillmatch/workshop/#invoice) uses synthetic data. Its separate checks cover direct links, invoice comparison, filtering, payments, stock limits, cancellation, mobile layout and session isolation.
- **Known boundary.** The original checkout route can convert a nonpositive quantity to one before inventory validation. The inventory module rejects zero when called directly. Changing `routes/orders.js` falls outside the ticket scope. Concurrent JSON writes and historical tax configuration changes also remain separate concerns.
