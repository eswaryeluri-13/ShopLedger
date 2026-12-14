**ShopLedger · CP1 · read-only review of starter `68c85a9`**

I read the original source without editing files, installing packages or starting a server.

**I am sure** ShopLedger lets a shopkeeper sell stock, print GST invoices, review orders and collect khata payments. `public/` supplies the screens. `server.js` connects them to four routers for products, orders, customers and reports. `lib/` holds the business rules, `config.js` defines rates and coupons, and `lib/store.js` saves records in `data/db.json`.

**Follow one sale.** `POST /api/orders` loads the catalogue, checks sellable stock and validates the coupon. Pricing applies the discount before GST. A credit sale charges the customer’s khata. The app deducts stock, adds the order and audit entry, then saves.

1. **Invoice and GST.** `invoice.js` calculates tax separately and discounts the tax-inclusive amount. It can disagree with checkout and skip the coupon cap.
2. **History and khata.** `orders.js` compares day-first dates as text. `ledger.js` can append a payment string to earlier settlements instead of adding the amount.
3. **Stock and cancellation.** `inventory.js` rejects the last sellable unit. Cancellation reduces the wholesale hold instead of restoring physical stock.

**I suspect** a later tax change could affect old reprints, and interrupted writes could damage the JSON file. Neither risk is proven by this reading.

**Questions for the shopkeeper** — Should reprints preserve the original rates? Can overpayments become credit? Should checkout reject zero quantities?
