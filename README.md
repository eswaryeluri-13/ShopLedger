# ShopLedger · Three workshop fixes

**[Open the corrected code on fix/shop](https://github.com/eswaryeluri-13/ShopLedger/tree/fix/shop)** · [Review the changes](https://github.com/eswaryeluri-13/ShopLedger/compare/main...fix/shop) · [Test evidence](https://github.com/eswaryeluri-13/ShopLedger/blob/fix/shop/docs/REVIEW.md) · [Interactive demo](https://eswaryeluri-13.github.io/Tillmatch/workshop/#invoice)

This fork keeps the starter application on `main` for comparison. **Use `fix/shop` to run all three corrections.** The branch starts from the [workshop starter](https://github.com/JayanGupta/ShopLedger/tree/68c85a9e1cb97c470b4bfd9d1a3f99488cec8639) with a shared architecture map and project instructions.

| Upstream issue | Interactive ticket | Reproduce the result |
|---|---|---|
| [#1](https://github.com/JayanGupta/ShopLedger/issues/1) | [Invoice and GST](https://eswaryeluri-13.github.io/Tillmatch/workshop/#invoice) | Check #1002 for ₹963.90 billed and printed, then #1004 for the ₹150 coupon cap. |
| [#2](https://github.com/JayanGupta/ShopLedger/issues/2) | [Last unit and cancellation](https://eswaryeluri-13.github.io/Tillmatch/workshop/#stock) | Try two units, sell the last one, cancel twice. Three reserved units stay on hold. |
| [#3](https://github.com/JayanGupta/ShopLedger/issues/3) | [History and khata](https://eswaryeluri-13.github.io/Tillmatch/workshop/#khata) | Filter January 2022, then record ₹500 against ₹1,232.01. Check that ₹732.01 remains. |

The interactive deck lists history second and stock third. The table uses the upstream GitHub issue numbers. The linked browser desk uses synthetic fixtures and the corrected libraries. The Express application in this fork uses the original workshop fixture.

## Run the fixed version

Use Node.js 22 or newer, npm and Git. Clone into a fresh directory. The built-in test runner needs no package installation.

```sh
git clone --branch fix/shop https://github.com/eswaryeluri-13/ShopLedger.git
cd ShopLedger
node --test
node scripts/check-boundaries.cjs
npm install --ignore-scripts --no-package-lock --no-audit --no-fund
node scripts/verify-routes.cjs .
```

The HTTP checks exercise a temporary data copy. For manual checkout, run `npm start` in a disposable clone and open [localhost:3000](http://localhost:3000). A manual sale updates the clone's `data/db.json`. Use `node --test` because the starter's npm test command is a placeholder.

## Architecture

[Read-only Codex trace](docs/Codex-CP1-ticket-trace.md) · [CP1 screenshot](docs/evidence/CP1-read-only.png) · [All five checkpoints](docs/REVIEW.md) · [Open PR within this fork](https://github.com/eswaryeluri-13/ShopLedger/pull/1)

![Browser, Express routers, pricing, ledger, inventory and order storage](docs/architecture.svg)

[Working rules and module map](AGENTS.md) · [Checkpoint gallery](https://github.com/eswaryeluri-13/ShopLedger/tree/fix/shop/docs/evidence) · [Original and corrected invoice screenshots](https://github.com/eswaryeluri-13/Tillmatch/blob/main/docs/workshop/README.md)
