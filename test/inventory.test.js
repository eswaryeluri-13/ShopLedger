const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

test('legacy productId restores only the matching SKU and leaves holds intact', () => {
  const products = [{ id: 1, stock: 3, reserved: 3 }, { id: 2, stock: 4 }];
  inventory.release(products, [{ productId: 1, qty: '2' }, { productId: 9, qty: 1 }]);
  assert.deepEqual(products, [{ id: 1, stock: 5, reserved: 3 }, { id: 2, stock: 4 }]);
  assert.equal(inventory.getSellableStock(products[0]), 2);
});

test('last sellable unit can be sold while reserved stock stays unavailable', () => {
  for (const product of [{id:1,stock:1,reserved:0},{id:1,stock:4,reserved:3}]) {
    for (const [qty,want] of [[1,true],[2,false],[0,false]]) {
      assert.equal(inventory.check([product],[{id:1,qty}]).ok,want);
    }
    assert.equal(inventory.check([product],[{id:1,qty:1},{id:1,qty:1}]).ok,false);
  }
});
test('cancelling a sale restores physical stock exactly once and preserves the hold', () => {
  const items = [{id:1,qty:1}];
  const db = {products:[{id:1,stock:4,reserved:3}],orders:[{id:7,status:'pending',items}]};
  inventory.reserve(db.products,items);
  assert.equal(db.products[0].stock,3);
  assert.equal(orders.cancel(db,7).ok,true);
  assert.equal(orders.cancel(db,7).ok,false);
  assert.deepEqual(db.products,[{id:1,stock:4,reserved:3}]);
});
