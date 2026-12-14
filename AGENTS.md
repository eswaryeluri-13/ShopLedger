# ShopLedger workshop

## Stack and commands

Node 22+, CommonJS, Express, browser JavaScript and a JSON file. Install the starter dependencies with `npm install --no-package-lock`. Run `node --test` for the regression suite. Run `npm start` in a disposable copy to exercise writes.

## Module map

- `server.js` — Serves the POS, mounts four routers, renders the printable invoice.
- `config.js` — Shop settings, default tax rate, HSN slabs and coupon configuration.
- `routes/orders.js` — Validates checkout, loads orders and handles cancellation.
- `routes/customers.js` — Lists accounts and records payments.
- `routes/products.js` — Lists products, sellable inventory and coupons.
- `routes/reports.js` — Serves pricing previews, dashboard and GST reconciliation.
- `lib/pricing.js` — Calculates gross, coupon, post-discount GST and billed total.
- `lib/tax.js` — Resolves item tax rates and splits GST.
- `lib/coupons.js` — Validates codes and applies discount caps.
- `lib/invoice.js` — Builds invoice figures and printable HTML.
- `lib/orders.js` — Creates, lists, finds and cancels orders.
- `lib/dates.js` — Formats dates, builds chronological keys and calculates fiscal year.
- `lib/ledger.js` — Updates khata debits, reversals, settlements and balances.
- `lib/inventory.js` — Checks sellable units, deducts sales and restores cancellations.
- `lib/reports.js` — Summarizes trading and compares invoice figures with stored orders.
- `lib/store.js` — Reads and writes the JSON file and appends audit entries.
- `public/` — Browser POS, order history, stock, khata and GST screens.
- `data/db.json` — Workshop records and sequences. Use a temporary copy for manual transactions.

## Ticket scope

- Invoice and GST — `lib/invoice.js`. Use checkout's pricing breakdown and preserve the stored-order comparison.
- Order history and khata — `lib/orders.js` listing, `lib/dates.js`, `lib/ledger.js` and, if needed, `routes/customers.js`.
- Stock and cancellation — `lib/inventory.js` and the cancellation path in `lib/orders.js`. Wholesale holds survive both sale and cancellation.

## Working rules

1. Characterize the existing behavior, then reproduce a failing acceptance case before editing the implementation.
2. Keep production edits inside the selected ticket's scope.
3. Unit tests use in-memory fixtures. Exercise the server against a disposable copy and keep the participant database intact.
4. Use the existing dependency set.
5. Make the smallest change that satisfies the ticket and rerun all three suites.
