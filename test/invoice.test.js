const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

test('5% and 12% lines print independently and a one-paise mismatch remains visible', () => {
  const items = ['1006', '0904'].map(hsn => ({ hsn, price: 100, qty: 1, name: 'Sample' }));
  const order = { id: 1, items, total: 217 };
  const figures = invoice.computeInvoiceFigures(order);
  assert.deepEqual(figures.rows.map(row => [row.gstPercent, row.lineTax]), [[5, 5], [12, 12]]);
  assert.equal(figures.total, 217);
  assert.doesNotMatch(invoice.render(order), /Accountant Reconciliation Notice/);
  assert.match(invoice.render({ ...order, total: 216.99 }), /Accountant Reconciliation Notice:.*\+₹0\.01/);
});

const cases = [
  ['mixed slabs', [[140, 2, '0902'], [165, 2, '0713']], '', 676.90],
  ['coupon before tax', [[640, 1, '1006'], [190, 2, '1512']], 'SAVE10', 963.90],
  ['discount cap', [[1120, 2, '1508']], 'SAVE10', 2194.50],
  ['all 18 percent', [[500, 1, '0902']], '', 590]
];
for (const [name, basket, coupon, billed] of cases) {
  test(name, () => {
    const items = basket.map(([price, qty, hsn]) => ({price, qty, hsn, name: 'Sample', sku: 'A'}));
    const calc = invoice.computeInvoiceFigures({items, coupon});
    const checkout = pricing.computeTotals(items, coupon);
    assert.equal(checkout.total, billed);
    assert.equal(calc.total, billed);
    for (const field of ['subtotal', 'discount', 'tax', 'cgst', 'sgst']) {
      assert.equal(calc[field], checkout[field]);
    }
    assert.deepEqual(calc.rows.map(row => row.lineTax), checkout.lines.map(line => line.tax));
  });
}
