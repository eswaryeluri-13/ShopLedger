const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

test('a single day includes both formats and sorts by descending ID without reordering storage', () => {
  const db = { orders: [
    { id: 9, date: '01/02/2022' },
    { id: 10, date: '2022-02-01' },
    { id: 11, date: '01/02/2022', status: 'cancelled' },
    { id: 12, date: '02/02/2022' }
  ] };
  const filters = { from: '2022-02-01', to: '2022-02-01', status: 'completed' };
  assert.deepEqual(orders.list(db, filters).map(o => o.id), [10, 9]);
  assert.deepEqual(db.orders.map(o => o.id), [9, 10, 11, 12]);
});

test('order history crosses month and year boundaries in both date formats', () => {
  const db = {orders:['28/12/2021','30/01/2022','15/03/2022'].map((date,id)=>({id,date}))};
  assert.deepEqual(orders.list(db,{}).map(o=>o.id),[2,1,0]);
  assert.deepEqual(orders.list(db,{from:'2022-01-30',to:'2022-03-15'}).map(o=>o.id),[2,1]);
  assert.equal(dates.normalizeDateKey('28/12/2021'),dates.normalizeDateKey('2021-12-28'));
  assert.equal(dates.getFiscalYear('2022-03-15'),'FY21-22');
  assert.equal(dates.getFiscalYear('01/04/2022'),'FY22-23');
});
test('numeric and text payments update balance and receipt consistently', () => {
  for (const amount of [500,'500']) {
    const db = {customers:[{id:1,totalBilled:2432.01,totalSettled:1200}],nextSettlementId:1};
    const res = ledger.recordSettlement(db,1,amount);
    assert.equal(res.customer.balance,732.01);
    assert.equal(res.customer.totalSettled,1700);
    assert.equal(res.settlement.amount,500);
  }
});
test('invalid settlements preserve ledger and receipt sequence', () => {
  for (const amount of [0,-10,'abc',Infinity,true,null,[],0.001]) {
    const db = {customers:[{id:1,totalSettled:0}],nextSettlementId:5};
    const before = structuredClone(db);
    assert.equal(ledger.recordSettlement(db,1,amount).ok,false);
    assert.deepEqual(db,before);
  }
});
