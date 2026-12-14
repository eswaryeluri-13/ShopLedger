**ShopLedger · Codex CP1 · read-only · original commit `68c85a9`**

**I am sure — module map**

- `server.js` serves the shop counter, mounts four Express routers and renders printable invoices.
- `config.js` defines shop settings, GST slabs and coupon rules.
- `routes/` handles products, orders, customer payments and reports.
- `lib/` implements pricing, tax, coupons, invoices, inventory, dates, orders, khata, reports and storage.
- `public/` contains the browser screens and their JavaScript.
- `data/db.json` stores products, orders, customers, settlements, audit entries and counters.

**I am sure — how a sale works**

1. `routes/orders.js` handles `POST /api/orders`. `store.read` loads the records. `inventory.find` resolves each product by `id`, and `inventory.check` checks `qty`.
2. `coupons.validate` checks the code. `pricing.computeTotals` allocates the capped discount before `tax.getRateForItem` applies each HSN rate.
3. For credit sales, `ledger.chargeOrderToKhata` debits the account. `inventory.reserve` deducts stock. `orders.add`, `store.appendAudit` and `store.write` record and save the sale.

**I am sure — the three original defects**

- **Invoice and GST.** `invoice.computeInvoiceFigures` uses `gstRate` or a default, then discounts the tax-inclusive amount without the cap. Checkout saves `hsn`, so the printed bill can differ.
- **History and khata.** `orders.list` sorts `DD/MM/YYYY` text. `dates.normalizeDateKey` converts picker dates to that same unsuitable format. `routes/customers.js` passes payments to `ledger.recordSettlement`, where adding `"500"` to `1200` produces `"1200500"`.
- **Stock and cancellation.** `inventory.check` rejects equality with `stock − reserved`. `orders.cancel` guards against cancellation twice, but `inventory.release` looks for `productId` instead of `id` and changes `reserved` instead of restoring `stock`.

**I suspect** interrupted JSON writes could lose data. Express 4 and body-parser 1 deserve a compatibility review. The order route also converts zero quantity to one.

**Three questions** — Should reprints keep original tax rates? Can customers overpay? Should a zero quantity be rejected?
