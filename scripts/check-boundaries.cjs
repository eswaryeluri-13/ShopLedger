// Run after node --test. All inputs are generated in memory, including the date calendar.
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');
const ledger = require('../lib/ledger');

const paise = value => Math.round(value * 100);
let invoices = 0;
for (const [hsn, percent] of [['1006', 5], ['0904', 12], ['0902', 18]]) {
  for (const gross of [1, 49999, 50000, 50005, 149999, 150000, 150005, 224000]) {
    for (const coupon of ['', 'SAVE10', ' save10 ']) {
      const items = [{ hsn, price: gross / 100, qty: 1 }];
      const bill = invoice.computeInvoiceFigures({ items, coupon });
      // Independent integer-paise calculation for the starter's ₹500 floor and ₹150 cap.
      const discount = coupon && gross >= 50000 ? Math.min(15000, Math.round(gross / 10)) : 0;
      const tax = Math.round((gross - discount) * percent / 100);
      assert.deepEqual([bill.rows[0].gstPercent, ...[bill.discount, bill.tax, bill.total].map(paise)],
        [percent, discount, tax, gross - discount + tax]);
      assert.equal(paise(bill.cgst) + paise(bill.sgst), tax);
      invoices++;
    }
  }
}

let stockCases = 0;
for (let stock = 0; stock <= 12; stock++) {
  for (let reserved = 0; reserved <= stock; reserved++) {
    for (let qty = 0; qty <= stock + 1; qty++) {
      const products = [{ id: 1, stock, reserved }];
      const items = qty > 1 ? [{ id: 1, qty: 1 }, { id: 1, qty: qty - 1 }] : [{ id: 1, qty }];
      const allowed = qty > 0 && qty <= stock - reserved;
      assert.equal(inventory.check(products, items).ok, allowed);
      if (allowed) {
        inventory.reserve(products, items);
        assert.equal(products[0].stock, stock - qty);
        const db = { products, orders: [{ id: 7, status: 'pending', items }] };
        assert.equal(orders.cancel(db, 7).ok, true);
        assert.equal(orders.cancel(db, 7).ok, false);
      }
      assert.deepEqual(products, [{ id: 1, stock, reserved }]);
      stockCases++;
    }
  }
}

const iso = day => new Date(Date.UTC(2023, 11, 31 + day)).toISOString().slice(0, 10);
const calendar = Array.from({ length: 368 }, (_, id) => ({
  id, date: id % 2 ? iso(id) : iso(id).split('-').reverse().join('/')
}));
for (const { id } of calendar) {
  const from = Math.max(0, id - 6);
  const found = orders.list({ orders: calendar }, { from: iso(from), to: iso(id) });
  assert.deepEqual(found.map(row => row.id), Array.from({ length: id - from + 1 }, (_, i) => id - i));
}

const db = { customers: [{ id: 1, totalBilled: 10, totalSettled: 0 }], nextSettlementId: 1 };
for (let i = 1; i <= 1000; i++) {
  const result = ledger.recordSettlement(db, 1, i % 2 ? '0.01' : 0.01);
  assert.equal(result.ok, true);
  assert.equal(result.settlement.id, i);
  assert.equal(paise(result.customer.balance), 1000 - i);
  assert.equal(paise(result.customer.totalSettled), i);
}
assert.equal(db.settlements.length, 1000);
console.log('Verified', invoices, 'invoices,', stockCases, 'stock combinations,',
  calendar.length, 'date ranges and 1000 successive one-paise settlements.');
